# Estratégia de testes

Desenvolvimento guiado por testes (TDD): cada comportamento novo nasce de um teste que falha pelo motivo certo, ganha a menor implementação que o faz passar e só então é refatorado.

## Pirâmide adotada

| Camada | Ferramenta | O que cobre |
| --- | --- | --- |
| Domínio (unidade) | JUnit 5 | `PriceRadarAnalyzer`: mínimo diário, classificação, percentis, janela, dias mínimos, tendência, ofertas da última coleta e casos de borda |
| Back-end E2E de camada | Spring Boot Test + Testcontainers PostgreSQL + `RestClient` | HTTP → controller → aplicação → domínio → JDBC → PostgreSQL real (Flyway + seed da planilha) |
| Front-end unidade/componente | Vitest + Testing Library + MSW | formatação, classificação, filtros por URL, busca sem acento, cartões, painel (KPIs/panorama/distribuição/tabela/cartões), detalhe, tema claro/escuro |
| Front-end E2E | Playwright | SPA real + API real + banco real: lista com dados da planilha, abas, navegação do topo, busca, tema com persistência, detalhe com gráfico e ofertas, rota inexistente, mobile |

"E2E por camada" significa que cada camada é exercitada de ponta a ponta dentro do seu próprio limite: no back, a requisição entra pelo HTTP e termina no PostgreSQL de verdade; no front, o navegador percorre a SPA e conversa com a API/banco reais. Não há mocks de repositório nem de banco nos testes de integração.

## Back-end

- **Domínio:** `PriceRadarAnalyzerTest` (20 testes) sem Spring: mínimo diário por data, ofertas caras ignoradas no baseline, oferta mais barata do dia atual, empate por companhia/voo, limites de P25/P75, janela de 90 dias, tendência de 7 dias, arredondamento, ofertas da última coleta.
- **Integração:** `@SpringBootTest(webEnvironment = RANDOM_PORT)` + `@Import(TestcontainersConfiguration.class)`, PostgreSQL 18 efêmero via `@ServiceConnection`. Cada teste cria suas próprias rotas/ofertas com IDs altos e limpa ao final.
  - `RouteRadarApiTest` (5): seed com as 6 rotas e 1008 ofertas da planilha (SSA→GIG bom preço, demais acima do normal, valores conferidos contra o CSV); lista com os quatro status em cenário próprio; detalhe com estatísticas, histórico diário e ofertas da última coleta; histórico insuficiente; 404 em Problem Details.
  - `ObservationApiTest` (5): `POST` cria oferta e ela vira o preço atual quando é a mais barata da data mais recente; duplicata (mesma rota, data, voo e companhia, sem diferenciar maiúsculas) → 409; validações (preço, data, companhia, voo, formato de data) → 400; rota inexistente → 404.
  - `InsightsApiTest` (2): matriz de companhias por rota (médias, dias como mais barata, destaque) e índice semanal normalizado por rota, conferidos contra a planilha real.
  - `SeedDataIntegrityTest` (1): confere no PostgreSQL os totais da planilha — 6 rotas, 4 companhias, 1008 ofertas, soma de 61.018.994 centavos, contagens/somas/mínimos/máximos por rota e ausência de duplicatas na chave natural.
  - `RadarApplicationTests` (1): contexto sobe com Testcontainers e Flyway aplica schema + seed.
- Comando: `cd backend && ./mvnw test` (no Windows, `mvnw.cmd test`; usa Docker para o Testcontainers).

## Front-end

- **Unidade/componente (Vitest + Testing Library + MSW):**
  - formatação BRL/percentual/datas ISO; classificação e textos de explicação;
  - filtro por classificação e leitura do `?status=`; busca sem acento por cidade/IATA;
  - `RouteStatusBadge`, `RouteCard`;
  - `RadarDashboardPage` com MSW: carregamento, KPIs, panorama, distribuição, tabela, abas, filtro via URL, busca e limpeza, erro com retry, vazio, filtro vazio, cartões no mobile;
  - `RouteDetailPage` com MSW: veredito, estatísticas, contexto (última coleta, companhia mais barata, tendência, posição), ofertas da última coleta, histórico insuficiente, 404, erro;
  - `simulate-price-alert`: simulação do alerta (dispararia hoje, já apareceu antes, nunca apareceu, contagem sem a data atual), entrada/parse de preço em reais, persistência local por rota e leitura tolerante a JSON corrompido; no detalhe, simulação com atalhos do histórico, linha do alvo no gráfico, salvar/recarregar/remover; no painel, lista de alertas salvos, distância até o alvo e remoção;
  - `ThemeToggle`: alterna `data-theme`, persiste em `localStorage`.
- **E2E (Playwright):** sobe back-end (porta 18080, com o PostgreSQL do compose) e front-end (porta 5173) e executa no Chromium:
  1. painel com KPIs (6 rotas, 1008 ofertas, 1 bom preço, 5 acima), panorama, distribuição e tabela com as 6 rotas;
  2. filtro por abas (bom preço, acima do normal, filtro vazio + voltar);
  3. navegação pelo menu do topo refletindo o filtro na URL;
  4. busca por cidade e limpeza;
  5. alternância de tema claro/escuro com persistência após reload;
  6. detalhe de rota com bom preço (SSA→GIG): estatísticas, gráfico, ofertas da última coleta e metodologia;
  7. alerta simulado no detalhe (SSA→GIG): alvo padrão P25, troca para alvo nunca atingido, salvar no navegador, persistência após reload e exibição/remoção no painel;
  8. detalhe de rota acima do normal (GRU→GIG) com as ofertas da última coleta;
  9. rota inexistente → estado "Rota não encontrada";
  10. mobile 390×844: cartões sem tabela, detalhe com gráfico, alerta simulado e sem overflow horizontal.
- Comandos: `pnpm test`, `pnpm e2e`.

## Números atuais da suíte

- Back-end: **34 testes** (20 de domínio + 13 de integração HTTP/PostgreSQL + 1 de contexto/Flyway).
- Front-end: **58 testes** em 11 arquivos (inclui asserções dos small multiples do panorama, da matriz de companhias, do padrão semanal e do alerta simulado).
- E2E Playwright: **10 testes** (viewport desktop padrão + mobile 390×844; cobre também as seções de companhias, semana e alerta simulado).
- Verificação visual complementar: dashboard e detalhe conferidos por screenshot nos temas claro e escuro em 390, 1024, 1440 e 1920 px, sem rolagem horizontal nem erros de console.
- A tabela aparece em telas `>= 768px` e os cartões em telas menores (`useMediaQuery`), evitando DOM duplicado; os testes de componente cobrem os dois modos.

## Qualidade contínua no repositório

- `./mvnw test`, `pnpm test` e `pnpm e2e` precisam passar antes de cada commit relevante.
- `pnpm lint` e `pnpm build` (typecheck + build de produção com code splitting) precisam passar sem erros/avisos.
- Sem arquivos ignorados por acidente: banco é Docker/Testcontainers, dados de teste são efêmeros; a planilha real fica versionada em `data/` e o seed é gerado por script.

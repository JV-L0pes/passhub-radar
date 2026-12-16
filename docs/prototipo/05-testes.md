# Estratégia de testes

Desenvolvimento guiado por testes (TDD): cada comportamento novo nasce de um teste que falha pelo motivo certo, ganha a menor implementação que o faz passar e só então é refatorado.

## Pirâmide adotada

| Camada | Ferramenta | O que cobre |
| --- | --- | --- |
| Domínio (unidade) | JUnit 5 | `PriceRadarAnalyzer`: classificação, percentis, janela, amostra mínima, tendência, casos de borda |
| Back-end E2E de camada | Spring Boot Test + Testcontainers PostgreSQL + `RestClient` | HTTP → controller → aplicação → domínio → JDBC → PostgreSQL real (Flyway incluso) |
| Front-end unidade/componente | Vitest + Testing Library + MSW | mapeamento de status/rótulos, formatação, componentes de status e cartão, estados de carregamento/erro |
| Front-end E2E | Playwright | SPA real + API real + banco real: lista, status, navegação para detalhe, gráfico, responsividade básica, erro de API |

"E2E por camada" significa que cada camada é exercitada de ponta a ponta dentro do seu próprio limite: no back, a requisição entra pelo HTTP e termina no PostgreSQL de verdade; no front, o navegador percorre a SPA e conversa com a API/banco reais. Não há mocks de repositório nem de banco nos testes de integração.

## Back-end

- **Domínio:** `PriceRadarAnalyzerTest` sem Spring, com relógio/instantes fixos.
- **Integração:** `@SpringBootTest(webEnvironment = RANDOM_PORT)` + `@Import(TestcontainersConfiguration.class)`, PostgreSQL 18 efêmero via `@ServiceConnection`. Cada teste cria seus próprios dados com IDs altos e limpa ao final, sem depender dos dados do seed.
  - `TripRadarApiTest`: seed com seis viagens e os quatro status; lista com os quatro status e campos do resumo; detalhe com estatísticas e histórico cronológico; histórico insuficiente; 404 com Problem Details.
  - `ObservationApiTest`: `POST` persiste e vira o preço atual no `GET`; source em branco vira `manual`; validações (preço zero/negativo, `observedAt` ausente, `source` longo) → 400; viagem inexistente → 404.
  - `RadarApplicationTests`: contexto Spring sobe com PostgreSQL via Testcontainers e Flyway aplica as migrations.
- Comando: `cd backend && ./mvnw test` (ou `mvnw.cmd test` no Windows; usa Docker para o Testcontainers).

## Front-end

- **Unidade/componente (Vitest + Testing Library + MSW):**
  - utilitários de formatação (BRL, data, dia da semana);
  - mapeamento `classification` → rótulo/descrição/cor semântica;
  - `StatusBadge`, `TripCard`, `PriceHistoryChart` (resumo acessível);
  - `RadarDashboardPage` com MSW: carregamento, sucesso, erro + retry, estado vazio;
  - `TripDetailPage` com MSW: estatísticas, histórico insuficiente, 404.
- **E2E (Playwright):** sobe back-end (porta 8080, apontando para o PostgreSQL do compose ou um banco de teste criado pelo script) e front-end (porta 5173) e executa no Chromium:
  1. painel lista as viagens do piloto com os rótulos e preços;
  2. clicar em um cartão abre o detalhe com estatísticas e gráfico;
  3. viagem com histórico insuficiente mostra o aviso e não mostra rótulo de caro/barato;
  4. layout mobile (390×844) sem overflow horizontal e com resposta visível.
- Comandos: `pnpm test`, `pnpm e2e`.

## Números atuais da suíte

- Back-end: **30 testes** (18 de domínio + 11 de integração HTTP/PostgreSQL + 1 de contexto/Flyway).
- Front-end: **50 testes** em 9 arquivos (formatação, classificação, filtro por status e URL, busca sem acento, badge, cartão, painel com KPIs/panorama/distribuição/tabela/cartões, detalhe, alternância de tema claro/escuro).
- E2E Playwright: **9 testes** (indicadores + panorama + distribuição + tabela, filtro por abas, navegação pelo menu do topo refletida na URL, busca com limpeza, alternância de tema com persistência, detalhe com gráfico, histórico insuficiente, viagem inexistente, mobile 390×844 com cartões e sem overflow horizontal).
- Verificação visual complementar: dashboard editorial no sistema Ink (topbar + hero + rail + indicadores + panorama + distribuição + tabela/cartões) e detalhe conferidos por screenshot nos temas claro e escuro em 390, 1024, 1440 e 1920 px; sem rolagem horizontal.
- A tabela aparece em telas `>= 768px` e os cartões em telas menores (`useMediaQuery`), evitando DOM duplicado; os testes de componente cobrem os dois modos.

## Qualidade contínua no repositório

- `./mvnw test`, `pnpm test` e `pnpm e2e` precisam passar antes de cada commit relevante.
- `pnpm build` (typecheck + build de produção) e `pnpm lint` precisam passar sem erros; o build separa o chunk do detalhe (gráfico) por lazy loading.
- Sem arquivos ignorados por acidente: banco é Docker/Testcontainers, dados de teste são efêmeros.

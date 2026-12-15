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
  - `TripRadarApiIT`: lista com os quatro status; detalhe com estatísticas e histórico; 404; shape JSON; validação de amostra mínima; histórico respeitando a janela; ordenação.
  - `ObservationApiIT`: `POST` persiste e aparece no próximo `GET`; validações (preço zero/negativo, `observedAt` ausente) → 400; viagem inexistente → 404.
  - `FlywayMigrationTest`: schema e seed aplicados; seis viagens do piloto presentes com os quatro status possíveis.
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

## Qualidade contínua no repositório

- `./mvnw test` e `pnpm test` precisam passar antes de cada commit.
- `pnpm build` (typecheck + build de produção) precisa passar.
- Sem arquivos ignorados por acidente: banco é Docker/Testcontainers, dados de teste são efêmeros.

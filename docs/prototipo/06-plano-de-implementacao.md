# Plano de implementação

Execução native (eu mesmo implemento nesta sessão), em ciclos TDD com commits pequenos.

## Tarefas

1. **Fundação do repositório** — README, `.gitignore`, docs, repo público `JV-L0pes/passhub-radar`. ✅
2. **Esqueleto do back-end** — projeto Spring Boot 4.2.0 (Java 21, Maven wrapper), `docker-compose.yml` com PostgreSQL 18 na porta 5433, `application.yml`.
   - Teste: contexto sobe com Testcontainers.
3. **Domínio do radar (TDD)** — `PriceRadarAnalyzer` e tipos de domínio.
   - Testes: `PriceRadarAnalyzerTest` cobrindo os casos de borda listados em `03-regra-do-radar.md`.
4. **Schema e seed (Flyway)** — `V1__create_schema.sql`, `V2__seed_pilot_data.sql`.
   - Teste de integração: migrations aplicam e seed contém os quatro status.
5. **Persistência (JDBC)** — `JdbcTripRepository`, `JdbcPriceObservationRepository`.
   - Cobertos pelos testes HTTP de integração.
6. **Aplicação** — `RadarQueryService`, `ObservationService`, `TripRadar` e exceção de viagem inexistente.
7. **API REST (TDD)** — `RadarController`, DTOs, `ApiExceptionHandler`.
   - Testes de integração: `TripRadarApiIT`, `ObservationApiIT` (HTTP real → PostgreSQL real).
8. **Front-end: scaffold e fundação** — Vite + React + TS + Tailwind + shadcn/ui, aliases FSD, proxy `/api`, Vitest + Playwright.
9. **Front-end: entidade e utilitários (TDD)** — tipos, cliente HTTP, formatação, rótulos de status, `StatusBadge`.
10. **Front-end: páginas e widgets** — painel (`/`) e detalhe (`/viagens/:tripId`), cartões, gráfico de histórico, estados de loading/erro/vazio, responsivo.
11. **E2E Playwright** — fluxos principais contra o stack completo.
12. **Verificação final e documentação** — rodar todas as suítes, build de produção, subir o stack, conferir visualmente, atualizar README e push.

## Rastreabilidade com o desafio

| Pedido do desafio | Onde está |
| --- | --- |
| guardar histórico de preços de rotas | `price_observations` + `POST /api/trips/{id}/observations` + seed |
| mostrar se o preço atual está abaixo/acima do normal | `PriceRadarAnalyzer` + `GET /api/trips` + painel |
| banco de dados | PostgreSQL + Flyway |
| interface visual simples | SPA React (painel + detalhe) |
| dados fornecidos para o piloto | base sintética marcada e documentada (dados reais não estavam disponíveis) |
| "bom preço" e impacto de errar | README + docs institucionais + amostra mínima e transparência na UI |
| extra de segurança na compra | faixa típica, posição no histórico, tendência 7d, antecedência, dia da semana, tamanho da amostra |
| TDD e E2E por camada | testes de domínio, integração HTTP+PostgreSQL, Vitest/Testing Library, Playwright |

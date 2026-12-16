# Plano de implementação

Execução native (eu mesmo implemento nesta sessão), em ciclos TDD com commits pequenos. Todas as tarefas abaixo foram concluídas e verificadas.

## Tarefas

- [x] **1. Fundação do repositório** — README, `.gitignore`, docs, repo público `JV-L0pes/passhub-radar`.
- [x] **2. Esqueleto do back-end** — Spring Boot 4.2.0 (Java 21, Maven wrapper), `docker-compose.yml` com PostgreSQL 18 na porta 5439, `application.yml`.
  - Teste: contexto sobe com Testcontainers (`RadarApplicationTests`).
- [x] **3. Domínio do radar (TDD)** — `PriceRadarAnalyzer` e tipos de domínio.
  - Testes: `PriceRadarAnalyzerTest` com 18 casos cobrindo os casos de borda de `03-regra-do-radar.md`.
- [x] **4. Schema e seed (Flyway)** — `V1__create_schema.sql`, `V2__seed_pilot_data.sql`.
  - Verificação: seed com 6 viagens cobrindo os quatro status (`TripRadarApiTest`).
- [x] **5. Persistência (JDBC)** — `JdbcTripRepository`, `JdbcPriceObservationRepository`.
  - Cobertos pelos testes HTTP de integração.
- [x] **6. Aplicação** — `RadarQueryService`, `ObservationService`, `TripRadar` e `TripNotFoundException`.
- [x] **7. API REST (TDD)** — `RadarController`, DTOs, `ApiExceptionHandler` com Problem Details.
  - Testes de integração: `TripRadarApiTest` (5) e `ObservationApiTest` (6), HTTP real → PostgreSQL real.
- [x] **8. Front-end: scaffold e fundação** — Vite 8 + React 19 + TS 7 + Tailwind v4 + shadcn/ui, aliases FSD, proxy `/api`, Vitest + Playwright.
- [x] **9. Front-end: entidade e utilitários (TDD)** — tipos, cliente HTTP, formatação, rótulos de status, `TripStatusBadge`, `TripCard`.
- [x] **10. Front-end: páginas e widgets** — painel (`/`) e detalhe (`/viagens/:tripId`), filtro por resultado, gráfico de histórico, estados de loading/erro/vazio, responsivo.
- [x] **11. E2E Playwright** — 6 fluxos contra stack completo, incluindo mobile 390×844.
- [x] **12. Verificação final e documentação** — suítes verdes, build de produção, screenshots revisados (390/1024/1440/1920 px), sem overflow horizontal em 768/1024/1536/1920 px, README e docs atualizados, push.
- [x] **13. Refatoração visual premium (dark shadcn dashboard)** — tema escuro com tokens shadcn, fonte Geist, sidebar funcional com filtros por URL, topbar, KPIs, panorama de preços (faixa típica x preço atual), distribuição em donut, tabela desktop / cartões mobile, busca por rota/cidade, detalhe reorganizado (veredito, estatísticas, gráfico, contexto, metodologia). API de resumo ganhou `lowerBandCents`/`upperBandCents`.
- [x] **14. Redesign no sistema "Ink" do portfólio + tema claro/escuro** — paleta papel/tinta/dourado, Archivo variável + Martian Mono, cantos retos, rótulos em mono, réguas finas, hero tipográfico com rail de metodologia, indicadores em faixa, panorama como ledger, distribuição em barra segmentada, tabela editorial e cartões; botão de tema com `CircleHalf`, `data-theme`, persistência em `localStorage`, preferência do sistema por padrão e revelação circular via View Transitions; gráfico e marcações adaptados aos dois temas.
- [x] **15. Adaptação à planilha real do piloto** — `data/precos-ficticios.csv` versionado (1008 cotações, 6 rotas, 4 companhias, 90 datas); modelo migrado para `routes` + `airlines` + `price_observations` (voo como atributo da oferta, chave natural única por rota+data+voo+companhia); seed Flyway gerado por `scripts/generate-seed-sql.mjs`; série do radar passou a ser o menor preço de cada dia por rota e o preço atual é a menor oferta da coleta mais recente; API migrada de `/api/trips` para `/api/routes` (com ofertas da última coleta e `offersCount`); detalhe ganhou "Ofertas da última coleta" (companhia mais barata); front, testes, docs e ADR 0004 atualizados.
- [x] **17. Ícone temático, auditoria de dados e responsividade em 100% de zoom** — marca do PassHub trocada por ícone de radar (arcos concêntricos + blip dourado) no logo e favicon; `SeedDataIntegrityTest` valida contagens, somas, extremos e unicidade do seed contra o CSV; container principal ampliado para `max-width: 112rem` para usar melhor telas de 1920 px (100% de zoom) mantendo 1536 px (1920 físico a 125%) e demais breakpoints sem overflow.
- [x] **16. Painel analítico com os dados da planilha** — panorama virou small multiples (linha de 90 dias do menor preço diário + faixa típica + marcador do preço atual por rota); nova API `GET /api/insights` (matriz de companhias por rota com preço médio e dias como mais barata + índice semanal normalizado por rota); novas seções "Companhias por rota" e "Quando os preços sobem" em gráfico de barras divergente; KPIs sem os quadradinhos sem explicação e hero sem "Sem chute, sem planilha" (substituído pela data da última coleta); `history` incluído no resumo de `GET /api/routes`.

## Rastreabilidade com o desafio

| Pedido do desafio | Onde está |
| --- | --- |
| guardar histórico de preços de rotas | `price_observations` + `POST /api/routes/{id}/observations` + seed da planilha |
| mostrar se o preço atual está abaixo/acima do normal | `PriceRadarAnalyzer` + `GET /api/routes` + painel |
| banco de dados | PostgreSQL + Flyway |
| interface visual simples | SPA React (painel + detalhe) |
| dados fornecidos para o piloto | base sintética marcada e documentada (dados reais não estavam disponíveis) |
| "bom preço" e impacto de errar | README + docs institucionais + amostra mínima e transparência na UI |
| extra de segurança na compra | faixa típica, posição no histórico, tendência 7d, antecedência, dia da semana, tamanho da amostra |
| TDD e E2E por camada | testes de domínio, integração HTTP+PostgreSQL, Vitest/Testing Library, Playwright |

## Verificação executada

- `backend`: `mvnw.cmd test` → 34 testes, 0 falhas (inclui `SeedDataIntegrityTest` conferindo totais do CSV no PostgreSQL).
- `frontend`: `pnpm test` → 47 testes, 0 falhas; `pnpm lint` → sem avisos; `pnpm build` → build OK com code splitting.
- E2E: `pnpm e2e` → 9 testes, 0 falhas, contra PostgreSQL (compose), back-end Spring Boot e Vite reais com o seed real da planilha.
- Visual: screenshots do dashboard escuro e do detalhe em 390, 1024, 1440 e 1920 px revisados, sem erros de console; `scrollWidth` sem overflow horizontal em 768, 1024, 1536 e 1920 px.

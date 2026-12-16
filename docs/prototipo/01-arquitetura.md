# Arquitetura do protótipo

## Visão geral

Protótipo em **monolito modular**: um único back-end Spring Boot e uma SPA React, com um único contexto de domínio (`radar`). A separação é por módulo e camada, não por serviço, porque o escopo é pequeno e o custo de rede/operação de microserviços não se paga agora. O desenho deixa claro onde um segundo contexto entraria se o produto crescer (ex.: `alertas`, `ingestao`).

```
┌─────────────────────────────┐        HTTP/JSON        ┌────────────────────────────────────┐
│ frontend/ (SPA React + Vite)│ ──────────────────────▶ │ backend/ (Spring Boot, monolito)    │
│ FSD: app → pages → widgets  │ ◀────────────────────── │ interfaces/rest → application →     │
│      → features → entities  │                         │ domain ◀── infrastructure/persistence│
│      → shared               │                         └───────────────┬────────────────────┘
└─────────────────────────────┘                                         │ JDBC
                                                                         ▼
                                                          PostgreSQL (Flyway migrations)
```

## Back-end — DDD no contexto `radar`

Pacote base: `br.com.passhub.radar` (o contexto `radar` é o próprio módulo nesta fase). Dentro dele:

| Camada | Responsabilidade | Exemplos |
| --- | --- | --- |
| `domain` | regras e tipos do negócio, sem Spring, sem SQL | `Route`, `Trip`, `PriceObservation`, `PriceRadarAnalyzer`, `RadarAnalysis` |
| `application` | orquestra casos de uso e define portas de saída | `RadarQueryService`, `ObservationService`, `TripRepository`, `PriceObservationRepository` |
| `infrastructure` | adaptadores técnicos | `JdbcTripRepository`, `JdbcPriceObservationRepository`, `ClockConfiguration`, CORS |
| `interfaces.rest` | entrada HTTP, DTOs e tratamento de erro | `RadarController`, `ApiExceptionHandler` |

Decisões:

- O **domínio não conhece framework**. O cálculo do radar é uma função pura, testável sem banco e sem Spring.
- A aplicação depende de **portas** (`TripRepository`, `PriceObservationRepository`); a infraestrutura implementa com `JdbcClient` e SQL explícito. Sem ORM: menos mágica e SQL revisável.
- DTOs da API são separados dos modelos de domínio.
- Erros seguem o padrão **Problem Details (RFC 9457)** com `ProblemDetail`.
- Datas/horas em `Instant` (UTC no banco, `TIMESTAMPTZ`); dinheiro em **centavos inteiros** (`BIGINT`).

## Front-end — Feature-Sliced Design

Stack: React + TypeScript + Vite + Tailwind CSS + shadcn/ui (componentes próprios: Button, Tabs, Input, Table, Chart, Skeleton), com o sistema visual "Ink" do portfólio do autor: paleta papel/tinta/dourado (`#FBFBF9`, `#0D0D0C`, `#8A6B00`/`#F3CA4D`, tinta invertida no escuro), tipografia Archivo variável (eixo `wdth`) + Martian Mono para rótulos, cantos retos, réguas finas e um único matiz de destaque. Tema claro e escuro via `data-theme` no `<html>`, persistido em `localStorage` e com troca por revelação circular (`View Transitions`) ancorada no botão. Layout editorial: topbar com navegação por filtros (`?status=`), hero tipográfico com rail de metodologia, faixa de indicadores, panorama de preços, distribuição em barra segmentada, tabela no desktop e cartões no mobile, busca por rota/cidade.

```
frontend/src/
  app/        providers, rotas, layout global, estilos
  pages/      telas: painel do radar e detalhe da rota
  widgets/    blocos compostos: cabeçalho, KPIs, panorama de preços, distribuição, tabela/cartões, gráfico de histórico, ofertas da última coleta
  features/   interações: registrar preço (se presente), filtro/ordenação (se presente)
  entities/   modelo do domínio no cliente + API: trip, radar, status
  shared/     UI base (shadcn), http client, formatação (moeda, datas), configuração
```

Regra de dependência do FSD: camadas de cima podem importar de baixo, nunca o contrário; nada importa de `pages`/`app` exceto `app`. Imports entre camadas usam aliases (`@/entities/trip`, etc.).

A SPA tem duas rotas:

- `/` — painel com todas as rotas monitoradas, menor preço atual, rótulo e explicação curta;
- `/rotas/:routeId` — detalhe com estatísticas, gráfico do histórico (menor preço por dia), contexto, ofertas da última coleta e transparência do cálculo.

Em desenvolvimento, o Vite faz proxy de `/api` para `http://localhost:8080`, evitando CORS. O back-end também libera CORS para `http://localhost:5173` por configuração.

## Topologia local

- `docker compose up -d` sobe **apenas** o PostgreSQL 18 na porta host `5439` (escolhida para não conflitar com o PostgreSQL local nem com outros containers da máquina).
- Back-end: `./mvnw spring-boot:run` na porta `8080`; Flyway aplica schema + seed sintético na subida.
- Front-end: `pnpm dev` na porta `5173`.
- Testes de integração do back-end sobem um PostgreSQL efêmero com **Testcontainers** (`@ServiceConnection`), sem depender do compose.
- Testes E2E de UI usam **Playwright** contra back-end + front-end reais; por padrão o Playwright sobe o back-end na porta `18080` e o Vite na `5173`, com proxy apontando para o back-end de teste (variável `VITE_API_PROXY_TARGET`).

## O que ficou fora (consciente)

- autenticação, multiusuário, alertas, ingestão automática de dados reais;
- ida e volta, bagagem, companhias, aeroportos próximos;
- cache, paginação e otimização de listagem (o piloto tem 6 rotas e 1008 cotações);
- observabilidade além de health check do Actuator.

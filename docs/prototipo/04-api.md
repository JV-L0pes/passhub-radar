# API REST

Base: `http://localhost:8080/api`. JSON em UTF-8. Datas `YYYY-MM-DD`, instantes ISO-8601 em UTC (ex.: `2026-12-15T12:00:00Z`). Dinheiro em centavos (`priceCents`). Classificações: `GOOD_PRICE`, `NORMAL`, `ABOVE_NORMAL`, `INSUFFICIENT_DATA`.

## `GET /api/trips`

Lista as viagens monitoradas com o resumo do radar. Ordenada por data de ida, origem e destino.

**200 OK**

```json
[
  {
    "tripId": 1,
    "origin": { "iata": "GRU", "city": "São Paulo" },
    "destination": { "iata": "GIG", "city": "Rio de Janeiro" },
    "departureDate": "2027-01-18",
    "departureWeekday": "MONDAY",
    "daysUntilDeparture": 34,
    "currentPriceCents": 32990,
    "currency": "BRL",
    "observedAt": "2026-12-15T12:00:00Z",
    "classification": "GOOD_PRICE",
    "typicalPriceCents": 42000,
    "lowerBandCents": 39800,
    "upperBandCents": 51000,
    "variationFromTypicalPercent": -21.5,
    "sampleSize": 74,
    "minSamples": 14
  }
]
```

Quando `classification = INSUFFICIENT_DATA`: `typicalPriceCents`, `lowerBandCents`, `upperBandCents` e `variationFromTypicalPercent` são `null`, `sampleSize` é a quantidade de cotações anteriores (ex.: 4) e `minSamples` é o mínimo exigido (14).

## `GET /api/trips/{tripId}`

Detalhe da viagem para a tela do radar.

**200 OK**

```json
{
  "tripId": 1,
  "origin": { "iata": "GRU", "city": "São Paulo" },
  "destination": { "iata": "GIG", "city": "Rio de Janeiro" },
  "departureDate": "2027-01-18",
  "departureWeekday": "MONDAY",
  "daysUntilDeparture": 34,
  "current": {
    "priceCents": 32990,
    "currency": "BRL",
    "observedAt": "2026-12-15T12:00:00Z"
  },
  "classification": "GOOD_PRICE",
  "windowDays": 90,
  "minSamples": 14,
  "statistics": {
    "sampleSize": 74,
    "periodStart": "2026-10-02T12:00:00Z",
    "periodEnd": "2026-12-14T12:00:00Z",
    "typicalPriceCents": 42000,
    "lowerBandCents": 39800,
    "upperBandCents": 51000,
    "minPriceCents": 37200,
    "maxPriceCents": 53400,
    "averagePriceCents": 43600,
    "positionPercentile": 9,
    "variationFromTypicalPercent": -21.5,
    "trend": "DOWN",
    "trend7DaysPercent": -4.2
  },
  "history": [
    { "observedAt": "2026-10-02T12:00:00Z", "priceCents": 44990 }
  ]
}
```

- `windowDays` e `minSamples` são as regras vigentes do radar e vêm sempre no detalhe; `statistics` é `null` quando `classification = INSUFFICIENT_DATA`. `history` traz todas as cotações da janela (incluindo a atual), em ordem cronológica.
- `history` contém os pontos usados no gráfico.

**404 Not Found** — viagem inexistente, corpo em Problem Details:

```json
{
  "type": "about:blank",
  "title": "Viagem não encontrada",
  "status": 404,
  "detail": "Viagem 999 não existe.",
  "instance": "/api/trips/999"
}
```

## `POST /api/trips/{tripId}/observations`

Registra uma nova cotação para a viagem (ingestão manual/simulada). Moeda fixa `BRL` no protótipo.

**Request**

```json
{
  "priceCents": 32990,
  "observedAt": "2026-12-15T12:00:00Z",
  "source": "manual"
}
```

Validações: `priceCents` inteiro positivo até `99999999`; `observedAt` obrigatório; `source` opcional até 40 caracteres (default `manual`).

**201 Created** — header `Location: /api/trips/{tripId}`

```json
{
  "id": 450,
  "tripId": 1,
  "priceCents": 32990,
  "currency": "BRL",
  "observedAt": "2026-12-15T12:00:00Z",
  "source": "manual"
}
```

**400 Bad Request** — validação, em Problem Details (ex.: `"priceCents deve ser maior que zero"`).
**404 Not Found** — viagem inexistente.

## `GET /actuator/health`

Health check exposto pelo Actuator (`{"status":"UP"}`).

## Erros

Todos os erros de negócio/validação usam `application/problem+json` (RFC 9457) com `title`, `status`, `detail` e `instance`. Erros inesperados retornam 500 sem vazar stack trace.

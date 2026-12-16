# API REST

Base: `http://localhost:8080/api`. JSON em UTF-8. Datas `YYYY-MM-DD`. Dinheiro em centavos (`priceCents`). Classificações: `GOOD_PRICE`, `NORMAL`, `ABOVE_NORMAL`, `INSUFFICIENT_DATA`.

## `GET /api/routes`

Lista as rotas monitoradas com o resumo do radar. Ordenada por origem e destino.

**200 OK**

```json
[
  {
    "routeId": 1,
    "origin": { "iata": "GRU", "city": "São Paulo" },
    "destination": { "iata": "GIG", "city": "Rio de Janeiro" },
    "currentPriceCents": 79181,
    "currency": "BRL",
    "currentAirline": "VoeJá",
    "currentFlightNumber": "VJ4139",
    "observedDate": "2026-12-13",
    "classification": "ABOVE_NORMAL",
    "typicalPriceCents": 70600,
    "lowerBandCents": 65569,
    "upperBandCents": 74450,
    "variationFromTypicalPercent": 12.2,
    "sampleSize": 89,
    "minSamples": 14,
    "offersCount": 230
  }
]
```

- `currentPriceCents` é o **menor preço** da coleta mais recente (`observedDate`), com a companhia e o voo dessa oferta.
- `sampleSize` é o número de **dias** na baseline; `offersCount` é o total de ofertas (linhas da planilha) da rota.
- `history` traz o menor preço de cada dia da janela (baseline + data atual) e alimenta os small multiples do panorama.
- Quando `classification = INSUFFICIENT_DATA`: `typicalPriceCents`, `lowerBandCents`, `upperBandCents` e `variationFromTypicalPercent` são `null`.

## `GET /api/insights`

Indicadores derivados de todas as ofertas coletadas: média por companhia em cada rota (destacando a companhia mais barata com mais frequência) e índice semanal do menor preço diário.

**200 OK**

```json
{
  "routeAirlines": [
    {
      "routeId": 1,
      "originIata": "GRU",
      "destinationIata": "GIG",
      "airlines": [
        { "airline": "VoeJá", "offersCount": 78, "averagePriceCents": 70119, "cheapestDays": 68, "cheapest": true },
        { "airline": "CeuLinhas", "offersCount": 72, "averagePriceCents": 74696, "cheapestDays": 18, "cheapest": false },
        { "airline": "AeroSul", "offersCount": 80, "averagePriceCents": 81679, "cheapestDays": 4, "cheapest": false }
      ]
    }
  ],
  "weekdayPattern": [
    { "weekday": "MONDAY", "indexPercent": 94.8 },
    { "weekday": "TUESDAY", "indexPercent": 94.4 },
    { "weekday": "WEDNESDAY", "indexPercent": 94.7 },
    { "weekday": "THURSDAY", "indexPercent": 94.3 },
    { "weekday": "FRIDAY", "indexPercent": 107.2 },
    { "weekday": "SATURDAY", "indexPercent": 107.4 },
    { "weekday": "SUNDAY", "indexPercent": 106.8 }
  ]
}
```

- `cheapestDays` = número de dias em que a companhia teve a oferta mais barata da rota; empate resolvido por companhia e voo. `cheapest = true` marca a companhia com mais dias como mais barata na rota.
- `weekdayPattern`: índice = 100 × média (entre rotas) da razão entre o menor preço do dia e a média diária da própria rota; normalizar por rota evita que rotas caras dominem o índice.

## `GET /api/routes/{routeId}`

Detalhe da rota para a tela do radar.

**200 OK**

```json
{
  "routeId": 1,
  "origin": { "iata": "GRU", "city": "São Paulo" },
  "destination": { "iata": "GIG", "city": "Rio de Janeiro" },
  "current": {
    "priceCents": 79181,
    "currency": "BRL",
    "airline": "VoeJá",
    "flightNumber": "VJ4139",
    "observedDate": "2026-12-13"
  },
  "classification": "ABOVE_NORMAL",
  "windowDays": 90,
  "minSamples": 14,
  "offersCount": 230,
  "statistics": {
    "sampleSize": 89,
    "periodStart": "2026-09-15",
    "periodEnd": "2026-12-12",
    "typicalPriceCents": 70600,
    "lowerBandCents": 65569,
    "upperBandCents": 74450,
    "minPriceCents": 57416,
    "maxPriceCents": 92454,
    "averagePriceCents": 70472,
    "positionPercentile": 91,
    "variationFromTypicalPercent": 12.2,
    "trend": "DOWN",
    "trend7DaysPercent": -7.6
  },
  "history": [
    { "date": "2026-09-15", "priceCents": 64307 }
  ],
  "latestOffers": [
    { "airline": "VoeJá", "flightNumber": "VJ4139", "priceCents": 79181 },
    { "airline": "CeuLinhas", "flightNumber": "CL2136", "priceCents": 81994 },
    { "airline": "AeroSul", "flightNumber": "AS3370", "priceCents": 87879 }
  ]
}
```

- `statistics` é `null` quando `classification = INSUFFICIENT_DATA`.
- `history` traz o **menor preço de cada dia** da janela (baseline + data atual), em ordem cronológica.
- `latestOffers` traz todas as ofertas da coleta mais recente, ordenadas da mais barata para a mais cara.

**404 Not Found** — rota inexistente, em Problem Details:

```json
{
  "type": "about:blank",
  "title": "Rota não encontrada",
  "status": 404,
  "detail": "Rota 999 não existe.",
  "instance": "/api/routes/999"
}
```

## `POST /api/routes/{routeId}/observations`

Registra uma nova oferta para a rota (ingestão manual). Moeda fixa `BRL` e `source = manual` no protótipo.

**Request**

```json
{
  "observedDate": "2026-12-14",
  "airline": "VoeJá",
  "flightNumber": "VJ1234",
  "priceCents": 52000
}
```

Validações: `observedDate` obrigatória; `airline` obrigatória até 80 caracteres; `flightNumber` obrigatório, 3 a 10 letras/dígitos; `priceCents` inteiro positivo até `99999999`. Companhia e número do voo são normalizados (trim; voo em maiúsculas).

**201 Created** — header `Location: /api/routes/{routeId}`

```json
{
  "id": 1009,
  "routeId": 1,
  "observedDate": "2026-12-14",
  "airline": "VoeJá",
  "flightNumber": "VJ1234",
  "priceCents": 52000,
  "currency": "BRL",
  "source": "manual"
}
```

**400 Bad Request** — validação, em Problem Details.
**404 Not Found** — rota inexistente.
**409 Conflict** — já existe oferta para a mesma rota, data, voo e companhia (`title: "Oferta já registrada"`).

## `GET /actuator/health`

Health check exposto pelo Actuator (`{"status":"UP"}`).

## Erros

Todos os erros de negócio/validação usam `application/problem+json` (RFC 9457) com `title`, `status`, `detail` e `instance`.

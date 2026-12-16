import type {
  RadarInsights,
  RouteRadarDetail,
  RouteRadarSummary,
} from '@/entities/route/model/types'

export const goodRoute: RouteRadarSummary = {
  routeId: 6,
  origin: { iata: 'SSA', city: 'Salvador' },
  destination: { iata: 'GIG', city: 'Rio de Janeiro' },
  currentPriceCents: 26353,
  currency: 'BRL',
  currentAirline: 'CeuLinhas',
  currentFlightNumber: 'CL3283',
  observedDate: '2026-12-13',
  classification: 'GOOD_PRICE',
  typicalPriceCents: 29807,
  lowerBandCents: 27776,
  upperBandCents: 31547,
  variationFromTypicalPercent: -11.6,
  sampleSize: 89,
  minSamples: 14,
  offersCount: 230,
  history: [
    { date: '2026-12-11', priceCents: 29000 },
    { date: '2026-12-12', priceCents: 28500 },
    { date: '2026-12-13', priceCents: 26353 },
  ],
}

export const normalRoute: RouteRadarSummary = {
  routeId: 3,
  origin: { iata: 'POA', city: 'Porto Alegre' },
  destination: { iata: 'REC', city: 'Recife' },
  currentPriceCents: 62000,
  currency: 'BRL',
  currentAirline: 'VoeJá',
  currentFlightNumber: 'VJ6290',
  observedDate: '2026-12-13',
  classification: 'NORMAL',
  typicalPriceCents: 64000,
  lowerBandCents: 58000,
  upperBandCents: 68000,
  variationFromTypicalPercent: -3.1,
  sampleSize: 86,
  minSamples: 14,
  offersCount: 156,
  history: [
    { date: '2026-12-11', priceCents: 60000 },
    { date: '2026-12-12', priceCents: 64000 },
    { date: '2026-12-13', priceCents: 62000 },
  ],
}

export const aboveRoute: RouteRadarSummary = {
  routeId: 1,
  origin: { iata: 'GRU', city: 'São Paulo' },
  destination: { iata: 'GIG', city: 'Rio de Janeiro' },
  currentPriceCents: 79181,
  currency: 'BRL',
  currentAirline: 'VoeJá',
  currentFlightNumber: 'VJ4139',
  observedDate: '2026-12-13',
  classification: 'ABOVE_NORMAL',
  typicalPriceCents: 70600,
  lowerBandCents: 65569,
  upperBandCents: 74450,
  variationFromTypicalPercent: 12.2,
  sampleSize: 89,
  minSamples: 14,
  offersCount: 230,
  history: [
    { date: '2026-12-11', priceCents: 76000 },
    { date: '2026-12-12', priceCents: 81000 },
    { date: '2026-12-13', priceCents: 79181 },
  ],
}

export const insufficientRoute: RouteRadarSummary = {
  routeId: 5,
  origin: { iata: 'GRU', city: 'São Paulo' },
  destination: { iata: 'CWB', city: 'Curitiba' },
  currentPriceCents: 72410,
  currency: 'BRL',
  currentAirline: 'RotaBrasil',
  currentFlightNumber: 'RB9275',
  observedDate: '2026-12-13',
  classification: 'INSUFFICIENT_DATA',
  typicalPriceCents: null,
  lowerBandCents: null,
  upperBandCents: null,
  variationFromTypicalPercent: null,
  sampleSize: 4,
  minSamples: 14,
  offersCount: 9,
  history: [
    { date: '2026-12-09', priceCents: 69000 },
    { date: '2026-12-10', priceCents: 70000 },
    { date: '2026-12-11', priceCents: 71000 },
    { date: '2026-12-12', priceCents: 70500 },
    { date: '2026-12-13', priceCents: 72410 },
  ],
}

export const allRoutes: RouteRadarSummary[] = [
  insufficientRoute,
  goodRoute,
  normalRoute,
  aboveRoute,
]

export const insightsFixture: RadarInsights = {
  routeAirlines: [
    {
      routeId: 1,
      originIata: 'GRU',
      destinationIata: 'GIG',
      airlines: [
        { airline: 'VoeJá', offersCount: 78, averagePriceCents: 70119, cheapestDays: 68, cheapest: true },
        { airline: 'CeuLinhas', offersCount: 72, averagePriceCents: 74696, cheapestDays: 18, cheapest: false },
        { airline: 'AeroSul', offersCount: 80, averagePriceCents: 81679, cheapestDays: 4, cheapest: false },
      ],
    },
    {
      routeId: 6,
      originIata: 'SSA',
      destinationIata: 'GIG',
      airlines: [
        { airline: 'VoeJá', offersCount: 74, averagePriceCents: 29667, cheapestDays: 49, cheapest: true },
        { airline: 'RotaBrasil', offersCount: 74, averagePriceCents: 30890, cheapestDays: 28, cheapest: false },
        { airline: 'CeuLinhas', offersCount: 82, averagePriceCents: 31842, cheapestDays: 13, cheapest: false },
      ],
    },
  ],
  weekdayPattern: [
    { weekday: 'MONDAY', indexPercent: 94.8 },
    { weekday: 'TUESDAY', indexPercent: 94.4 },
    { weekday: 'WEDNESDAY', indexPercent: 94.7 },
    { weekday: 'THURSDAY', indexPercent: 94.3 },
    { weekday: 'FRIDAY', indexPercent: 107.2 },
    { weekday: 'SATURDAY', indexPercent: 107.4 },
    { weekday: 'SUNDAY', indexPercent: 106.8 },
  ],
}

export const goodDetail: RouteRadarDetail = {
  routeId: 6,
  origin: { iata: 'SSA', city: 'Salvador' },
  destination: { iata: 'GIG', city: 'Rio de Janeiro' },
  current: {
    priceCents: 26353,
    currency: 'BRL',
    airline: 'CeuLinhas',
    flightNumber: 'CL3283',
    observedDate: '2026-12-13',
  },
  classification: 'GOOD_PRICE',
  windowDays: 90,
  minSamples: 14,
  offersCount: 230,
  statistics: {
    sampleSize: 89,
    periodStart: '2026-09-15',
    periodEnd: '2026-12-12',
    typicalPriceCents: 29807,
    lowerBandCents: 27776,
    upperBandCents: 31547,
    minPriceCents: 19231,
    maxPriceCents: 39053,
    averagePriceCents: 30010,
    positionPercentile: 16,
    variationFromTypicalPercent: -11.6,
    trend: 'UP',
    trend7DaysPercent: 11.4,
  },
  history: [
    { date: '2026-12-11', priceCents: 29000 },
    { date: '2026-12-12', priceCents: 28500 },
    { date: '2026-12-13', priceCents: 26353 },
  ],
  latestOffers: [
    { airline: 'CeuLinhas', flightNumber: 'CL3283', priceCents: 26353 },
    { airline: 'RotaBrasil', flightNumber: 'RB8558', priceCents: 27170 },
  ],
}

export const insufficientDetail: RouteRadarDetail = {
  routeId: 5,
  origin: { iata: 'GRU', city: 'São Paulo' },
  destination: { iata: 'CWB', city: 'Curitiba' },
  current: {
    priceCents: 72410,
    currency: 'BRL',
    airline: 'RotaBrasil',
    flightNumber: 'RB9275',
    observedDate: '2026-12-13',
  },
  classification: 'INSUFFICIENT_DATA',
  windowDays: 90,
  minSamples: 14,
  offersCount: 5,
  statistics: null,
  history: [
    { date: '2026-12-09', priceCents: 69000 },
    { date: '2026-12-10', priceCents: 70000 },
    { date: '2026-12-11', priceCents: 71000 },
    { date: '2026-12-12', priceCents: 70500 },
    { date: '2026-12-13', priceCents: 72410 },
  ],
  latestOffers: [{ airline: 'RotaBrasil', flightNumber: 'RB9275', priceCents: 72410 }],
}

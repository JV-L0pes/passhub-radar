export type Classification = 'GOOD_PRICE' | 'NORMAL' | 'ABOVE_NORMAL' | 'INSUFFICIENT_DATA'

export type Trend = 'UP' | 'DOWN' | 'STABLE' | 'UNKNOWN'

export interface RoutePoint {
  iata: string
  city: string
}

export interface TripSummary {
  tripId: number
  origin: RoutePoint
  destination: RoutePoint
  departureDate: string
  departureWeekday: string
  daysUntilDeparture: number
  currentPriceCents: number
  currency: string
  observedAt: string
  classification: Classification
  typicalPriceCents: number | null
  lowerBandCents: number | null
  upperBandCents: number | null
  variationFromTypicalPercent: number | null
  sampleSize: number
  minSamples: number
}

export interface CurrentPrice {
  priceCents: number
  currency: string
  observedAt: string
}

export interface RadarStatistics {
  sampleSize: number
  periodStart: string
  periodEnd: string
  typicalPriceCents: number
  lowerBandCents: number
  upperBandCents: number
  minPriceCents: number
  maxPriceCents: number
  averagePriceCents: number
  positionPercentile: number
  variationFromTypicalPercent: number
  trend: Trend
  trend7DaysPercent: number | null
}

export interface PricePoint {
  observedAt: string
  priceCents: number
}

export interface TripDetail {
  tripId: number
  origin: RoutePoint
  destination: RoutePoint
  departureDate: string
  departureWeekday: string
  daysUntilDeparture: number
  current: CurrentPrice
  classification: Classification
  windowDays: number
  minSamples: number
  statistics: RadarStatistics | null
  history: PricePoint[]
}

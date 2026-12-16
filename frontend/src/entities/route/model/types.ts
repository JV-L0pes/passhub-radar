export type Classification = 'GOOD_PRICE' | 'NORMAL' | 'ABOVE_NORMAL' | 'INSUFFICIENT_DATA'

export type Trend = 'UP' | 'DOWN' | 'STABLE' | 'UNKNOWN'

export interface RoutePoint {
  iata: string
  city: string
}

export interface RouteRadarSummary {
  routeId: number
  origin: RoutePoint
  destination: RoutePoint
  currentPriceCents: number
  currency: string
  currentAirline: string
  currentFlightNumber: string
  observedDate: string
  classification: Classification
  typicalPriceCents: number | null
  lowerBandCents: number | null
  upperBandCents: number | null
  variationFromTypicalPercent: number | null
  sampleSize: number
  minSamples: number
  offersCount: number
  history: DailyPrice[]
}

export interface AirlineRouteStats {
  airline: string
  offersCount: number
  averagePriceCents: number
  cheapestDays: number
  cheapest: boolean
}

export interface RouteAirlines {
  routeId: number
  originIata: string
  destinationIata: string
  airlines: AirlineRouteStats[]
}

export interface WeekdayIndex {
  weekday: string
  indexPercent: number
}

export interface RadarInsights {
  routeAirlines: RouteAirlines[]
  weekdayPattern: WeekdayIndex[]
}

export interface CurrentOffer {
  priceCents: number
  currency: string
  airline: string
  flightNumber: string
  observedDate: string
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

export interface DailyPrice {
  date: string
  priceCents: number
}

export interface Offer {
  airline: string
  flightNumber: string
  priceCents: number
}

export interface RouteRadarDetail {
  routeId: number
  origin: RoutePoint
  destination: RoutePoint
  current: CurrentOffer
  classification: Classification
  windowDays: number
  minSamples: number
  offersCount: number
  statistics: RadarStatistics | null
  history: DailyPrice[]
  latestOffers: Offer[]
}

import { classificationLabel } from '@/entities/trip/lib/classification'
import type { Classification, TripSummary } from '@/entities/trip/model/types'

export type TripFilter = 'ALL' | Classification

export const FILTER_ORDER: TripFilter[] = [
  'ALL',
  'GOOD_PRICE',
  'NORMAL',
  'ABOVE_NORMAL',
  'INSUFFICIENT_DATA',
]

export function filterLabel(filter: TripFilter): string {
  return filter === 'ALL' ? 'Todos' : classificationLabel(filter)
}

export function parseTripFilter(value: string | null | undefined): TripFilter {
  return FILTER_ORDER.includes(value as TripFilter) ? (value as TripFilter) : 'ALL'
}

export function countByFilter(trips: TripSummary[]): Record<TripFilter, number> {
  const counts: Record<TripFilter, number> = {
    ALL: trips.length,
    GOOD_PRICE: 0,
    NORMAL: 0,
    ABOVE_NORMAL: 0,
    INSUFFICIENT_DATA: 0,
  }
  for (const trip of trips) {
    counts[trip.classification] += 1
  }
  return counts
}

export function applyFilter(trips: TripSummary[], filter: TripFilter): TripSummary[] {
  return filter === 'ALL' ? trips : trips.filter((trip) => trip.classification === filter)
}

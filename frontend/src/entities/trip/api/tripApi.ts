import { getJson } from '@/shared/api/http'
import type { TripDetail, TripSummary } from '../model/types'

export function fetchTrips(): Promise<TripSummary[]> {
  return getJson<TripSummary[]>('/api/trips')
}

export function fetchTripDetail(tripId: number): Promise<TripDetail> {
  return getJson<TripDetail>(`/api/trips/${tripId}`)
}

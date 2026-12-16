import type { TripSummary } from '@/entities/trip/model/types'

function normalize(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
}

export function filterTripsByQuery(trips: TripSummary[], query: string): TripSummary[] {
  const tokens = normalize(query).split(/\s+/).filter(Boolean)
  if (tokens.length === 0) {
    return trips
  }
  return trips.filter((trip) => {
    const haystack = normalize(
      [
        trip.origin.iata,
        trip.origin.city,
        trip.destination.iata,
        trip.destination.city,
      ].join(' '),
    )
    return tokens.every((token) => haystack.includes(token))
  })
}

import { describe, expect, it } from 'vitest'
import { allSummaries } from '@/test/fixtures'
import { filterTripsByQuery } from './tripSearch'

describe('filterTripsByQuery', () => {
  it('returns every trip for an empty or blank query', () => {
    expect(filterTripsByQuery(allSummaries, '')).toHaveLength(4)
    expect(filterTripsByQuery(allSummaries, '   ')).toHaveLength(4)
  })

  it('matches cities and airport codes ignoring case and accents', () => {
    expect(filterTripsByQuery(allSummaries, 'RECIFE').map((trip) => trip.tripId)).toEqual([3])
    expect(filterTripsByQuery(allSummaries, 'florianopolis').map((trip) => trip.tripId)).toEqual([6])
    expect(filterTripsByQuery(allSummaries, 'sao paulo').map((trip) => trip.tripId)).toEqual([
      6, 1, 3, 5,
    ])
  })

  it('requires every token to match and supports origin plus destination codes', () => {
    expect(filterTripsByQuery(allSummaries, 'GRU GIG').map((trip) => trip.tripId)).toEqual([1])
    expect(filterTripsByQuery(allSummaries, 'gru for').map((trip) => trip.tripId)).toEqual([5])
  })

  it('returns nothing when no trip matches', () => {
    expect(filterTripsByQuery(allSummaries, 'Lisboa')).toEqual([])
  })
})

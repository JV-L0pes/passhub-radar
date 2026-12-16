import { describe, expect, it } from 'vitest'
import { allSummaries } from '@/test/fixtures'
import { applyFilter, countByFilter, filterLabel, parseTripFilter } from './tripFilter'

describe('tripFilter', () => {
  it('labels the "all" option and reuses the classification labels', () => {
    expect(filterLabel('ALL')).toBe('Todos')
    expect(filterLabel('GOOD_PRICE')).toBe('Bom preço')
    expect(filterLabel('INSUFFICIENT_DATA')).toBe('Histórico insuficiente')
  })

  it('counts trips per classification and in total', () => {
    expect(countByFilter(allSummaries)).toEqual({
      ALL: 4,
      GOOD_PRICE: 1,
      NORMAL: 1,
      ABOVE_NORMAL: 1,
      INSUFFICIENT_DATA: 1,
    })
  })

  it('filters by classification without mutating the list', () => {
    expect(applyFilter(allSummaries, 'ALL')).toHaveLength(4)
    expect(applyFilter(allSummaries, 'GOOD_PRICE').map((trip) => trip.tripId)).toEqual([1])
    expect(applyFilter(allSummaries, 'ABOVE_NORMAL').map((trip) => trip.tripId)).toEqual([5])
    expect(applyFilter(allSummaries, 'NORMAL')).toHaveLength(1)
  })

  it('parses only known statuses from the URL and falls back to all', () => {
    expect(parseTripFilter('GOOD_PRICE')).toBe('GOOD_PRICE')
    expect(parseTripFilter('INSUFFICIENT_DATA')).toBe('INSUFFICIENT_DATA')
    expect(parseTripFilter('qualquer-coisa')).toBe('ALL')
    expect(parseTripFilter('')).toBe('ALL')
    expect(parseTripFilter(null)).toBe('ALL')
  })
})

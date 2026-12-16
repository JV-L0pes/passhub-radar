import { describe, expect, it } from 'vitest'
import { allRoutes } from '@/test/fixtures'
import { applyFilter, countByFilter, filterLabel, parseRouteFilter } from './routeFilter'

describe('routeFilter', () => {
  it('labels the "all" option and reuses the classification labels', () => {
    expect(filterLabel('ALL')).toBe('Todos')
    expect(filterLabel('GOOD_PRICE')).toBe('Bom preço')
    expect(filterLabel('INSUFFICIENT_DATA')).toBe('Histórico insuficiente')
  })

  it('counts routes per classification and in total', () => {
    expect(countByFilter(allRoutes)).toEqual({
      ALL: 4,
      GOOD_PRICE: 1,
      NORMAL: 1,
      ABOVE_NORMAL: 1,
      INSUFFICIENT_DATA: 1,
    })
  })

  it('filters by classification without mutating the list', () => {
    expect(applyFilter(allRoutes, 'ALL')).toHaveLength(4)
    expect(applyFilter(allRoutes, 'GOOD_PRICE').map((route) => route.routeId)).toEqual([6])
    expect(applyFilter(allRoutes, 'ABOVE_NORMAL').map((route) => route.routeId)).toEqual([1])
    expect(applyFilter(allRoutes, 'NORMAL')).toHaveLength(1)
  })

  it('parses only known statuses from the URL and falls back to all', () => {
    expect(parseRouteFilter('GOOD_PRICE')).toBe('GOOD_PRICE')
    expect(parseRouteFilter('INSUFFICIENT_DATA')).toBe('INSUFFICIENT_DATA')
    expect(parseRouteFilter('qualquer-coisa')).toBe('ALL')
    expect(parseRouteFilter('')).toBe('ALL')
    expect(parseRouteFilter(null)).toBe('ALL')
  })
})

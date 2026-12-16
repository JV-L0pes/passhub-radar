import { describe, expect, it } from 'vitest'
import { allRoutes } from '@/test/fixtures'
import { filterRoutesByQuery } from './routeSearch'

describe('filterRoutesByQuery', () => {
  it('returns every route for an empty or blank query', () => {
    expect(filterRoutesByQuery(allRoutes, '')).toHaveLength(4)
    expect(filterRoutesByQuery(allRoutes, '   ')).toHaveLength(4)
  })

  it('matches cities and airport codes ignoring case and accents', () => {
    expect(filterRoutesByQuery(allRoutes, 'RECIFE').map((route) => route.routeId)).toEqual([3])
    expect(filterRoutesByQuery(allRoutes, 'curitiba').map((route) => route.routeId)).toEqual([5])
    expect(filterRoutesByQuery(allRoutes, 'sao paulo').map((route) => route.routeId)).toEqual([
      5, 1,
    ])
  })

  it('requires every token to match and supports origin plus destination codes', () => {
    expect(filterRoutesByQuery(allRoutes, 'GRU GIG').map((route) => route.routeId)).toEqual([1])
    expect(filterRoutesByQuery(allRoutes, 'poa rec').map((route) => route.routeId)).toEqual([3])
  })

  it('returns nothing when no route matches', () => {
    expect(filterRoutesByQuery(allRoutes, 'Lisboa')).toEqual([])
  })
})

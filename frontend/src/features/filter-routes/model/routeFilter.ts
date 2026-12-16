import { classificationLabel } from '@/entities/route/lib/classification'
import type { Classification, RouteRadarSummary } from '@/entities/route/model/types'

export type RouteFilter = 'ALL' | Classification

export const FILTER_ORDER: RouteFilter[] = [
  'ALL',
  'GOOD_PRICE',
  'NORMAL',
  'ABOVE_NORMAL',
  'INSUFFICIENT_DATA',
]

export function filterLabel(filter: RouteFilter): string {
  return filter === 'ALL' ? 'Todos' : classificationLabel(filter)
}

export function parseRouteFilter(value: string | null | undefined): RouteFilter {
  return FILTER_ORDER.includes(value as RouteFilter) ? (value as RouteFilter) : 'ALL'
}

export function countByFilter(routes: RouteRadarSummary[]): Record<RouteFilter, number> {
  const counts: Record<RouteFilter, number> = {
    ALL: routes.length,
    GOOD_PRICE: 0,
    NORMAL: 0,
    ABOVE_NORMAL: 0,
    INSUFFICIENT_DATA: 0,
  }
  for (const route of routes) {
    counts[route.classification] += 1
  }
  return counts
}

export function applyFilter(routes: RouteRadarSummary[], filter: RouteFilter): RouteRadarSummary[] {
  return filter === 'ALL' ? routes : routes.filter((route) => route.classification === filter)
}

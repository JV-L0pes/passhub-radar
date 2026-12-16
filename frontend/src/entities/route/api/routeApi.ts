import { getJson } from '@/shared/api/http'
import type { RouteRadarDetail, RouteRadarSummary } from '../model/types'

export function fetchRoutes(): Promise<RouteRadarSummary[]> {
  return getJson<RouteRadarSummary[]>('/api/routes')
}

export function fetchRouteDetail(routeId: number): Promise<RouteRadarDetail> {
  return getJson<RouteRadarDetail>(`/api/routes/${routeId}`)
}

import { getJson } from '@/shared/api/http'
import type {
  RadarInsights,
  RouteRadarDetail,
  RouteRadarSummary,
} from '../model/types'

export function fetchRoutes(): Promise<RouteRadarSummary[]> {
  return getJson<RouteRadarSummary[]>('/api/routes')
}

export function fetchRouteDetail(routeId: number): Promise<RouteRadarDetail> {
  return getJson<RouteRadarDetail>(`/api/routes/${routeId}`)
}

export function fetchInsights(): Promise<RadarInsights> {
  return getJson<RadarInsights>('/api/insights')
}

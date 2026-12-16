import type { RouteRadarSummary } from '@/entities/route/model/types'

function normalize(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
}

export function filterRoutesByQuery(
  routes: RouteRadarSummary[],
  query: string,
): RouteRadarSummary[] {
  const tokens = normalize(query).split(/\s+/).filter(Boolean)
  if (tokens.length === 0) {
    return routes
  }
  return routes.filter((route) => {
    const haystack = normalize(
      [
        route.origin.iata,
        route.origin.city,
        route.destination.iata,
        route.destination.city,
      ].join(' '),
    )
    return tokens.every((token) => haystack.includes(token))
  })
}

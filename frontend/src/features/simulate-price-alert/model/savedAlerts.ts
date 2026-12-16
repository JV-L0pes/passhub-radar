import { useCallback, useState } from 'react'

export const ALERTS_STORAGE_KEY = 'passhub-radar-alerts'

export interface SavedAlert {
  routeId: number
  targetCents: number
}

function isValidAlert(value: unknown): value is SavedAlert {
  if (typeof value !== 'object' || value == null) {
    return false
  }
  const candidate = value as Record<string, unknown>
  return (
    typeof candidate.routeId === 'number' &&
    Number.isInteger(candidate.routeId) &&
    candidate.routeId > 0 &&
    typeof candidate.targetCents === 'number' &&
    Number.isInteger(candidate.targetCents) &&
    candidate.targetCents > 0
  )
}

export function readSavedAlerts(): SavedAlert[] {
  try {
    const raw = window.localStorage.getItem(ALERTS_STORAGE_KEY)
    if (!raw) {
      return []
    }
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) {
      return []
    }
    const byRoute = new Map<number, SavedAlert>()
    for (const item of parsed) {
      if (isValidAlert(item)) {
        byRoute.set(item.routeId, {
          routeId: item.routeId,
          targetCents: item.targetCents,
        })
      }
    }
    return [...byRoute.values()]
  } catch {
    return []
  }
}

function writeSavedAlerts(alerts: SavedAlert[]) {
  try {
    window.localStorage.setItem(ALERTS_STORAGE_KEY, JSON.stringify(alerts))
  } catch {
    // storage can be unavailable in private contexts; the simulation still works for the session
  }
}

export function readSavedAlert(routeId: number): SavedAlert | null {
  return readSavedAlerts().find((alert) => alert.routeId === routeId) ?? null
}

export function saveAlert(alert: SavedAlert) {
  const next = readSavedAlerts().filter((item) => item.routeId !== alert.routeId)
  next.push({ routeId: alert.routeId, targetCents: alert.targetCents })
  writeSavedAlerts(next)
}

export function removeSavedAlert(routeId: number) {
  writeSavedAlerts(readSavedAlerts().filter((alert) => alert.routeId !== routeId))
}

export function useSavedAlerts() {
  const [alerts, setAlerts] = useState<SavedAlert[]>(readSavedAlerts)

  const remove = useCallback((routeId: number) => {
    removeSavedAlert(routeId)
    setAlerts((current) => current.filter((alert) => alert.routeId !== routeId))
  }, [])

  return { alerts, removeAlert: remove }
}

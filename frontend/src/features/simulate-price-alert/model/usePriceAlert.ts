import { useState } from 'react'
import type { RouteRadarDetail } from '@/entities/route/model/types'
import {
  formatPriceInput,
  parsePriceInput,
  simulatePriceAlert,
} from './alertSimulation'
import { readSavedAlert, removeSavedAlert, saveAlert, type SavedAlert } from './savedAlerts'

export function defaultAlertTarget(
  detail: Pick<RouteRadarDetail, 'statistics' | 'history' | 'current'>,
): number {
  if (detail.statistics) {
    return detail.statistics.lowerBandCents
  }
  if (detail.history.length > 0) {
    return Math.min(...detail.history.map((day) => day.priceCents))
  }
  return detail.current.priceCents
}

export function usePriceAlert(detail: RouteRadarDetail) {
  const [savedAlert, setSavedAlert] = useState<SavedAlert | null>(() =>
    readSavedAlert(detail.routeId),
  )
  const [targetInput, setTargetInput] = useState(() => {
    const initial = readSavedAlert(detail.routeId)?.targetCents ?? defaultAlertTarget(detail)
    return formatPriceInput(initial)
  })

  const targetCents = parsePriceInput(targetInput)
  const simulation =
    targetCents != null
      ? simulatePriceAlert(detail.history, detail.current.priceCents, targetCents)
      : null

  function applyPreset(cents: number) {
    setTargetInput(formatPriceInput(cents))
  }

  function save() {
    if (targetCents == null) {
      return
    }
    const next: SavedAlert = { routeId: detail.routeId, targetCents }
    saveAlert(next)
    setSavedAlert(next)
  }

  function remove() {
    removeSavedAlert(detail.routeId)
    setSavedAlert(null)
  }

  return {
    targetInput,
    setTargetInput,
    targetCents,
    simulation,
    savedAlert,
    applyPreset,
    save,
    remove,
  }
}

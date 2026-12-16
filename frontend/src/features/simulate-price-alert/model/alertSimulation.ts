import type { DailyPrice } from '@/entities/route/model/types'

export type AlertEvidence = 'triggered' | 'seen' | 'never'

export interface AlertSimulation {
  targetCents: number
  currentPriceCents: number
  evaluatedDays: number
  daysAtOrBelow: number
  sharePercent: number
  lastReachedDate: string | null
  lowestPreviousCents: number | null
  wouldTriggerNow: boolean
  gapToTargetCents: number
  gapPercent: number
  evidence: AlertEvidence
}

export function simulatePriceAlert(
  history: DailyPrice[],
  currentPriceCents: number,
  targetCents: number,
): AlertSimulation {
  const previousDays = history.length > 0 ? history.slice(0, -1) : []
  let daysAtOrBelow = 0
  let lastReachedDate: string | null = null
  let lowestPreviousCents: number | null = null

  for (const day of previousDays) {
    if (day.priceCents <= targetCents) {
      daysAtOrBelow += 1
      lastReachedDate = day.date
    }
    if (lowestPreviousCents == null || day.priceCents < lowestPreviousCents) {
      lowestPreviousCents = day.priceCents
    }
  }

  const evaluatedDays = previousDays.length
  const sharePercent =
    evaluatedDays > 0 ? Math.round((daysAtOrBelow / evaluatedDays) * 100) : 0
  const wouldTriggerNow = history.length > 0 && currentPriceCents <= targetCents
  const evidence: AlertEvidence = wouldTriggerNow
    ? 'triggered'
    : daysAtOrBelow > 0
      ? 'seen'
      : 'never'
  const gapToTargetCents = currentPriceCents - targetCents
  const gapPercent =
    currentPriceCents > 0 ? Math.round((gapToTargetCents / currentPriceCents) * 1000) / 10 : 0

  return {
    targetCents,
    currentPriceCents,
    evaluatedDays,
    daysAtOrBelow,
    sharePercent,
    lastReachedDate,
    lowestPreviousCents,
    wouldTriggerNow,
    gapToTargetCents,
    gapPercent,
    evidence,
  }
}

export function formatPriceInput(cents: number): string {
  return (cents / 100).toFixed(2).replace('.', ',')
}

export function parsePriceInput(input: string): number | null {
  const cleaned = input
    .trim()
    .replace(/^R\$\s*/i, '')
    .replace(/\s+/g, '')
  if (!cleaned) {
    return null
  }

  const normalized = cleaned.includes(',')
    ? cleaned.replace(/\./g, '').replace(',', '.')
    : cleaned
  if (!/^\d+(\.\d{1,2})?$/.test(normalized)) {
    return null
  }

  const value = Number(normalized)
  if (!Number.isFinite(value) || value <= 0) {
    return null
  }

  const cents = Math.round(value * 100)
  return cents > 0 ? cents : null
}

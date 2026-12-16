import { describe, expect, it } from 'vitest'
import type { DailyPrice } from '@/entities/route/model/types'
import {
  formatPriceInput,
  parsePriceInput,
  simulatePriceAlert,
} from './alertSimulation'

const history: DailyPrice[] = [
  { date: '2026-12-09', priceCents: 30000 },
  { date: '2026-12-10', priceCents: 26000 },
  { date: '2026-12-11', priceCents: 25000 },
  { date: '2026-12-12', priceCents: 28000 },
  { date: '2026-12-13', priceCents: 26353 },
]

describe('simulatePriceAlert', () => {
  it('reports a simulated alert that would fire today', () => {
    const result = simulatePriceAlert(history, 26353, 27000)

    expect(result.evidence).toBe('triggered')
    expect(result.wouldTriggerNow).toBe(true)
    expect(result.evaluatedDays).toBe(4)
    expect(result.daysAtOrBelow).toBe(2)
    expect(result.sharePercent).toBe(50)
    expect(result.lastReachedDate).toBe('2026-12-11')
    expect(result.lowestPreviousCents).toBe(25000)
    expect(result.gapToTargetCents).toBe(-647)
  })

  it('measures how often a lower target appeared in previous days', () => {
    const result = simulatePriceAlert(history, 26353, 26000)

    expect(result.evidence).toBe('seen')
    expect(result.wouldTriggerNow).toBe(false)
    expect(result.daysAtOrBelow).toBe(2)
    expect(result.lastReachedDate).toBe('2026-12-11')
    expect(result.gapToTargetCents).toBe(353)
    expect(result.gapPercent).toBe(1.3)
  })

  it('flags a target that never happened in the previous period', () => {
    const result = simulatePriceAlert(history, 26353, 20000)

    expect(result.evidence).toBe('never')
    expect(result.daysAtOrBelow).toBe(0)
    expect(result.sharePercent).toBe(0)
    expect(result.lastReachedDate).toBeNull()
    expect(result.lowestPreviousCents).toBe(25000)
    expect(result.gapToTargetCents).toBe(6353)
    expect(result.gapPercent).toBe(24.1)
  })

  it('does not count the current day as previous history', () => {
    const result = simulatePriceAlert(
      [{ date: '2026-12-13', priceCents: 26353 }],
      26353,
      27000,
    )

    expect(result.evidence).toBe('triggered')
    expect(result.evaluatedDays).toBe(0)
    expect(result.daysAtOrBelow).toBe(0)
    expect(result.lowestPreviousCents).toBeNull()
  })
})

describe('price input helpers', () => {
  it('formats cents for the target input', () => {
    expect(formatPriceInput(27776)).toBe('277,76')
    expect(formatPriceInput(72410)).toBe('724,10')
    expect(formatPriceInput(112990)).toBe('1129,90')
  })

  it('accepts comma or dot decimals and rejects invalid values', () => {
    expect(parsePriceInput('277,76')).toBe(27776)
    expect(parsePriceInput('277.76')).toBe(27776)
    expect(parsePriceInput('R$ 1.234,50')).toBe(123450)
    expect(parsePriceInput('150')).toBe(15000)
    expect(parsePriceInput('')).toBeNull()
    expect(parsePriceInput('0')).toBeNull()
    expect(parsePriceInput('-10')).toBeNull()
    expect(parsePriceInput('abc')).toBeNull()
    expect(parsePriceInput('12,345')).toBeNull()
  })
})

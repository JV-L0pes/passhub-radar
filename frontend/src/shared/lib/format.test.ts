import { describe, expect, it } from 'vitest'
import {
  formatBRL,
  formatBRLCompact,
  formatDate,
  formatDateShort,
  formatDayMonth,
  formatPercent,
} from './format'

describe('formatBRL', () => {
  it('formats cents as Brazilian reais', () => {
    expect(formatBRL(32990)).toBe('R$ 329,90')
    expect(formatBRL(42000)).toBe('R$ 420,00')
    expect(formatBRL(112990)).toBe('R$ 1.129,90')
  })
})

describe('formatBRLCompact', () => {
  it('drops cents for axis labels', () => {
    expect(formatBRLCompact(32990)).toBe('R$ 330')
    expect(formatBRLCompact(42000)).toBe('R$ 420')
  })
})

describe('formatPercent', () => {
  it('uses comma as decimal separator with one decimal place at most', () => {
    expect(formatPercent(21.5)).toBe('21,5%')
    expect(formatPercent(30)).toBe('30%')
    expect(formatPercent(0)).toBe('0%')
    expect(formatPercent(-4.2)).toBe('-4,2%')
    expect(formatPercent(0.5)).toBe('0,5%')
  })
})

describe('date formatting', () => {
  it('formats a calendar date without timezone drift', () => {
    expect(formatDate('2027-01-18')).toBe('18 de janeiro de 2027')
    expect(formatDateShort('2027-01-18')).toBe('18 de jan.')
    expect(formatDayMonth('2026-09-15')).toBe('15/09')
    expect(formatDayMonth('2026-12-13')).toBe('13/12')
  })

  it('returns a placeholder for invalid dates', () => {
    expect(formatDate('not-a-date')).toBe('—')
    expect(formatDateShort('not-a-date')).toBe('—')
    expect(formatDayMonth('15/12/2026')).toBe('—')
  })
})

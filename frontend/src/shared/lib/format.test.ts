import { describe, expect, it } from 'vitest'
import {
  formatBRL,
  formatBRLCompact,
  formatChartDate,
  formatDate,
  formatDateShort,
  formatDateTime,
  formatDaysUntil,
  formatPercent,
  formatWeekday,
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

describe('formatWeekday', () => {
  it('translates weekday names to Portuguese', () => {
    expect(formatWeekday('MONDAY')).toBe('segunda-feira')
    expect(formatWeekday('FRIDAY')).toBe('sexta-feira')
    expect(formatWeekday('SUNDAY')).toBe('domingo')
  })
})

describe('date formatting', () => {
  it('formats a departure date without timezone drift', () => {
    expect(formatDate('2027-01-18')).toBe('18 de janeiro de 2027')
    expect(formatDateShort('2027-01-18')).toBe('18 de jan.')
  })

  it('formats instants in Brazilian time', () => {
    expect(formatDateTime('2026-12-15T12:00:00Z')).toBe('15/12/2026, 09:00')
    expect(formatChartDate('2026-12-15T12:00:00Z')).toBe('15/12')
    expect(formatChartDate('2026-10-02T12:00:00Z')).toBe('02/10')
  })

  it('returns a placeholder for invalid dates', () => {
    expect(formatDateTime('not-a-date')).toBe('—')
    expect(formatChartDate('not-a-date')).toBe('—')
  })
})

describe('formatDaysUntil', () => {
  it('formats the countdown to departure', () => {
    expect(formatDaysUntil(34)).toBe('34 dias')
    expect(formatDaysUntil(1)).toBe('1 dia')
    expect(formatDaysUntil(0)).toBe('hoje')
  })
})

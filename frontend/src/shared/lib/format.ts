const BRL = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

const BRL_COMPACT = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
})

const PERCENT = new Intl.NumberFormat('pt-BR', {
  minimumFractionDigits: 0,
  maximumFractionDigits: 1,
})

function normalizeSpaces(value: string): string {
  return value.replace(/\u00a0/g, ' ')
}

export function parseCalendarDate(isoDate: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate)
  if (!match) {
    return null
  }
  return new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3]), 12))
}

export function formatBRL(cents: number): string {
  return normalizeSpaces(BRL.format(cents / 100))
}

export function formatBRLCompact(cents: number): string {
  return normalizeSpaces(BRL_COMPACT.format(cents / 100))
}

export function formatPercent(value: number): string {
  const rounded = Math.abs(value) < 0.05 ? 0 : value
  return `${PERCENT.format(rounded)}%`
}

export function formatDate(isoDate: string): string {
  const date = parseCalendarDate(isoDate)
  if (!date) {
    return '—'
  }
  return new Intl.DateTimeFormat('pt-BR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date)
}

export function formatDateShort(isoDate: string): string {
  const date = parseCalendarDate(isoDate)
  if (!date) {
    return '—'
  }
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: 'short',
    timeZone: 'UTC',
  }).format(date)
}

export function formatDayMonth(isoDate: string): string {
  const date = parseCalendarDate(isoDate)
  if (!date) {
    return '—'
  }
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    timeZone: 'UTC',
  }).format(date)
}

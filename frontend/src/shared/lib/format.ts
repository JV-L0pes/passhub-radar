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

const WEEKDAYS: Record<string, string> = {
  MONDAY: 'segunda-feira',
  TUESDAY: 'terça-feira',
  WEDNESDAY: 'quarta-feira',
  THURSDAY: 'quinta-feira',
  FRIDAY: 'sexta-feira',
  SATURDAY: 'sábado',
  SUNDAY: 'domingo',
}

const DISPLAY_TIME_ZONE = 'America/Sao_Paulo'

function normalizeSpaces(value: string): string {
  return value.replace(/\u00a0/g, ' ')
}

function parseCalendarDate(isoDate: string): Date | null {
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

export function formatWeekday(weekday: string): string {
  return WEEKDAYS[weekday] ?? weekday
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

export function formatDateTime(instant: string): string {
  const date = new Date(instant)
  if (Number.isNaN(date.getTime())) {
    return '—'
  }
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: DISPLAY_TIME_ZONE,
  }).format(date)
}

export function formatChartDate(instant: string): string {
  const date = new Date(instant)
  if (Number.isNaN(date.getTime())) {
    return '—'
  }
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    timeZone: DISPLAY_TIME_ZONE,
  }).format(date)
}

export function formatDaysUntil(days: number): string {
  if (days === 0) {
    return 'hoje'
  }
  const absolute = Math.abs(days)
  const unit = absolute === 1 ? 'dia' : 'dias'
  return days < 0 ? `${absolute} ${unit} atrás` : `${absolute} ${unit}`
}

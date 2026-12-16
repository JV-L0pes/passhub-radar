import { formatBRL, formatPercent } from '@/shared/lib/format'
import type {
  Classification,
  RouteRadarDetail,
  RouteRadarSummary,
  Trend,
} from '../model/types'

const LABELS: Record<Classification, string> = {
  GOOD_PRICE: 'Bom preço',
  NORMAL: 'Preço normal',
  ABOVE_NORMAL: 'Acima do normal',
  INSUFFICIENT_DATA: 'Histórico insuficiente',
}

const HEADLINES: Record<Classification, string> = {
  GOOD_PRICE: 'O preço está abaixo do normal',
  NORMAL: 'O preço está dentro do normal',
  ABOVE_NORMAL: 'O preço está acima do normal',
  INSUFFICIENT_DATA: 'Ainda não dá para dizer se está caro ou barato',
}

export type StatusTone = 'good' | 'normal' | 'above' | 'unknown'

const TONES: Record<Classification, StatusTone> = {
  GOOD_PRICE: 'good',
  NORMAL: 'normal',
  ABOVE_NORMAL: 'above',
  INSUFFICIENT_DATA: 'unknown',
}

export function classificationLabel(classification: Classification): string {
  return LABELS[classification]
}

export function classificationTone(classification: Classification): StatusTone {
  return TONES[classification]
}

export function classificationHeadline(classification: Classification): string {
  return HEADLINES[classification]
}

export function describeSummary(route: RouteRadarSummary): string {
  if (
    route.classification === 'INSUFFICIENT_DATA' ||
    route.typicalPriceCents == null ||
    route.variationFromTypicalPercent == null
  ) {
    return `Ainda não há histórico suficiente: ${route.sampleSize} de ${route.minSamples} dias de cotações anteriores.`
  }
  const typical = formatBRL(route.typicalPriceCents)
  const variation = route.variationFromTypicalPercent
  if (Math.abs(variation) < 0.05) {
    return `No preço típico de ${typical}.`
  }
  const absolute = formatPercent(Math.abs(variation))
  return variation > 0
    ? `${absolute} acima do preço típico de ${typical}.`
    : `${absolute} abaixo do preço típico de ${typical}.`
}

export function describeDetail(detail: RouteRadarDetail): string {
  const stats = detail.statistics
  if (detail.classification === 'INSUFFICIENT_DATA' || stats == null) {
    const previous = Math.max(detail.history.length - 1, 0)
    return `São ${previous} dias de histórico e o radar precisa de pelo menos ${detail.minSamples} para comparar com segurança.`
  }

  const range = `${formatBRL(stats.lowerBandCents)} a ${formatBRL(stats.upperBandCents)}`
  const typical = formatBRL(stats.typicalPriceCents)
  const variation = stats.variationFromTypicalPercent
  const absolute = formatPercent(Math.abs(variation))

  if (detail.classification === 'GOOD_PRICE') {
    return `O preço atual está abaixo da faixa típica de ${range}. São ${absolute} abaixo do preço típico de ${typical}.`
  }
  if (detail.classification === 'ABOVE_NORMAL') {
    return `O preço atual está acima da faixa típica de ${range}. São ${absolute} acima do preço típico de ${typical}.`
  }

  const comparison =
    Math.abs(variation) < 0.05
      ? `igual ao preço típico de ${typical}`
      : variation > 0
        ? `${absolute} acima do preço típico de ${typical}`
        : `${absolute} abaixo do preço típico de ${typical}`
  return `O preço atual está dentro da faixa típica de ${range} e ${comparison}.`
}

export function trendLabel(trend: Trend, percent: number | null): string {
  if (trend === 'UNKNOWN' || percent == null) {
    return 'Ainda sem 7 dias de histórico'
  }
  const absolute = formatPercent(Math.abs(percent))
  if (trend === 'UP') {
    return `Subiu ${absolute} em 7 dias`
  }
  if (trend === 'DOWN') {
    return `Caiu ${absolute} em 7 dias`
  }
  return `Estável: ${absolute} em 7 dias`
}

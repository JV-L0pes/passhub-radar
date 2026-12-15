import {
  CalendarBlank,
  ChartLineUp,
  Clock,
  Minus,
  TrendDown,
  TrendUp,
} from '@phosphor-icons/react'
import { trendLabel } from '@/entities/trip/lib/classification'
import type { TripDetail } from '@/entities/trip/model/types'
import { formatDaysUntil, formatWeekday } from '@/shared/lib/format'

interface TripContextPanelProps {
  detail: TripDetail
}

interface ContextItem {
  icon: typeof Clock
  label: string
  value: string
  hint: string
}

export function TripContextPanel({ detail }: TripContextPanelProps) {
  const stats = detail.statistics
  const days = detail.daysUntilDeparture

  const items: ContextItem[] = [
    {
      icon: Clock,
      label: 'Antecedência',
      value: formatDaysUntil(days),
      hint: days >= 0 ? 'até a data de ida' : 'a data de ida já passou',
    },
    {
      icon: CalendarBlank,
      label: 'Dia da semana',
      value: formatWeekday(detail.departureWeekday),
      hint: 'da data de ida',
    },
  ]

  if (stats) {
    const TrendIcon =
      stats.trend === 'UP' ? TrendUp : stats.trend === 'DOWN' ? TrendDown : Minus
    items.push(
      {
        icon: TrendIcon,
        label: 'Tendência (7 dias)',
        value: trendLabel(stats.trend, stats.trend7DaysPercent),
        hint: 'comparação com a cotação de 7 dias atrás',
      },
      {
        icon: ChartLineUp,
        label: 'Posição no histórico',
        value: `Mais barato que ${100 - stats.positionPercentile}% das cotações`,
        hint: `entre as ${stats.sampleSize} cotações da janela`,
      },
    )
  }

  return (
    <section
      aria-label="Contexto da viagem"
      className="flex h-full flex-col rounded-2xl border border-border/80 bg-card p-5 sm:p-6"
    >
      <h2 className="text-base font-semibold text-foreground">Para ajudar na decisão</h2>
      <ul className="mt-2 divide-y divide-border/70">
        {items.map((item) => {
          const Icon = item.icon
          return (
            <li key={item.label} className="flex items-start gap-3 py-4 last:pb-0">
              <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-accent text-brand">
                <Icon size={16} weight="bold" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="text-xs font-medium text-muted-foreground">{item.label}</p>
                <p className="mt-0.5 text-sm font-semibold text-foreground">{item.value}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">{item.hint}</p>
              </div>
            </li>
          )
        })}
      </ul>
      {!stats && (
        <p className="mt-auto pt-5 text-xs leading-relaxed text-muted-foreground">
          Tendência e posição no histórico aparecem quando houver cotações suficientes.
        </p>
      )}
    </section>
  )
}

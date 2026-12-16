import {
  CalendarBlank,
  ChartLineUp,
  Clock,
  Minus,
  TrendDown,
  TrendUp,
} from '@phosphor-icons/react'
import { cn } from 'cn'
import { trendLabel } from '@/entities/trip/lib/classification'
import type { TripDetail } from '@/entities/trip/model/types'
import { formatDaysUntil, formatWeekday } from '@/shared/lib/format'
import { Card, CardContent } from '@/shared/ui/card'

interface TripContextPanelProps {
  detail: TripDetail
  className?: string
}

interface ContextItem {
  icon: typeof Clock
  label: string
  value: string
  hint: string
  iconClass?: string
}

export function TripContextPanel({ detail, className }: TripContextPanelProps) {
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
    const trendIconClass =
      stats.trend === 'DOWN'
        ? 'text-good-ink'
        : stats.trend === 'UP'
          ? 'text-above-ink'
          : 'text-muted-foreground'
    items.push(
      {
        icon: TrendIcon,
        label: 'Tendência (7 dias)',
        value: trendLabel(stats.trend, stats.trend7DaysPercent),
        hint: 'comparação com a cotação de 7 dias atrás',
        iconClass: trendIconClass,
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
    <section aria-label="Contexto da viagem" className={className}>
      <Card className="h-full [--card-spacing:--spacing(5)]">
        <CardContent className="flex h-full flex-col">
          <div>
            <h2 className="text-sm font-semibold text-foreground">Para ajudar na decisão</h2>
            <p className="mt-1 text-xs text-muted-foreground">
              Sinais que ajudam a interpretar o preço de hoje.
            </p>
          </div>

          <ul className="mt-3 divide-y divide-border/60">
            {items.map((item) => {
              const Icon = item.icon
              return (
                <li key={item.label} className="flex items-start gap-3 py-3.5 last:pb-0">
                  <span
                    className={cn(
                      'mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg border border-border bg-muted/50',
                      item.iconClass ?? 'text-muted-foreground',
                    )}
                  >
                    <Icon size={15} weight="bold" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-muted-foreground">{item.label}</p>
                    <p className="mt-0.5 text-sm font-medium text-foreground">{item.value}</p>
                    <p className="mt-0.5 text-[11px] leading-relaxed text-muted-foreground">
                      {item.hint}
                    </p>
                  </div>
                </li>
              )
            })}
          </ul>

          {!stats && (
            <p className="mt-auto border-t border-border/60 pt-4 text-[11px] leading-relaxed text-muted-foreground">
              Tendência e posição no histórico aparecem quando houver cotações suficientes.
            </p>
          )}
        </CardContent>
      </Card>
    </section>
  )
}

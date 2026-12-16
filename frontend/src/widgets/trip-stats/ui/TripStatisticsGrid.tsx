import {
  ArrowsDownUp,
  CalendarBlank,
  ChartLineUp,
  Coins,
} from '@phosphor-icons/react'
import type { TripDetail } from '@/entities/trip/model/types'
import { formatBRL, formatChartDate } from '@/shared/lib/format'
import { Card, CardContent } from '@/shared/ui/card'
import { Progress } from '@/shared/ui/progress'

interface TripStatisticsGridProps {
  detail: TripDetail
}

export function TripStatisticsGrid({ detail }: TripStatisticsGridProps) {
  const stats = detail.statistics

  if (!stats) {
    const previous = Math.max(detail.history.length - 1, 0)
    const progress = Math.min(100, Math.round((previous / detail.minSamples) * 100))

    return (
      <section aria-label="Histórico em formação">
        <Card className="[--card-spacing:--spacing(5)]">
          <CardContent>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="text-sm font-semibold text-foreground">
                  Ainda coletando histórico
                </h2>
                <p className="mt-1 max-w-2xl text-xs leading-relaxed text-muted-foreground">
                  O radar precisa de pelo menos {detail.minSamples} cotações anteriores desta
                  viagem para dizer se o preço está caro ou barato. A cada nova coleta, a leitura
                  fica mais confiável.
                </p>
              </div>
              <p className="font-mono text-xs font-medium text-foreground">
                {previous} de {detail.minSamples} cotações anteriores
              </p>
            </div>
            <Progress
              value={progress}
              aria-label="Cotações coletadas"
              className="mt-4 h-2 bg-muted [&_[data-slot=progress-indicator]]:bg-signal"
            />
          </CardContent>
        </Card>
      </section>
    )
  }

  const items = [
    {
      icon: Coins,
      label: 'Preço típico',
      value: formatBRL(stats.typicalPriceCents),
      hint: `mediana dos últimos ${detail.windowDays} dias`,
    },
    {
      icon: ArrowsDownUp,
      label: 'Faixa típica',
      value: `${formatBRL(stats.lowerBandCents)} a ${formatBRL(stats.upperBandCents)}`,
      hint: 'onde o preço costuma ficar',
    },
    {
      icon: ChartLineUp,
      label: 'Mínimo e máximo',
      value: `${formatBRL(stats.minPriceCents)} a ${formatBRL(stats.maxPriceCents)}`,
      hint: 'extremos do período analisado',
    },
    {
      icon: CalendarBlank,
      label: 'Cotações usadas',
      value: String(stats.sampleSize),
      hint: `de ${formatChartDate(stats.periodStart)} a ${formatChartDate(stats.periodEnd)}`,
    },
  ]

  return (
    <section aria-label="Números do radar" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {items.map((item) => {
        const Icon = item.icon
        return (
          <Card key={item.label} className="[--card-spacing:--spacing(5)]">
            <CardContent className="flex flex-col">
              <div className="flex items-start justify-between gap-3">
                <p className="text-sm font-medium text-muted-foreground">{item.label}</p>
                <span className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-border bg-muted/50 text-muted-foreground">
                  <Icon size={16} weight="bold" aria-hidden="true" />
                </span>
              </div>
              <p className="mt-3 text-lg font-semibold tracking-tight text-foreground tabular-nums">
                {item.value}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">{item.hint}</p>
            </CardContent>
          </Card>
        )
      })}
    </section>
  )
}

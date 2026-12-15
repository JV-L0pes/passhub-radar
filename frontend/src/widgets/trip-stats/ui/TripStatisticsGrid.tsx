import {
  formatBRL,
  formatChartDate,
} from '@/shared/lib/format'
import type { TripDetail } from '@/entities/trip/model/types'

interface TripStatisticsGridProps {
  detail: TripDetail
}

export function TripStatisticsGrid({ detail }: TripStatisticsGridProps) {
  const stats = detail.statistics

  if (!stats) {
    const previous = Math.max(detail.history.length - 1, 0)
    const progress = Math.min(100, Math.round((previous / detail.minSamples) * 100))

    return (
      <section
        aria-label="Histórico em formação"
        className="rounded-2xl border border-border/80 bg-card p-5 sm:p-6"
      >
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-foreground">Ainda coletando histórico</h2>
            <p className="mt-1 max-w-2xl text-sm leading-relaxed text-muted-foreground">
              O radar precisa de pelo menos {detail.minSamples} cotações anteriores desta viagem
              para dizer se o preço está caro ou barato. A cada nova coleta, a leitura fica mais
              confiável.
            </p>
          </div>
          <p className="font-mono text-sm font-medium text-brand">
            {previous} de {detail.minSamples} cotações anteriores
          </p>
        </div>
        <div
          className="mt-4 h-2 w-full overflow-hidden rounded-full bg-muted"
          role="progressbar"
          aria-label="Cotações coletadas"
          aria-valuemin={0}
          aria-valuemax={detail.minSamples}
          aria-valuenow={Math.min(previous, detail.minSamples)}
        >
          <div className="h-full rounded-full bg-brand" style={{ width: `${progress}%` }} />
        </div>
      </section>
    )
  }

  const items = [
    {
      label: 'Preço típico',
      value: formatBRL(stats.typicalPriceCents),
      hint: `mediana dos últimos ${detail.windowDays} dias`,
    },
    {
      label: 'Faixa típica',
      value: `${formatBRL(stats.lowerBandCents)} a ${formatBRL(stats.upperBandCents)}`,
      hint: 'onde o preço costuma ficar',
    },
    {
      label: 'Mínimo e máximo',
      value: `${formatBRL(stats.minPriceCents)} a ${formatBRL(stats.maxPriceCents)}`,
      hint: 'extremos do período analisado',
    },
    {
      label: 'Cotações usadas',
      value: String(stats.sampleSize),
      hint: `de ${formatChartDate(stats.periodStart)} a ${formatChartDate(stats.periodEnd)}`,
    },
  ]

  return (
    <section aria-label="Números do radar" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {items.map((item) => (
        <div key={item.label} className="rounded-2xl border border-border/80 bg-card p-5">
          <p className="text-xs font-medium text-muted-foreground">{item.label}</p>
          <p className="mt-2 text-xl font-semibold tracking-tight text-foreground tabular-nums">
            {item.value}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">{item.hint}</p>
        </div>
      ))}
    </section>
  )
}

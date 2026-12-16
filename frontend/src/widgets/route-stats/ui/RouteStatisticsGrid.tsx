import type { RouteRadarDetail } from '@/entities/route/model/types'
import { formatBRL, formatDayMonth } from '@/shared/lib/format'

interface RouteStatisticsGridProps {
  detail: RouteRadarDetail
}

export function RouteStatisticsGrid({ detail }: RouteStatisticsGridProps) {
  const stats = detail.statistics

  if (!stats) {
    const previous = Math.max(detail.history.length - 1, 0)
    const progress = Math.min(100, Math.round((previous / detail.minSamples) * 100))

    return (
      <section aria-label="Histórico em formação" className="border-b border-rule py-8">
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
          <div>
            <h2 className="display text-[clamp(1.3rem,2vw,1.7rem)] text-ink">
              Ainda coletando histórico
            </h2>
            <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-ash">
              O radar precisa de pelo menos {detail.minSamples} dias de histórico desta rota para
              dizer se o preço está caro ou barato. A cada nova coleta, a leitura fica mais
              confiável.
            </p>
          </div>
          <p className="label text-ink">
            {previous} de {detail.minSamples} dias de histórico
          </p>
        </div>
        <div
          className="mt-6 h-1.5 w-full bg-rule"
          role="progressbar"
          aria-label="Dias de histórico coletados"
          aria-valuemin={0}
          aria-valuemax={detail.minSamples}
          aria-valuenow={Math.min(previous, detail.minSamples)}
        >
          <div className="h-full bg-ink" style={{ width: `${progress}%` }} />
        </div>
      </section>
    )
  }

  const items = [
    {
      label: 'Preço típico',
      value: formatBRL(stats.typicalPriceCents),
      hint: `mediana dos menores preços diários dos últimos ${detail.windowDays} dias`,
    },
    {
      label: 'Faixa típica',
      value: `${formatBRL(stats.lowerBandCents)} a ${formatBRL(stats.upperBandCents)}`,
      hint: 'onde o menor preço costuma ficar',
    },
    {
      label: 'Mínimo e máximo',
      value: `${formatBRL(stats.minPriceCents)} a ${formatBRL(stats.maxPriceCents)}`,
      hint: 'extremos dos menores preços diários',
    },
    {
      label: 'Dias no histórico',
      value: String(stats.sampleSize),
      hint: `de ${formatDayMonth(stats.periodStart)} a ${formatDayMonth(stats.periodEnd)}`,
    },
  ]

  return (
    <section
      aria-label="Números do radar"
      className="grid grid-cols-2 border-b border-rule lg:grid-cols-4"
    >
      {items.map((item) => (
        <div
          key={item.label}
          className="border-b border-rule p-5 [&:nth-child(odd)]:border-r sm:p-6 lg:border-b-0 lg:border-r lg:[&:nth-child(odd)]:border-r lg:last:border-r-0"
        >
          <p className="label text-ash">{item.label}</p>
          <p className="display mt-3.5 text-[clamp(1.05rem,1.7vw,1.45rem)] leading-tight tracking-[-0.035em] text-ink tabular-nums">
            {item.value}
          </p>
          <p className="mt-2 text-xs text-ash">{item.hint}</p>
        </div>
      ))}
    </section>
  )
}

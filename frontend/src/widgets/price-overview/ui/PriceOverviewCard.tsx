import { Link } from 'react-router-dom'
import { cn } from 'cn'
import {
  classificationTone,
  type StatusTone,
} from '@/entities/route/lib/classification'
import type { Classification, RouteRadarSummary } from '@/entities/route/model/types'
import { formatBRL, formatDateShort, formatPercent } from '@/shared/lib/format'

interface PriceOverviewCardProps {
  routes: RouteRadarSummary[]
  className?: string
}

const MARKER_FILL: Record<StatusTone, string> = {
  good: 'var(--gold)',
  normal: 'var(--ink)',
  above: 'var(--brick)',
  unknown: 'var(--ash)',
}

function deltaClass(classification: Classification): string {
  if (classification === 'GOOD_PRICE') return 'text-gold'
  if (classification === 'ABOVE_NORMAL') return 'text-brick'
  return 'text-ash'
}

const CHART_WIDTH = 600
const CHART_HEIGHT = 64

function RouteSparkline({ route }: { route: RouteRadarSummary }) {
  const history = route.history
  const prices = history.map((day) => day.priceCents)
  const bounds = [
    ...prices,
    route.lowerBandCents != null ? route.lowerBandCents : prices[0],
    route.upperBandCents != null ? route.upperBandCents : prices[0],
  ]
  const min = Math.min(...bounds)
  const max = Math.max(...bounds)
  const padding = Math.max((max - min) * 0.08, 1)
  const low = min - padding
  const high = max + padding
  const y = (value: number) => CHART_HEIGHT - ((value - low) / (high - low)) * CHART_HEIGHT
  const x = (index: number) =>
    history.length <= 1 ? 0 : (index / (history.length - 1)) * CHART_WIDTH
  const points = history
    .map((day, index) => `${x(index).toFixed(1)},${y(day.priceCents).toFixed(1)}`)
    .join(' ')
  const last = history[history.length - 1]
  const hasBand = route.lowerBandCents != null && route.upperBandCents != null
  const bandTop = hasBand ? y(route.upperBandCents!) : 0
  const bandBottom = hasBand ? y(route.lowerBandCents!) : 0
  const tone = classificationTone(route.classification)

  return (
    <svg
      viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`}
      preserveAspectRatio="none"
      role="img"
      aria-label={`Menor preço diário de ${route.origin.iata} para ${route.destination.iata} nos últimos ${history.length} dias`}
      className="h-12 w-full overflow-visible sm:h-16"
    >
      {hasBand && (
        <rect
          x="0"
          y={Math.min(bandTop, bandBottom)}
          width={CHART_WIDTH}
          height={Math.max(Math.abs(bandBottom - bandTop), 1)}
          fill="var(--ink)"
          opacity="0.07"
        />
      )}
      <polyline
        points={points}
        fill="none"
        stroke="var(--ink)"
        strokeWidth="1.5"
        vectorEffect="non-scaling-stroke"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      {last && (
        <rect
          x={x(history.length - 1) - 3.5}
          y={y(last.priceCents) - 3.5}
          width="7"
          height="7"
          fill={MARKER_FILL[tone]}
          stroke="var(--paper)"
          strokeWidth="2"
          vectorEffect="non-scaling-stroke"
        />
      )}
    </svg>
  )
}

export function PriceOverviewCard({ routes, className }: PriceOverviewCardProps) {
  const allDates = routes.flatMap((route) => route.history.map((day) => day.date))
  const periodStart = allDates.length > 0 ? allDates.reduce((a, b) => (a < b ? a : b)) : null
  const periodEnd = allDates.length > 0 ? allDates.reduce((a, b) => (a > b ? a : b)) : null

  return (
    <section
      aria-labelledby="price-overview-title"
      className={cn('border-t-2 border-ink pt-5', className)}
    >
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-5">
        <div>
          <p className="label text-ash">01 — Panorama</p>
          <h2
            id="price-overview-title"
            className="display mt-3 text-[clamp(1.9rem,3.4vw,2.8rem)] text-ink"
          >
            Panorama de preços
          </h2>
          <p className="mt-2 max-w-[62ch] text-sm leading-relaxed text-ash">
            Menor preço de cada dia dentro da faixa típica da rota
            {periodStart != null && periodEnd != null
              ? ` · ${formatDateShort(periodStart)} a ${formatDateShort(periodEnd)}`
              : ''}
            .
          </p>
        </div>
        <ul
          className="label flex flex-wrap items-center gap-x-5 gap-y-2 text-ash"
          aria-label="Legenda do panorama"
        >
          <li className="inline-flex items-center gap-2">
            <span className="h-px w-4 bg-ink" aria-hidden="true" />
            Menor preço diário
          </li>
          <li className="inline-flex items-center gap-2">
            <span
              className="h-2 w-4 border border-rule bg-[var(--ink-soft)]"
              aria-hidden="true"
            />
            Faixa típica
          </li>
          <li className="inline-flex items-center gap-2">
            <span className="size-1.5 bg-ink" aria-hidden="true" />
            Preço atual
          </li>
        </ul>
      </div>

      <ul className="mt-8 border-t border-rule">
        {routes.map((route) => {
          const hasBand =
            route.lowerBandCents != null &&
            route.upperBandCents != null &&
            route.typicalPriceCents != null
          return (
            <li key={route.routeId}>
              <Link
                to={`/rotas/${route.routeId}`}
                className="group -mx-3 grid grid-cols-1 gap-x-6 gap-y-3 border-b border-rule px-3 py-5 transition-colors duration-300 hover:bg-hover focus-visible:outline-none sm:grid-cols-[minmax(0,9.5rem)_minmax(0,1fr)_auto] sm:items-center"
              >
                <div className="min-w-0">
                  <p className="flex items-center gap-1.5 font-mono text-[11px] font-medium tracking-[0.08em] text-ink uppercase">
                    <span>{route.origin.iata}</span>
                    <span className="text-ash" aria-hidden="true">
                      →
                    </span>
                    <span>{route.destination.iata}</span>
                  </p>
                  <p className="mt-1.5 flex flex-wrap items-center gap-x-1 text-xs text-ash">
                    <span>{route.origin.city}</span>
                    <span aria-hidden="true">→</span>
                    <span>{route.destination.city}</span>
                  </p>
                  <p className="label mt-1.5 text-[0.55rem] text-ash">
                    coleta de {formatDateShort(route.observedDate)}
                  </p>
                </div>

                {hasBand && route.history.length > 1 ? (
                  <div className="min-w-0">
                    <RouteSparkline route={route} />
                  </div>
                ) : (
                  <div className="flex h-12 items-center gap-3 sm:h-16">
                    <span
                      className="h-px flex-1 border-t border-dashed border-rule"
                      aria-hidden="true"
                    />
                    <span className="label shrink-0 text-ash">Coletando histórico</span>
                  </div>
                )}

                <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 sm:block sm:min-w-[7.5rem] sm:text-right">
                  <p className="text-sm font-semibold tracking-[-0.01em] text-ink tabular-nums">
                    {formatBRL(route.currentPriceCents)}
                  </p>
                  <p
                    className={cn(
                      'label mt-0 text-[0.55rem] tabular-nums sm:mt-1',
                      deltaClass(route.classification),
                    )}
                  >
                    {route.variationFromTypicalPercent != null
                      ? `${formatPercent(route.variationFromTypicalPercent)} vs típico`
                      : 'sem comparação'}
                  </p>
                </div>
              </Link>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

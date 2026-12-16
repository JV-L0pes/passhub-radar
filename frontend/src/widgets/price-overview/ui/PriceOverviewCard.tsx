import { Link } from 'react-router-dom'
import { cn } from 'cn'
import { classificationTone } from '@/entities/route/lib/classification'
import type { Classification, RouteRadarSummary } from '@/entities/route/model/types'
import { TONE_STYLES } from '@/entities/route/ui/toneStyles'
import { formatBRL, formatDateShort, formatPercent } from '@/shared/lib/format'

interface PriceOverviewCardProps {
  routes: RouteRadarSummary[]
  className?: string
}

interface Domain {
  low: number
  high: number
}

function buildDomain(routes: RouteRadarSummary[]): Domain {
  const values: number[] = []
  for (const route of routes) {
    values.push(route.currentPriceCents)
    if (route.typicalPriceCents != null) values.push(route.typicalPriceCents)
    if (route.lowerBandCents != null) values.push(route.lowerBandCents)
    if (route.upperBandCents != null) values.push(route.upperBandCents)
  }
  if (values.length === 0) {
    return { low: 0, high: 1 }
  }
  const min = Math.min(...values)
  const max = Math.max(...values)
  const padding = Math.max((max - min) * 0.08, 1)
  return { low: min - padding, high: max + padding }
}

function position(value: number, domain: Domain): number {
  const ratio = ((value - domain.low) / (domain.high - domain.low)) * 100
  return Math.min(98, Math.max(2, ratio))
}

function deltaClass(classification: Classification): string {
  if (classification === 'GOOD_PRICE') return 'text-gold'
  if (classification === 'ABOVE_NORMAL') return 'text-brick'
  return 'text-ash'
}

export function PriceOverviewCard({ routes, className }: PriceOverviewCardProps) {
  const domain = buildDomain(routes)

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
          <p className="mt-2 max-w-[56ch] text-sm leading-relaxed text-ash">
            Menor preço atual de cada rota dentro da faixa típica dos últimos 90 dias.
          </p>
        </div>
        <ul
          className="label flex flex-wrap items-center gap-x-5 gap-y-2 text-ash"
          aria-label="Legenda do panorama"
        >
          <li className="inline-flex items-center gap-2">
            <span
              className="h-2 w-4 border border-rule bg-[var(--ink-soft)]"
              aria-hidden="true"
            />
            Faixa típica
          </li>
          <li className="inline-flex items-center gap-2">
            <span className="h-3 w-px bg-ash" aria-hidden="true" />
            Preço típico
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
                className="group -mx-3 grid grid-cols-[minmax(0,82px)_minmax(0,1fr)_auto] items-center gap-4 border-b border-rule px-3 py-4 transition-colors duration-300 hover:bg-hover focus-visible:outline-none sm:grid-cols-[minmax(0,120px)_minmax(0,1fr)_auto] sm:gap-6"
              >
                <div className="min-w-0">
                  <p className="flex items-center gap-1.5 font-mono text-[11px] font-medium tracking-[0.08em] text-ink uppercase">
                    <span>{route.origin.iata}</span>
                    <span className="text-ash" aria-hidden="true">
                      →
                    </span>
                    <span>{route.destination.iata}</span>
                  </p>
                  <p className="label mt-1.5 text-[0.55rem] text-ash">
                    {formatDateShort(route.observedDate)}
                  </p>
                </div>

                {hasBand ? (
                  <div className="relative h-7" aria-hidden="true">
                    <span className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-rule" />
                    <span
                      className="absolute top-1/2 h-2 -translate-y-1/2 border border-rule bg-[var(--ink-soft)]"
                      style={{
                        left: `${position(route.lowerBandCents!, domain)}%`,
                        width: `${Math.max(
                          position(route.upperBandCents!, domain) -
                            position(route.lowerBandCents!, domain),
                          1.5,
                        )}%`,
                      }}
                    />
                    <span
                      className="absolute top-1/2 h-3.5 w-px -translate-x-1/2 -translate-y-1/2 bg-ash"
                      style={{ left: `${position(route.typicalPriceCents!, domain)}%` }}
                    />
                    <span
                      className={cn(
                        'absolute top-1/2 size-2.5 -translate-x-1/2 -translate-y-1/2 border-2 border-paper transition-transform duration-300 group-hover:scale-125',
                        TONE_STYLES[classificationTone(route.classification)].dot,
                      )}
                      style={{ left: `${position(route.currentPriceCents, domain)}%` }}
                    />
                  </div>
                ) : (
                  <div className="flex h-7 items-center gap-3">
                    <span
                      className="h-px flex-1 border-t border-dashed border-rule"
                      aria-hidden="true"
                    />
                    <span className="label shrink-0 text-ash">Coletando histórico</span>
                  </div>
                )}

                <div className="text-right">
                  <p className="text-sm font-semibold tracking-[-0.01em] text-ink tabular-nums">
                    {formatBRL(route.currentPriceCents)}
                  </p>
                  <p
                    className={cn(
                      'label mt-1 text-[0.55rem] tabular-nums',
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

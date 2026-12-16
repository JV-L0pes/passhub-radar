import { Link } from 'react-router-dom'
import { cn } from 'cn'
import { classificationTone } from '@/entities/trip/lib/classification'
import type { Classification, TripSummary } from '@/entities/trip/model/types'
import { TONE_STYLES } from '@/entities/trip/ui/toneStyles'
import { formatBRL, formatDateShort, formatPercent } from '@/shared/lib/format'
import { Card, CardContent } from '@/shared/ui/card'

interface PriceOverviewCardProps {
  trips: TripSummary[]
  className?: string
}

interface Domain {
  low: number
  high: number
}

function buildDomain(trips: TripSummary[]): Domain {
  const values: number[] = []
  for (const trip of trips) {
    values.push(trip.currentPriceCents)
    if (trip.typicalPriceCents != null) values.push(trip.typicalPriceCents)
    if (trip.lowerBandCents != null) values.push(trip.lowerBandCents)
    if (trip.upperBandCents != null) values.push(trip.upperBandCents)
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
  if (classification === 'GOOD_PRICE') return 'text-good-ink'
  if (classification === 'ABOVE_NORMAL') return 'text-above-ink'
  return 'text-muted-foreground'
}

export function PriceOverviewCard({ trips, className }: PriceOverviewCardProps) {
  const domain = buildDomain(trips)

  return (
    <section aria-labelledby="price-overview-title" className={className}>
      <Card className="h-full [--card-spacing:--spacing(5)]">
        <CardContent className="flex h-full flex-col">
          <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
            <div>
              <h2 id="price-overview-title" className="text-sm font-semibold text-foreground">
                Panorama de preços
              </h2>
              <p className="mt-1 text-xs text-muted-foreground">
                Preço atual de cada viagem dentro da faixa típica dos últimos 90 dias.
              </p>
            </div>
            <ul
              className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] text-muted-foreground"
              aria-label="Legenda do panorama"
            >
              <li className="inline-flex items-center gap-1.5">
                <span
                  className="h-2 w-4 rounded-sm border border-signal-line bg-signal-soft"
                  aria-hidden="true"
                />
                Faixa típica
              </li>
              <li className="inline-flex items-center gap-1.5">
                <span className="h-3 w-px bg-muted-foreground" aria-hidden="true" />
                Preço típico
              </li>
              <li className="inline-flex items-center gap-1.5">
                <span className="size-2 rounded-full bg-foreground" aria-hidden="true" />
                Preço atual
              </li>
            </ul>
          </div>

          <ul className="mt-3 flex flex-1 flex-col divide-y divide-border/60">
            {trips.map((trip) => {
              const hasBand =
                trip.lowerBandCents != null &&
                trip.upperBandCents != null &&
                trip.typicalPriceCents != null
              return (
                <li key={trip.tripId}>
                  <Link
                    to={`/viagens/${trip.tripId}`}
                    className="group -mx-2 grid grid-cols-[minmax(0,88px)_minmax(0,1fr)_auto] items-center gap-3 rounded-lg px-2 py-3 transition-colors hover:bg-muted/40 focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none sm:grid-cols-[minmax(0,96px)_minmax(0,1fr)_auto]"
                  >
                    <div className="min-w-0">
                      <p className="flex items-center gap-1 font-mono text-xs font-semibold text-foreground">
                        <span>{trip.origin.iata}</span>
                        <span className="text-muted-foreground" aria-hidden="true">
                          →
                        </span>
                        <span>{trip.destination.iata}</span>
                      </p>
                      <p className="mt-0.5 truncate text-[11px] text-muted-foreground">
                        {formatDateShort(trip.departureDate)}
                      </p>
                    </div>

                    {hasBand ? (
                      <div className="relative h-7" aria-hidden="true">
                        <span className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-border" />
                        <span
                          className="absolute top-1/2 h-2.5 -translate-y-1/2 rounded-full border border-signal-line bg-signal-soft"
                          style={{
                            left: `${position(trip.lowerBandCents!, domain)}%`,
                            width: `${Math.max(
                              position(trip.upperBandCents!, domain) -
                                position(trip.lowerBandCents!, domain),
                              1.5,
                            )}%`,
                          }}
                        />
                        <span
                          className="absolute top-1/2 h-3.5 w-px -translate-x-1/2 -translate-y-1/2 bg-muted-foreground/70"
                          style={{ left: `${position(trip.typicalPriceCents!, domain)}%` }}
                        />
                        <span
                          className={cn(
                            'absolute top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ring-card transition-transform group-hover:scale-110',
                            TONE_STYLES[classificationTone(trip.classification)].dot,
                          )}
                          style={{ left: `${position(trip.currentPriceCents, domain)}%` }}
                        />
                      </div>
                    ) : (
                      <div className="flex h-7 items-center gap-2">
                        <span
                          className="h-px flex-1 border-t border-dashed border-border"
                          aria-hidden="true"
                        />
                        <span className="shrink-0 text-[11px] text-muted-foreground">
                          Coletando histórico
                        </span>
                      </div>
                    )}

                    <div className="text-right">
                      <p className="font-mono text-xs font-medium text-foreground tabular-nums">
                        {formatBRL(trip.currentPriceCents)}
                      </p>
                      <p
                        className={cn(
                          'mt-0.5 text-[11px] font-medium tabular-nums',
                          deltaClass(trip.classification),
                        )}
                      >
                        {trip.variationFromTypicalPercent != null
                          ? `${formatPercent(trip.variationFromTypicalPercent)} vs típico`
                          : 'sem comparação'}
                      </p>
                    </div>
                  </Link>
                </li>
              )
            })}
          </ul>
        </CardContent>
      </Card>
    </section>
  )
}

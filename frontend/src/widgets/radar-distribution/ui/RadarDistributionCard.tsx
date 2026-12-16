import { cn } from 'cn'
import { classificationLabel, classificationTone } from '@/entities/trip/lib/classification'
import type { Classification, TripSummary } from '@/entities/trip/model/types'
import { TONE_STYLES } from '@/entities/trip/ui/toneStyles'
import { Card, CardContent } from '@/shared/ui/card'

const ORDER: Classification[] = ['GOOD_PRICE', 'NORMAL', 'ABOVE_NORMAL', 'INSUFFICIENT_DATA']

const RING_COLORS: Record<Classification, string> = {
  GOOD_PRICE: '#34d399',
  NORMAL: '#60a5fa',
  ABOVE_NORMAL: '#f87171',
  INSUFFICIENT_DATA: '#71717a',
}

const RADIUS = 54
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

interface RadarDistributionCardProps {
  trips: TripSummary[]
  className?: string
}

export function RadarDistributionCard({ trips, className }: RadarDistributionCardProps) {
  const total = trips.length
  const counts: Record<Classification, number> = {
    GOOD_PRICE: 0,
    NORMAL: 0,
    ABOVE_NORMAL: 0,
    INSUFFICIENT_DATA: 0,
  }
  for (const trip of trips) {
    counts[trip.classification] += 1
  }

  const visibleSegments = ORDER.map((classification) => ({
    classification,
    length: (total > 0 ? counts[classification] / total : 0) * CIRCUMFERENCE,
  })).filter((segment) => segment.length > 0)
  const segments = visibleSegments.map((segment, index) => ({
    ...segment,
    offset: visibleSegments
      .slice(0, index)
      .reduce((sum, previous) => sum + previous.length, 0),
  }))

  return (
    <section aria-labelledby="radar-distribution-title" className={className}>
      <Card className="h-full [--card-spacing:--spacing(5)]">
        <CardContent className="flex h-full flex-col">
          <div>
            <h2 id="radar-distribution-title" className="text-sm font-semibold text-foreground">
              Resultados do radar
            </h2>
            <p className="mt-1 text-xs text-muted-foreground">
              Como as viagens monitoradas se dividem hoje.
            </p>
          </div>

          <div className="mt-5 flex flex-1 flex-col items-center justify-center gap-5">
            <div className="relative size-36 shrink-0" aria-hidden="true">
              <svg viewBox="0 0 160 160" className="size-full -rotate-90">
                <circle
                  cx="80"
                  cy="80"
                  r={RADIUS}
                  fill="none"
                  stroke="rgba(255,255,255,0.06)"
                  strokeWidth="14"
                />
                {segments.map((segment) => (
                  <circle
                    key={segment.classification}
                    cx="80"
                    cy="80"
                    r={RADIUS}
                    fill="none"
                    stroke={RING_COLORS[segment.classification]}
                    strokeWidth="14"
                    strokeDasharray={`${Math.max(segment.length - 3, 0.5)} ${CIRCUMFERENCE}`}
                    strokeDashoffset={-segment.offset}
                  />
                ))}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-2xl font-semibold tracking-tight text-foreground tabular-nums">
                  {total}
                </span>
                <span className="text-[11px] text-muted-foreground">
                  {total === 1 ? 'viagem' : 'viagens'}
                </span>
              </div>
            </div>

            <ul className="w-full min-w-0 space-y-2.5">
              {ORDER.map((classification) => {
                const percent = total > 0 ? Math.round((counts[classification] / total) * 100) : 0
                return (
                  <li
                    key={classification}
                    className="flex items-center justify-between gap-3 text-xs"
                  >
                    <span className="inline-flex min-w-0 items-center gap-2 text-muted-foreground">
                      <span
                        className={cn(
                          'size-2 shrink-0 rounded-full',
                          TONE_STYLES[classificationTone(classification)].dot,
                        )}
                        aria-hidden="true"
                      />
                      <span className="truncate">{classificationLabel(classification)}</span>
                    </span>
                    <span className="shrink-0 font-mono text-xs text-foreground tabular-nums">
                      {counts[classification]}
                      <span className="ml-1.5 inline-block min-w-7 text-right text-muted-foreground">
                        {percent}%
                      </span>
                    </span>
                  </li>
                )
              })}
            </ul>
          </div>

          <p className="mt-5 border-t border-border/60 pt-4 text-[11px] leading-relaxed text-muted-foreground">
            Bom preço: até o P25 do histórico. Acima do normal: acima do P75.
          </p>
        </CardContent>
      </Card>
    </section>
  )
}

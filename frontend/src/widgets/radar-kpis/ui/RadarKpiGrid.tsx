import type { ReactNode } from 'react'
import { AirplaneTilt, ChartLineUp, TrendDown, TrendUp } from '@phosphor-icons/react'
import { cn } from 'cn'
import { classificationTone } from '@/entities/trip/lib/classification'
import type { Classification, TripSummary } from '@/entities/trip/model/types'
import { TONE_STYLES } from '@/entities/trip/ui/toneStyles'
import { Card, CardContent } from '@/shared/ui/card'

interface RadarKpiGridProps {
  trips: TripSummary[]
}

interface KpiCardProps {
  label: string
  value: string
  hint: string
  icon: typeof AirplaneTilt
  tone?: 'muted' | 'good' | 'above'
  children?: ReactNode
}

function KpiCard({ label, value, hint, icon: Icon, tone = 'muted', children }: KpiCardProps) {
  return (
    <Card className="[--card-spacing:--spacing(5)]">
      <CardContent className="flex flex-col">
        <div className="flex items-start justify-between gap-3">
          <p className="text-sm font-medium text-muted-foreground">{label}</p>
          <span className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-border bg-muted/50 text-muted-foreground">
            <Icon size={16} weight="bold" aria-hidden="true" />
          </span>
        </div>
        <p className="mt-3 text-3xl font-semibold tracking-tight text-foreground tabular-nums">
          {value}
        </p>
        <div className="mt-2 flex items-end justify-between gap-3">
          <p
            className={cn(
              'text-xs leading-relaxed',
              tone === 'good'
                ? 'text-good-ink'
                : tone === 'above'
                  ? 'text-above-ink'
                  : 'text-muted-foreground',
            )}
          >
            {hint}
          </p>
          {children}
        </div>
      </CardContent>
    </Card>
  )
}

function plural(count: number, singular: string, pluralForm: string): string {
  return count === 1 ? singular : pluralForm
}

export function RadarKpiGrid({ trips }: RadarKpiGridProps) {
  const counts: Record<Classification, number> = {
    GOOD_PRICE: 0,
    NORMAL: 0,
    ABOVE_NORMAL: 0,
    INSUFFICIENT_DATA: 0,
  }
  for (const trip of trips) {
    counts[trip.classification] += 1
  }

  const totalQuotes = trips.reduce((sum, trip) => sum + trip.sampleSize + 1, 0)
  const goodCount = counts.GOOD_PRICE
  const aboveCount = counts.ABOVE_NORMAL

  const goodHint =
    goodCount === 0
      ? 'nenhuma viagem no quartil mais barato'
      : `${goodCount} ${plural(goodCount, 'viagem', 'viagens')} no quartil mais barato`
  const aboveHint =
    aboveCount === 0
      ? 'nenhuma viagem no quartil mais caro'
      : `${aboveCount} ${plural(aboveCount, 'viagem', 'viagens')} no quartil mais caro`

  return (
    <section aria-label="Indicadores do radar" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <KpiCard
        label="Viagens monitoradas"
        value={String(trips.length)}
        hint="com histórico próprio"
        icon={AirplaneTilt}
      >
        <div className="flex shrink-0 items-end gap-1" aria-hidden="true">
          {trips.map((trip) => (
            <span
              key={trip.tripId}
              className={cn(
                'h-4 w-1.5 rounded-full',
                TONE_STYLES[classificationTone(trip.classification)].dot,
              )}
            />
          ))}
        </div>
      </KpiCard>
      <KpiCard
        label="Bom preço agora"
        value={String(goodCount)}
        hint={goodHint}
        icon={TrendDown}
        tone={goodCount > 0 ? 'good' : 'muted'}
      />
      <KpiCard
        label="Cotações no histórico"
        value={String(totalQuotes)}
        hint="coletas diárias no histórico recente"
        icon={ChartLineUp}
      />
      <KpiCard
        label="Acima do normal"
        value={String(aboveCount)}
        hint={aboveHint}
        icon={TrendUp}
        tone={aboveCount > 0 ? 'above' : 'muted'}
      />
    </section>
  )
}

import type { ReactNode } from 'react'
import { cn } from 'cn'
import { classificationTone } from '@/entities/trip/lib/classification'
import type { Classification, TripSummary } from '@/entities/trip/model/types'
import { TONE_STYLES } from '@/entities/trip/ui/toneStyles'

interface RadarKpiGridProps {
  trips: TripSummary[]
}

interface KpiCellProps {
  label: string
  value: string
  hint: string
  tone?: 'muted' | 'good' | 'above'
  children?: ReactNode
}

function KpiCell({ label, value, hint, tone = 'muted', children }: KpiCellProps) {
  return (
    <div className="border-b border-rule p-5 [&:nth-child(odd)]:border-r sm:p-6 lg:border-b-0 lg:border-r lg:[&:nth-child(odd)]:border-r lg:last:border-r-0">
      <p className="label text-ash">{label}</p>
      <p className="display mt-4 text-[clamp(2.4rem,4.2vw,3.5rem)] leading-[0.85] tracking-[-0.05em] text-ink tabular-nums">
        {value}
      </p>
      <div className="mt-4 flex items-end justify-between gap-3">
        <p
          className={cn(
            'text-xs leading-relaxed',
            tone === 'good' ? 'text-gold' : tone === 'above' ? 'text-brick' : 'text-ash',
          )}
        >
          {hint}
        </p>
        {children}
      </div>
    </div>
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
    <section
      aria-label="Indicadores do radar"
      className="mt-12 grid grid-cols-2 border-t-2 border-ink lg:grid-cols-4 lg:border-b lg:border-rule"
    >
      <KpiCell
        label="Viagens monitoradas"
        value={String(trips.length)}
        hint="com histórico próprio"
      >
        <div className="flex shrink-0 items-center gap-1" aria-hidden="true">
          {trips.map((trip) => (
            <span
              key={trip.tripId}
              className={cn('size-1.5', TONE_STYLES[classificationTone(trip.classification)].dot)}
            />
          ))}
        </div>
      </KpiCell>
      <KpiCell
        label="Bom preço agora"
        value={String(goodCount)}
        hint={goodHint}
        tone={goodCount > 0 ? 'good' : 'muted'}
      />
      <KpiCell
        label="Cotações no histórico"
        value={String(totalQuotes)}
        hint="coletas diárias no histórico recente"
      />
      <KpiCell
        label="Acima do normal"
        value={String(aboveCount)}
        hint={aboveHint}
        tone={aboveCount > 0 ? 'above' : 'muted'}
      />
    </section>
  )
}

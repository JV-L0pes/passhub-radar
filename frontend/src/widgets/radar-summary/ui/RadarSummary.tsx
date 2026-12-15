import { cn } from 'cn'
import { classificationLabel, classificationTone } from '@/entities/trip/lib/classification'
import type { Classification, TripSummary } from '@/entities/trip/model/types'
import { TONE_STYLES } from '@/entities/trip/ui/toneStyles'

const ORDER: Classification[] = ['GOOD_PRICE', 'NORMAL', 'ABOVE_NORMAL', 'INSUFFICIENT_DATA']

interface RadarSummaryProps {
  trips: TripSummary[]
}

export function RadarSummary({ trips }: RadarSummaryProps) {
  const counts: Record<Classification, number> = {
    GOOD_PRICE: 0,
    NORMAL: 0,
    ABOVE_NORMAL: 0,
    INSUFFICIENT_DATA: 0,
  }
  for (const trip of trips) {
    counts[trip.classification] += 1
  }

  const goodCount = counts.GOOD_PRICE
  const goodHeadline =
    goodCount === 0
      ? 'Nenhuma viagem com bom preço agora'
      : goodCount === 1
        ? '1 viagem com bom preço agora'
        : `${goodCount} viagens com bom preço agora`

  return (
    <section
      aria-label="Resumo do radar"
      className="radar-rings relative overflow-hidden rounded-2xl bg-brand p-6 text-primary-foreground shadow-[0_24px_50px_-32px_rgba(7,42,50,0.8)]"
    >
      <div className="flex items-center gap-2 text-xs font-medium text-white/65">
        <span className="relative flex size-2" aria-hidden="true">
          <span className="absolute inline-flex size-full animate-ping rounded-full bg-signal opacity-70" />
          <span className="relative inline-flex size-2 rounded-full bg-signal" />
        </span>
        Resumo do radar
      </div>

      <p className="mt-5 text-2xl leading-tight font-semibold text-white sm:text-[1.75rem]">
        {goodHeadline}
      </p>
      <p className="mt-1.5 text-sm text-white/70">
        {trips.length === 1 ? '1 viagem monitorada' : `${trips.length} viagens monitoradas`}, cada
        uma comparada com o próprio histórico.
      </p>

      <ul className="mt-6 grid grid-cols-2 gap-x-5 gap-y-3 text-sm">
        {ORDER.map((classification) => (
          <li key={classification} className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 text-white/80">
              <span
                className={cn(
                  'size-2 shrink-0 rounded-full',
                  TONE_STYLES[classificationTone(classification)].dot,
                )}
                aria-hidden="true"
              />
              {classificationLabel(classification)}
            </span>
            <span className="font-mono text-sm font-semibold text-white tabular-nums">
              {counts[classification]}
            </span>
          </li>
        ))}
      </ul>
    </section>
  )
}

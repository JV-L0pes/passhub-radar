import { cn } from 'cn'
import { classificationLabel } from '@/entities/route/lib/classification'
import type { Classification, RouteRadarSummary } from '@/entities/route/model/types'

const ORDER: Classification[] = ['GOOD_PRICE', 'NORMAL', 'ABOVE_NORMAL', 'INSUFFICIENT_DATA']

const BAR_COLORS: Record<Classification, string> = {
  GOOD_PRICE: 'var(--gold)',
  NORMAL: 'var(--ink)',
  ABOVE_NORMAL: 'var(--brick)',
  INSUFFICIENT_DATA: 'var(--ash)',
}

const NOTES: Record<Classification, string> = {
  GOOD_PRICE: 'Até o P25 do histórico',
  NORMAL: 'Entre P25 e P75',
  ABOVE_NORMAL: 'Acima do P75',
  INSUFFICIENT_DATA: 'Menos de 14 dias',
}

interface RadarDistributionCardProps {
  routes: RouteRadarSummary[]
  className?: string
}

export function RadarDistributionCard({ routes, className }: RadarDistributionCardProps) {
  const total = routes.length
  const counts: Record<Classification, number> = {
    GOOD_PRICE: 0,
    NORMAL: 0,
    ABOVE_NORMAL: 0,
    INSUFFICIENT_DATA: 0,
  }
  for (const route of routes) {
    counts[route.classification] += 1
  }

  return (
    <section
      aria-labelledby="radar-distribution-title"
      className={cn('border-t-2 border-ink pt-5', className)}
    >
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
        <div>
          <p className="label text-ash">02 — Resultados</p>
          <h2
            id="radar-distribution-title"
            className="display mt-3 text-[clamp(1.9rem,3.4vw,2.8rem)] text-ink"
          >
            Resultados do radar
          </h2>
        </div>
        <p className="max-w-[36ch] text-sm leading-relaxed text-ash">
          Como as {total} {total === 1 ? 'rota monitorada se divide' : 'rotas monitoradas se dividem'} hoje
          entre os quatro resultados possíveis.
        </p>
      </div>

      <div
        className="mt-8 flex h-2.5 w-full gap-0.5"
        role="img"
        aria-label="Distribuição das rotas monitoradas por resultado do radar"
      >
        {ORDER.filter((classification) => counts[classification] > 0).map((classification) => (
          <div
            key={classification}
            style={{
              flexGrow: counts[classification],
              backgroundColor: BAR_COLORS[classification],
            }}
          />
        ))}
      </div>

      <ul className="mt-6 grid grid-cols-2 gap-x-8 gap-y-6 lg:grid-cols-4">
        {ORDER.map((classification) => {
          const percent = total > 0 ? Math.round((counts[classification] / total) * 100) : 0
          return (
            <li key={classification} className="border-t border-rule pt-3.5">
              <div className="flex items-center gap-2">
                <span
                  className="size-1.5 shrink-0"
                  style={{ backgroundColor: BAR_COLORS[classification] }}
                  aria-hidden="true"
                />
                <span className="label text-ash">{classificationLabel(classification)}</span>
              </div>
              <p className="mt-3 flex items-baseline gap-2">
                <span className="display text-[clamp(1.7rem,2.6vw,2.2rem)] text-ink tabular-nums">
                  {counts[classification]}
                </span>
                <span className="label text-ash">{percent}%</span>
              </p>
              <p className="mt-1.5 text-xs text-ash">{NOTES[classification]}</p>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

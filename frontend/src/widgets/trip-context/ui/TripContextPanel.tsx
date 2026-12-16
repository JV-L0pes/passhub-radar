import { cn } from 'cn'
import { trendLabel } from '@/entities/trip/lib/classification'
import type { TripDetail } from '@/entities/trip/model/types'
import { formatDaysUntil, formatWeekday } from '@/shared/lib/format'

interface TripContextPanelProps {
  detail: TripDetail
  className?: string
}

interface ContextItem {
  label: string
  value: string
  hint: string
  valueClass?: string
}

export function TripContextPanel({ detail, className }: TripContextPanelProps) {
  const stats = detail.statistics
  const days = detail.daysUntilDeparture

  const items: ContextItem[] = [
    {
      label: 'Antecedência',
      value: formatDaysUntil(days),
      hint: days >= 0 ? 'até a data de ida' : 'a data de ida já passou',
    },
    {
      label: 'Dia da semana',
      value: formatWeekday(detail.departureWeekday),
      hint: 'da data de ida',
    },
  ]

  if (stats) {
    items.push(
      {
        label: 'Tendência (7 dias)',
        value: trendLabel(stats.trend, stats.trend7DaysPercent),
        hint: 'comparação com a cotação de 7 dias atrás',
        valueClass:
          stats.trend === 'DOWN'
            ? 'text-gold'
            : stats.trend === 'UP'
              ? 'text-brick'
              : undefined,
      },
      {
        label: 'Posição no histórico',
        value: `Mais barato que ${100 - stats.positionPercentile}% das cotações`,
        hint: `entre as ${stats.sampleSize} cotações da janela`,
      },
    )
  }

  return (
    <section aria-label="Contexto da viagem" className={cn(className)}>
      <p className="label text-ash">Leitura</p>
      <h2 className="display mt-3 text-[clamp(1.5rem,2.2vw,1.9rem)] text-ink">
        Para ajudar na decisão
      </h2>
      <p className="mt-2 text-sm text-ash">Sinais que ajudam a interpretar o preço de hoje.</p>

      <ul className="mt-6 border-t border-rule">
        {items.map((item) => (
          <li key={item.label} className="border-b border-rule py-4">
            <p className="label text-ash">{item.label}</p>
            <p
              className={cn(
                'mt-2 text-sm font-semibold tracking-[-0.01em] text-ink',
                item.valueClass,
              )}
            >
              {item.value}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-ash">{item.hint}</p>
          </li>
        ))}
      </ul>

      {!stats && (
        <p className="mt-5 text-xs leading-relaxed text-ash">
          Tendência e posição no histórico aparecem quando houver cotações suficientes.
        </p>
      )}
    </section>
  )
}

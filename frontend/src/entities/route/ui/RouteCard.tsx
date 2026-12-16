import { ArrowRight, ArrowUpRight, CalendarBlank } from '@phosphor-icons/react'
import { Link } from 'react-router-dom'
import { formatBRL, formatDateShort } from '@/shared/lib/format'
import { describeSummary } from '../lib/classification'
import type { RouteRadarSummary } from '../model/types'
import { RouteStatusBadge } from './RouteStatusBadge'

interface RouteCardProps {
  route: RouteRadarSummary
}

export function RouteCard({ route }: RouteCardProps) {
  return (
    <Link
      to={`/rotas/${route.routeId}`}
      className="group flex h-full flex-col border border-rule bg-transparent p-5 transition-colors duration-300 hover:bg-hover focus-visible:outline-none"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 font-mono text-[11px] font-medium tracking-[0.08em] text-ink uppercase">
            <span>{route.origin.iata}</span>
            <ArrowRight size={12} weight="bold" className="text-ash" aria-hidden="true" />
            <span>{route.destination.iata}</span>
          </div>
          <p className="mt-1.5 flex flex-wrap items-center gap-x-1 text-xs text-ash">
            <span>{route.origin.city}</span>
            <span aria-hidden="true">→</span>
            <span>{route.destination.city}</span>
          </p>
        </div>
        <RouteStatusBadge classification={route.classification} />
      </div>

      <div className="mt-5">
        <p className="label text-ash">Menor preço atual</p>
        <p className="display mt-2 text-[1.8rem] tracking-[-0.04em] text-ink tabular-nums">
          {formatBRL(route.currentPriceCents)}
        </p>
        <p className="mt-1.5 font-mono text-[10px] tracking-[0.06em] text-ash uppercase">
          {route.currentAirline} · {route.currentFlightNumber}
        </p>
        <p className="mt-2 text-xs leading-relaxed text-ash">{describeSummary(route)}</p>
      </div>

      <div className="mt-auto pt-5">
        <div className="flex items-center justify-between gap-2 border-t border-rule pt-3.5 text-xs text-ash">
          <span className="inline-flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
            <CalendarBlank size={13} aria-hidden="true" />
            <span>coleta de {formatDateShort(route.observedDate)}</span>
          </span>
          <span className="label inline-flex shrink-0 items-center gap-1.5 text-ink">
            Ver detalhes
            <ArrowUpRight
              size={13}
              weight="bold"
              className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              aria-hidden="true"
            />
          </span>
        </div>
      </div>
    </Link>
  )
}

import { ArrowRight, ArrowUpRight, CalendarBlank } from '@phosphor-icons/react'
import { Link } from 'react-router-dom'
import { formatBRL, formatDateShort, formatDaysUntil } from '@/shared/lib/format'
import { describeSummary } from '../lib/classification'
import type { TripSummary } from '../model/types'
import { TripStatusBadge } from './TripStatusBadge'

interface TripCardProps {
  trip: TripSummary
}

export function TripCard({ trip }: TripCardProps) {
  const days = trip.daysUntilDeparture
  const countdown =
    days > 0 ? `faltam ${formatDaysUntil(days)}` : days === 0 ? 'é hoje' : formatDaysUntil(days)

  return (
    <Link
      to={`/viagens/${trip.tripId}`}
      className="group flex h-full flex-col rounded-xl border border-border bg-card p-4 transition-colors hover:border-white/15 hover:bg-muted/30 focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none active:translate-y-px"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 font-mono text-sm font-semibold tracking-tight text-foreground">
            <span>{trip.origin.iata}</span>
            <ArrowRight size={13} className="text-muted-foreground" aria-hidden="true" />
            <span>{trip.destination.iata}</span>
          </div>
          <p className="mt-1 flex flex-wrap items-center gap-x-1 text-xs text-muted-foreground">
            <span>{trip.origin.city}</span>
            <span aria-hidden="true">→</span>
            <span>{trip.destination.city}</span>
          </p>
        </div>
        <TripStatusBadge classification={trip.classification} />
      </div>

      <div className="mt-4">
        <p className="text-[11px] font-medium text-muted-foreground">Preço atual</p>
        <p className="mt-0.5 text-2xl font-semibold tracking-tight text-foreground tabular-nums">
          {formatBRL(trip.currentPriceCents)}
        </p>
        <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
          {describeSummary(trip)}
        </p>
      </div>

      <div className="mt-auto pt-4">
        <div className="flex items-center justify-between gap-2 border-t border-border/70 pt-3 text-[11px] text-muted-foreground">
          <span className="inline-flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
            <CalendarBlank size={13} aria-hidden="true" />
            <span>{formatDateShort(trip.departureDate)}</span>
            <span aria-hidden="true">·</span>
            <span>{countdown}</span>
          </span>
          <span className="inline-flex shrink-0 items-center gap-1 font-medium text-foreground/80">
            Ver detalhes
            <ArrowUpRight size={13} weight="bold" aria-hidden="true" />
          </span>
        </div>
      </div>
    </Link>
  )
}

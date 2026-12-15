import { AirplaneTilt, ArrowRight, CalendarBlank } from '@phosphor-icons/react'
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
      className="group flex h-full flex-col rounded-2xl border border-border/80 bg-card p-5 text-card-foreground shadow-[0_1px_0_rgba(11,59,69,0.04)] transition-[transform,box-shadow,border-color] duration-200 hover:-translate-y-0.5 hover:border-brand/25 hover:shadow-[0_16px_36px_-24px_rgba(7,42,50,0.45)] focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none active:translate-y-0 active:scale-[0.995]"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2 font-mono text-xl font-semibold tracking-tight text-brand">
            <span>{trip.origin.iata}</span>
            <span className="flex items-center gap-1 text-muted-foreground/60" aria-hidden="true">
              <span className="w-4 border-t border-dashed border-current" />
              <AirplaneTilt size={15} weight="fill" className="rotate-45" />
              <span className="w-4 border-t border-dashed border-current" />
            </span>
            <span>{trip.destination.iata}</span>
          </div>
          <p className="mt-1 flex flex-wrap items-center gap-x-1.5 text-sm text-muted-foreground">
            <span>{trip.origin.city}</span>
            <span aria-hidden="true">→</span>
            <span>{trip.destination.city}</span>
          </p>
        </div>
        <TripStatusBadge classification={trip.classification} />
      </div>

      <div className="mt-6">
        <p className="text-xs font-medium text-muted-foreground">Preço atual</p>
        <p className="mt-1 text-3xl font-semibold tracking-tight text-foreground tabular-nums">
          {formatBRL(trip.currentPriceCents)}
        </p>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          {describeSummary(trip)}
        </p>
      </div>

      <div className="mt-auto pt-5">
        <div className="flex items-center justify-between gap-2 border-t border-dashed border-border pt-4 text-xs text-muted-foreground">
          <span className="inline-flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
            <CalendarBlank size={15} aria-hidden="true" />
            <span>{formatDateShort(trip.departureDate)}</span>
            <span aria-hidden="true">·</span>
            <span>{countdown}</span>
          </span>
          <span className="inline-flex shrink-0 items-center gap-1 font-medium text-brand transition-transform duration-200 group-hover:translate-x-0.5">
            Ver radar
            <ArrowRight size={14} weight="bold" aria-hidden="true" />
          </span>
        </div>
      </div>
    </Link>
  )
}

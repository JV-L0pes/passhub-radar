import { ArrowUpRight } from '@phosphor-icons/react'
import { Link, useNavigate } from 'react-router-dom'
import { cn } from 'cn'
import type { Classification, TripSummary } from '@/entities/trip/model/types'
import { TripStatusBadge } from '@/entities/trip/ui/TripStatusBadge'
import { formatBRL, formatDateShort, formatDaysUntil, formatPercent } from '@/shared/lib/format'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/shared/ui/table'

interface TripsTableProps {
  trips: TripSummary[]
}

function variationClass(classification: Classification): string {
  if (classification === 'GOOD_PRICE') return 'text-good-ink'
  if (classification === 'ABOVE_NORMAL') return 'text-above-ink'
  return 'text-muted-foreground'
}

const CELL = 'px-3 py-3.5 first:pl-5 last:pr-5'
const HEAD = 'h-10 px-3 py-3 text-xs font-medium text-muted-foreground first:pl-5 last:pr-5'

export function TripsTable({ trips }: TripsTableProps) {
  const navigate = useNavigate()

  return (
    <Table>
      <TableHeader>
        <TableRow className="border-border/70 hover:bg-transparent">
          <TableHead className={HEAD}>Rota</TableHead>
          <TableHead className={HEAD}>Data de ida</TableHead>
          <TableHead className={cn(HEAD, 'text-right')}>Preço atual</TableHead>
          <TableHead className={cn(HEAD, 'hidden text-right lg:table-cell')}>Preço típico</TableHead>
          <TableHead className={cn(HEAD, 'hidden text-right xl:table-cell')}>Variação</TableHead>
          <TableHead className={HEAD}>Resultado</TableHead>
          <TableHead className={cn(HEAD, 'w-10')}>
            <span className="sr-only">Ações</span>
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {trips.map((trip) => {
          const days = trip.daysUntilDeparture
          const countdown =
            days > 0
              ? `faltam ${formatDaysUntil(days)}`
              : days === 0
                ? 'é hoje'
                : formatDaysUntil(days)

          return (
            <TableRow
              key={trip.tripId}
              onClick={(event) => {
                if ((event.target as HTMLElement).closest('a')) return
                navigate(`/viagens/${trip.tripId}`)
              }}
              className="cursor-pointer border-border/60 hover:bg-muted/30"
            >
              <TableCell className={cn(CELL, 'py-3.5')}>
                <div className="flex items-center gap-1.5 font-mono text-[13px] font-semibold text-foreground">
                  <span>{trip.origin.iata}</span>
                  <span className="text-muted-foreground" aria-hidden="true">
                    →
                  </span>
                  <span>{trip.destination.iata}</span>
                </div>
                <p className="mt-0.5 flex flex-wrap items-center gap-x-1 text-xs text-muted-foreground">
                  <span>{trip.origin.city}</span>
                  <span aria-hidden="true">→</span>
                  <span>{trip.destination.city}</span>
                </p>
              </TableCell>
              <TableCell className={cn(CELL, 'py-3.5')}>
                <p className="text-[13px] text-foreground">{formatDateShort(trip.departureDate)}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">{countdown}</p>
              </TableCell>
              <TableCell
                className={cn(
                  CELL,
                  'py-3.5 text-right font-mono text-[13px] font-medium text-foreground tabular-nums',
                )}
              >
                {formatBRL(trip.currentPriceCents)}
              </TableCell>
              <TableCell
                className={cn(
                  CELL,
                  'hidden py-3.5 text-right font-mono text-[13px] text-muted-foreground tabular-nums lg:table-cell',
                )}
              >
                {trip.typicalPriceCents != null ? formatBRL(trip.typicalPriceCents) : '—'}
              </TableCell>
              <TableCell
                className={cn(
                  CELL,
                  'hidden py-3.5 text-right font-mono text-[13px] font-medium tabular-nums xl:table-cell',
                  variationClass(trip.classification),
                )}
              >
                {trip.variationFromTypicalPercent != null
                  ? formatPercent(trip.variationFromTypicalPercent)
                  : '—'}
              </TableCell>
              <TableCell className={cn(CELL, 'py-3.5')}>
                <TripStatusBadge classification={trip.classification} />
              </TableCell>
              <TableCell className={cn(CELL, 'py-3.5 text-right')}>
                <Link
                  to={`/viagens/${trip.tripId}`}
                  aria-label={`Ver detalhes da viagem ${trip.origin.iata} para ${trip.destination.iata}`}
                  className="inline-flex size-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
                >
                  <ArrowUpRight size={15} weight="bold" aria-hidden="true" />
                </Link>
              </TableCell>
            </TableRow>
          )
        })}
      </TableBody>
    </Table>
  )
}

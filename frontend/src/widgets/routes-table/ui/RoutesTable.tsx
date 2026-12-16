import { AirplaneTilt, ArrowUpRight } from '@phosphor-icons/react'
import { Link, useNavigate } from 'react-router-dom'
import { cn } from 'cn'
import type { Classification, RouteRadarSummary } from '@/entities/route/model/types'
import { RouteStatusBadge } from '@/entities/route/ui/RouteStatusBadge'
import { formatBRL, formatDateShort, formatPercent } from '@/shared/lib/format'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/shared/ui/table'

interface RoutesTableProps {
  routes: RouteRadarSummary[]
}

function variationClass(classification: Classification): string {
  if (classification === 'GOOD_PRICE') return 'text-gold'
  if (classification === 'ABOVE_NORMAL') return 'text-brick'
  return 'text-ash'
}

const CELL = 'px-3 py-4 first:pl-0 last:pr-0'
const HEAD = 'label h-10 px-3 py-3 text-ash first:pl-0 last:pr-0'

export function RoutesTable({ routes }: RoutesTableProps) {
  const navigate = useNavigate()

  return (
    <Table>
      <TableHeader>
        <TableRow className="border-b border-ink hover:bg-transparent">
          <TableHead className={HEAD}>Rota</TableHead>
          <TableHead className={HEAD}>Última coleta</TableHead>
          <TableHead className={cn(HEAD, 'text-right')}>Preço atual</TableHead>
          <TableHead className={cn(HEAD, 'hidden text-right lg:table-cell')}>Preço típico</TableHead>
          <TableHead className={cn(HEAD, 'hidden text-right xl:table-cell')}>Variação</TableHead>
          <TableHead className={cn(HEAD, 'pl-6')}>Resultado</TableHead>
          <TableHead className={cn(HEAD, 'w-10')}>
            <span className="sr-only">Ações</span>
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {routes.map((route) => (
          <TableRow
            key={route.routeId}
            onClick={(event) => {
              if ((event.target as HTMLElement).closest('a')) return
              navigate(`/rotas/${route.routeId}`)
            }}
            className="group/row cursor-pointer border-rule transition-colors duration-300 hover:bg-hover"
          >
            <TableCell className={cn(CELL, 'py-4')}>
              <div className="flex items-center gap-3">
                <span
                  className="flex size-9 shrink-0 items-center justify-center border border-rule text-ash"
                  aria-hidden="true"
                >
                  <AirplaneTilt size={15} weight="bold" />
                </span>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 font-mono text-[11px] font-medium tracking-[0.08em] text-ink uppercase">
                    <span>{route.origin.iata}</span>
                    <span className="text-ash" aria-hidden="true">
                      →
                    </span>
                    <span>{route.destination.iata}</span>
                  </div>
                  <p className="mt-1.5 flex flex-wrap items-center gap-x-1 text-xs text-ash">
                    <span>{route.origin.city}</span>
                    <span aria-hidden="true">→</span>
                    <span>{route.destination.city}</span>
                  </p>
                </div>
              </div>
            </TableCell>
            <TableCell className={cn(CELL, 'py-4')}>
              <p className="text-xs text-ink">{formatDateShort(route.observedDate)}</p>
              <p className="label mt-1.5 text-[0.55rem] text-ash">
                {route.offersCount} {route.offersCount === 1 ? 'oferta' : 'ofertas'} no total
              </p>
            </TableCell>
            <TableCell
              className={cn(
                CELL,
                'py-4 text-right text-sm font-semibold tracking-[-0.01em] text-ink tabular-nums',
              )}
            >
              {formatBRL(route.currentPriceCents)}
              <p className="label mt-1.5 text-[0.52rem] font-normal text-ash">
                {route.currentAirline} · {route.currentFlightNumber}
              </p>
            </TableCell>
            <TableCell
              className={cn(
                CELL,
                'hidden py-4 text-right text-sm text-ash tabular-nums lg:table-cell',
              )}
            >
              {route.typicalPriceCents != null ? formatBRL(route.typicalPriceCents) : '—'}
            </TableCell>
            <TableCell className={cn(CELL, 'hidden py-4 text-right lg:table-cell')}>
              <span
                className={cn(
                  'label text-[0.58rem] whitespace-nowrap tabular-nums',
                  variationClass(route.classification),
                )}
              >
                {route.variationFromTypicalPercent != null
                  ? formatPercent(route.variationFromTypicalPercent)
                  : '—'}
              </span>
            </TableCell>
            <TableCell className={cn(CELL, 'py-4 pl-6')}>
              <RouteStatusBadge classification={route.classification} />
            </TableCell>
            <TableCell className={cn(CELL, 'py-4 text-right')}>
              <Link
                to={`/rotas/${route.routeId}`}
                aria-label={`Ver detalhes da rota ${route.origin.iata} para ${route.destination.iata}`}
                className="inline-flex size-8 items-center justify-center text-ash transition-colors duration-300 hover:text-ink"
              >
                <ArrowUpRight
                  size={15}
                  weight="bold"
                  className="transition-transform duration-300 group-hover/row:translate-x-0.5 group-hover/row:-translate-y-0.5"
                  aria-hidden="true"
                />
              </Link>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}

import type { ReactNode } from 'react'
import { useState } from 'react'
import {
  ArrowClockwise,
  Compass,
  MagnifyingGlass,
  WarningCircle,
} from '@phosphor-icons/react'
import { useSearchParams } from 'react-router-dom'
import { fetchTrips } from '@/entities/trip/api/tripApi'
import type { TripSummary } from '@/entities/trip/model/types'
import { TripCard } from '@/entities/trip/ui/TripCard'
import {
  applyFilter,
  countByFilter,
  parseTripFilter,
  type TripFilter,
} from '@/features/filter-trips/model/tripFilter'
import { ClassificationFilter } from '@/features/filter-trips/ui/ClassificationFilter'
import { filterTripsByQuery } from '@/features/search-trips/model/tripSearch'
import { TripSearchInput } from '@/features/search-trips/ui/TripSearchInput'
import { useMediaQuery } from '@/shared/lib/useMediaQuery'
import { useResource } from '@/shared/lib/useResource'
import { Button } from '@/shared/ui/button'
import { Card } from '@/shared/ui/card'
import { Skeleton } from '@/shared/ui/skeleton'
import { PriceOverviewCard } from '@/widgets/price-overview/ui/PriceOverviewCard'
import { RadarDistributionCard } from '@/widgets/radar-distribution/ui/RadarDistributionCard'
import { RadarKpiGrid } from '@/widgets/radar-kpis/ui/RadarKpiGrid'
import { TripsTable } from '@/widgets/trips-table/ui/TripsTable'

export function RadarDashboardPage() {
  const resource = useResource(fetchTrips)
  const [searchParams, setSearchParams] = useSearchParams()
  const [query, setQuery] = useState('')
  const isDesktop = useMediaQuery('(min-width: 768px)')
  const filter = parseTripFilter(searchParams.get('status'))

  function changeFilter(next: TripFilter) {
    const nextParams = new URLSearchParams(searchParams)
    if (next === 'ALL') {
      nextParams.delete('status')
    } else {
      nextParams.set('status', next)
    }
    setSearchParams(nextParams, { replace: true })
  }

  return (
    <div className="mx-auto w-full max-w-[1440px] space-y-5 px-4 py-6 sm:space-y-6 sm:px-6 lg:px-8 lg:py-8">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            Radar de preços
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-muted-foreground">
            Acompanhe se o preço de cada viagem está caro ou barato em relação ao histórico da
            mesma rota e data.
          </p>
        </div>
        <Button
          variant="outline"
          onClick={resource.reload}
          className="h-9 w-fit rounded-lg border-border bg-card px-3.5 text-sm font-medium text-foreground hover:bg-muted hover:text-foreground"
        >
          <ArrowClockwise size={15} weight="bold" aria-hidden="true" />
          Atualizar
        </Button>
      </header>

      {resource.status === 'loading' && <DashboardLoading />}
      {resource.status === 'error' && (
        <DashboardError message={resource.error.message} onRetry={resource.reload} />
      )}
      {resource.status === 'success' &&
        (resource.data.length === 0 ? (
          <DashboardEmpty />
        ) : (
          <>
            <RadarKpiGrid trips={resource.data} />
            <div className="grid gap-4 lg:grid-cols-12">
              <PriceOverviewCard trips={resource.data} className="lg:col-span-8" />
              <RadarDistributionCard trips={resource.data} className="lg:col-span-4" />
            </div>
            <TripsPanel
              trips={resource.data}
              filter={filter}
              onFilterChange={changeFilter}
              query={query}
              onQueryChange={setQuery}
              isDesktop={isDesktop}
            />
          </>
        ))}
    </div>
  )
}

function DashboardLoading() {
  return (
    <>
      <div role="status" className="sr-only">
        Carregando viagens monitoradas…
      </div>
      <div className="space-y-4 sm:space-y-6" aria-hidden="true">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[0, 1, 2, 3].map((item) => (
            <Skeleton key={item} className="h-[126px] rounded-xl" />
          ))}
        </div>
        <div className="grid gap-4 lg:grid-cols-12">
          <Skeleton className="h-[320px] rounded-xl lg:col-span-8" />
          <Skeleton className="h-[320px] rounded-xl lg:col-span-4" />
        </div>
        <Skeleton className="h-[380px] rounded-xl" />
      </div>
    </>
  )
}

function DashboardError({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center rounded-xl border border-above-line bg-above-soft/40 px-6 py-14 text-center"
    >
      <span className="flex size-10 items-center justify-center rounded-full bg-above-soft text-above-ink">
        <WarningCircle size={20} weight="bold" aria-hidden="true" />
      </span>
      <p className="mt-4 max-w-md text-sm font-medium text-foreground">{message}</p>
      <Button
        variant="outline"
        onClick={onRetry}
        className="mt-5 h-9 rounded-lg border-border bg-card px-4 text-sm"
      >
        <ArrowClockwise size={15} weight="bold" aria-hidden="true" />
        Tentar novamente
      </Button>
    </div>
  )
}

function DashboardEmpty() {
  return (
    <Card className="[--card-spacing:0]">
      <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
        <span className="flex size-11 items-center justify-center rounded-full bg-muted text-muted-foreground">
          <Compass size={22} weight="bold" aria-hidden="true" />
        </span>
        <h2 className="mt-4 text-base font-semibold text-foreground">
          Nenhuma viagem monitorada ainda
        </h2>
        <p className="mt-1.5 max-w-md text-sm leading-relaxed text-muted-foreground">
          Assim que uma rota tiver cotações de preço registradas, ela aparece aqui com o radar.
        </p>
      </div>
    </Card>
  )
}

interface TripsPanelProps {
  trips: TripSummary[]
  filter: TripFilter
  onFilterChange: (filter: TripFilter) => void
  query: string
  onQueryChange: (query: string) => void
  isDesktop: boolean
}

function TripsPanel({
  trips,
  filter,
  onFilterChange,
  query,
  onQueryChange,
  isDesktop,
}: TripsPanelProps) {
  const searched = filterTripsByQuery(trips, query)
  const counts = countByFilter(searched)
  const visible = applyFilter(searched, filter)

  return (
    <section aria-labelledby="trips-title">
      <Card className="overflow-hidden [--card-spacing:0]">
        <div className="border-b border-border/70 p-5 sm:p-6">
          <div className="flex flex-wrap items-center gap-2">
            <h2 id="trips-title" className="text-base font-semibold text-foreground">
              Viagens monitoradas
            </h2>
            <span className="rounded-md border border-border bg-muted/50 px-1.5 py-0.5 font-mono text-[11px] text-muted-foreground tabular-nums">
              {visible.length}
            </span>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            Preço atual comparado com o histórico da mesma rota e data.
          </p>

          <div className="mt-4 flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
            <ClassificationFilter value={filter} counts={counts} onChange={onFilterChange} />
            <TripSearchInput value={query} onChange={onQueryChange} />
          </div>
        </div>

        {searched.length === 0 ? (
          <EmptyPanel
            title="Nenhuma viagem encontrada"
            description="Tente buscar por outro destino, cidade ou código IATA."
            action={
              <Button
                variant="outline"
                onClick={() => onQueryChange('')}
                className="h-8 rounded-lg border-border bg-card px-3.5 text-xs"
              >
                Limpar busca
              </Button>
            }
          />
        ) : visible.length === 0 ? (
          <EmptyPanel
            title="Nenhuma viagem neste filtro"
            description="Escolha outro resultado do radar para ver as demais viagens."
            action={
              <Button
                variant="outline"
                onClick={() => onFilterChange('ALL')}
                className="h-8 rounded-lg border-border bg-card px-3.5 text-xs"
              >
                Ver todas
              </Button>
            }
          />
        ) : isDesktop ? (
          <>
            <TripsTable trips={visible} />
            <div className="flex items-center justify-between gap-3 border-t border-border/70 px-5 py-3 text-[11px] text-muted-foreground sm:px-6">
              <span>
                {visible.length === trips.length
                  ? `${trips.length} ${trips.length === 1 ? 'viagem monitorada' : 'viagens monitoradas'}`
                  : `Exibindo ${visible.length} de ${trips.length} viagens`}
              </span>
              <span>Preços em BRL</span>
            </div>
          </>
        ) : (
          <div className="grid gap-3 p-4 sm:grid-cols-2 sm:p-5">
            {visible.map((trip) => (
              <TripCard key={trip.tripId} trip={trip} />
            ))}
          </div>
        )}
      </Card>
    </section>
  )
}

function EmptyPanel({
  title,
  description,
  action,
}: {
  title: string
  description: string
  action: ReactNode
}) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
      <span className="flex size-10 items-center justify-center rounded-full bg-muted text-muted-foreground">
        <MagnifyingGlass size={18} weight="bold" aria-hidden="true" />
      </span>
      <h3 className="mt-3 text-sm font-semibold text-foreground">{title}</h3>
      <p className="mt-1 max-w-sm text-xs leading-relaxed text-muted-foreground">{description}</p>
      <div className="mt-4">{action}</div>
    </div>
  )
}

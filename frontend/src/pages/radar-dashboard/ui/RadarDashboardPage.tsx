import type { ReactNode } from 'react'
import { useState } from 'react'
import { ArrowClockwise, WarningCircle } from '@phosphor-icons/react'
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
import { Skeleton } from '@/shared/ui/skeleton'
import { PriceOverviewCard } from '@/widgets/price-overview/ui/PriceOverviewCard'
import { RadarDistributionCard } from '@/widgets/radar-distribution/ui/RadarDistributionCard'
import { RadarKpiGrid } from '@/widgets/radar-kpis/ui/RadarKpiGrid'
import { TripsTable } from '@/widgets/trips-table/ui/TripsTable'

const WINDOW_DAYS = 90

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

  const trips = resource.status === 'success' ? resource.data : null
  const routeCount =
    trips != null
      ? new Set(trips.map((trip) => `${trip.origin.iata}-${trip.destination.iata}`)).size
      : null
  const minSamples = trips?.[0]?.minSamples ?? 14

  return (
    <div className="shell pt-10 pb-16 sm:pt-14 lg:pt-16">
      <header className="grid gap-9 lg:grid-cols-[1fr_16.5rem] lg:gap-14 xl:gap-20">
        <div>
          <p className="label text-ash">PassHub — piloto de radar de preços</p>
          <h1 className="display mt-6 max-w-[10ch] text-[clamp(2.9rem,7.4vw,5.8rem)] text-ink">
            Radar de preços
          </h1>
          <p className="mt-6 max-w-[46ch] text-[1.02rem] leading-[1.65] text-ash">
            Acompanhe se o preço de cada viagem está{' '}
            <strong className="font-semibold text-ink">caro ou barato</strong> em relação ao
            histórico da mesma rota e data.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-4">
            <Button variant="outline" onClick={resource.reload} className="h-10 px-4">
              <ArrowClockwise size={14} weight="bold" aria-hidden="true" />
              Atualizar
            </Button>
            <p className="label text-ash">Sem chute, sem planilha</p>
          </div>
        </div>

        <aside
          aria-label="Como o radar funciona"
          className="flex flex-col justify-end gap-6 border-t border-rule pt-7 lg:border-t-0 lg:border-l lg:border-rule lg:pt-0 lg:pl-8"
        >
          <RailItem label="Base">
            {trips != null ? `${trips.length} viagens · ${routeCount} rotas` : '—'}
          </RailItem>
          <RailItem label="Janela">{WINDOW_DAYS} dias de cotações</RailItem>
          <RailItem label="Mínimo">{minSamples} cotações anteriores</RailItem>
          <div>
            <p className="label text-ash">Dados</p>
            <p className="mt-2 flex items-center gap-2 font-mono text-[11px] font-medium tracking-[0.06em] text-gold uppercase">
              <span className="live-dot" aria-hidden="true" />
              Sintéticos do piloto
            </p>
          </div>
        </aside>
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
            <PriceOverviewCard trips={resource.data} className="mt-16" />
            <RadarDistributionCard trips={resource.data} className="mt-16" />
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

function RailItem({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <p className="label text-ash">{label}</p>
      <p className="mt-2 font-mono text-[11px] font-medium tracking-[0.06em] text-ink uppercase">
        {children}
      </p>
    </div>
  )
}

function DashboardLoading() {
  return (
    <>
      <div role="status" className="sr-only">
        Carregando viagens monitoradas…
      </div>
      <div aria-hidden="true">
        <div className="mt-12 grid grid-cols-2 border-t-2 border-ink lg:grid-cols-4">
          {[0, 1, 2, 3].map((item) => (
            <div
              key={item}
              className="border-b border-rule p-5 sm:p-6 lg:border-b-0 lg:border-r lg:last:border-r-0"
            >
              <Skeleton className="h-2.5 w-24" />
              <Skeleton className="mt-5 h-10 w-16" />
              <Skeleton className="mt-4 h-2.5 w-32" />
            </div>
          ))}
        </div>
        <div className="mt-16 border-t-2 border-ink pt-5">
          <Skeleton className="h-2.5 w-20" />
          <Skeleton className="mt-4 h-9 w-64" />
          <div className="mt-8 space-y-0">
            {[0, 1, 2, 3, 4].map((item) => (
              <Skeleton key={item} className="h-[57px] w-full" />
            ))}
          </div>
        </div>
      </div>
    </>
  )
}

function DashboardError({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div role="alert" className="mt-12 border border-brick bg-brick-soft px-6 py-12 sm:px-10">
      <p className="label flex items-center gap-2 text-brick">
        <WarningCircle size={14} weight="bold" aria-hidden="true" />
        Erro de conexão
      </p>
      <h2 className="display mt-4 text-[clamp(1.6rem,2.8vw,2.2rem)] text-ink">
        O radar não conseguiu carregar os dados
      </h2>
      <p className="mt-3 max-w-lg text-sm leading-relaxed text-ash">{message}</p>
      <Button variant="outline" onClick={onRetry} className="mt-6">
        <ArrowClockwise size={14} weight="bold" aria-hidden="true" />
        Tentar novamente
      </Button>
    </div>
  )
}

function DashboardEmpty() {
  return (
    <div className="mt-12 border border-dashed border-rule px-6 py-20 text-center">
      <p className="label text-ash">Radar vazio</p>
      <h2 className="display mt-4 text-[clamp(1.8rem,3.2vw,2.6rem)] text-ink">
        Nenhuma viagem monitorada ainda
      </h2>
      <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-ash">
        Assim que uma rota tiver cotações de preço registradas, ela aparece aqui com o radar.
      </p>
    </div>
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
    <section aria-labelledby="trips-title" className="mt-16 border-t-2 border-ink pt-5">
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-5">
        <div>
          <p className="label text-ash">03 — Viagens</p>
          <div className="mt-3 flex flex-wrap items-baseline gap-x-4 gap-y-1">
            <h2 id="trips-title" className="display text-[clamp(1.9rem,3.4vw,2.8rem)] text-ink">
              Viagens monitoradas
            </h2>
            <span className="label text-ash">
              {visible.length} {visible.length === 1 ? 'exibida' : 'exibidas'}
            </span>
          </div>
          <p className="mt-2 text-sm text-ash">
            Preço atual comparado com o histórico da mesma rota e data.
          </p>
        </div>
        <TripSearchInput value={query} onChange={onQueryChange} />
      </div>

      <div className="mt-6">
        <ClassificationFilter value={filter} counts={counts} onChange={onFilterChange} />
      </div>

      <div className="mt-7">
        {searched.length === 0 ? (
          <EmptyPanel
            title="Nenhuma viagem encontrada"
            description="Tente buscar por outro destino, cidade ou código IATA."
            action={
              <Button variant="outline" size="sm" onClick={() => onQueryChange('')}>
                Limpar busca
              </Button>
            }
          />
        ) : visible.length === 0 ? (
          <EmptyPanel
            title="Nenhuma viagem neste filtro"
            description="Escolha outro resultado do radar para ver as demais viagens."
            action={
              <Button variant="outline" size="sm" onClick={() => onFilterChange('ALL')}>
                Ver todas
              </Button>
            }
          />
        ) : isDesktop ? (
          <>
            <TripsTable trips={visible} />
            <div className="label flex items-center justify-between gap-3 border-b border-rule py-4 text-ash">
              <span>
                {visible.length === trips.length
                  ? `${trips.length} ${trips.length === 1 ? 'viagem monitorada' : 'viagens monitoradas'}`
                  : `Exibindo ${visible.length} de ${trips.length} viagens`}
              </span>
              <span>Preços em BRL</span>
            </div>
          </>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {visible.map((trip) => (
              <TripCard key={trip.tripId} trip={trip} />
            ))}
          </div>
        )}
      </div>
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
    <div className="border border-dashed border-rule px-6 py-16 text-center">
      <h3 className="display text-[1.5rem] text-ink">{title}</h3>
      <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-ash">{description}</p>
      <div className="mt-6 flex justify-center">{action}</div>
    </div>
  )
}

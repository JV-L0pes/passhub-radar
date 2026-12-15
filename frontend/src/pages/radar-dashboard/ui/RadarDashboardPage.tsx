import {
  ArrowClockwise,
  Compass,
  WarningCircle,
} from '@phosphor-icons/react'
import { useState } from 'react'
import { TripCard } from '@/entities/trip/ui/TripCard'
import { fetchTrips } from '@/entities/trip/api/tripApi'
import type { TripSummary } from '@/entities/trip/model/types'
import {
  ClassificationFilter,
} from '@/features/filter-trips/ui/ClassificationFilter'
import {
  applyFilter,
  countByFilter,
  type TripFilter,
} from '@/features/filter-trips/model/tripFilter'
import { useResource } from '@/shared/lib/useResource'
import { Button } from '@/shared/ui/button'
import { Skeleton } from '@/shared/ui/skeleton'
import { RadarSummary } from '@/widgets/radar-summary/ui/RadarSummary'

export function RadarDashboardPage() {
  const resource = useResource(fetchTrips)
  const [filter, setFilter] = useState<TripFilter>('ALL')

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pt-8 pb-4 sm:px-6 sm:pt-12 lg:px-8">
      <section className="grid items-end gap-8 lg:grid-cols-[1.3fr_1fr]">
        <div className="max-w-2xl">
          <h1 className="text-4xl leading-[1.05] font-semibold tracking-tight text-brand sm:text-5xl">
            Saiba se o preço de hoje é bom antes de comprar.
          </h1>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            O radar compara o preço atual de cada viagem com o histórico recente da mesma rota e
            data. Sem chute, sem planilha.
          </p>
        </div>
        {resource.status === 'success' && <RadarSummary trips={resource.data} />}
        {resource.status === 'loading' && (
          <Skeleton className="h-[244px] rounded-2xl" aria-hidden="true" />
        )}
      </section>

      <section className="mt-10 sm:mt-12" aria-labelledby="radar-list-title">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
          <div>
            <h2
              id="radar-list-title"
              className="text-xl font-semibold tracking-tight text-foreground"
            >
              Viagens monitoradas
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {resource.status === 'success'
                ? `${resource.data.length === 1 ? '1 viagem comparada' : `${resource.data.length} viagens comparadas`} com o próprio histórico.`
                : 'Cada viagem é comparada com o próprio histórico de preços.'}
            </p>
          </div>
          {resource.status === 'success' && resource.data.length > 0 && (
            <ClassificationFilter
              value={filter}
              counts={countByFilter(resource.data)}
              onChange={setFilter}
            />
          )}
        </div>

        <div className="mt-6">
          {resource.status === 'loading' && <DashboardLoading />}
          {resource.status === 'error' && (
            <DashboardError message={resource.error.message} onRetry={resource.reload} />
          )}
          {resource.status === 'success' && (
            <DashboardContent trips={resource.data} filter={filter} onFilterChange={setFilter} />
          )}
        </div>
      </section>
    </div>
  )
}

function DashboardLoading() {
  return (
    <>
      <div role="status" className="sr-only">
        Carregando viagens monitoradas…
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3" aria-hidden="true">
        {[0, 1, 2, 3, 4, 5].map((item) => (
          <Skeleton key={item} className="h-[248px] rounded-2xl" />
        ))}
      </div>
    </>
  )
}

function DashboardError({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center rounded-2xl border border-above-line bg-above-soft/50 px-6 py-12 text-center"
    >
      <span className="flex size-11 items-center justify-center rounded-full bg-above-soft text-above-ink">
        <WarningCircle size={22} weight="bold" aria-hidden="true" />
      </span>
      <p className="mt-4 max-w-md text-base font-medium text-foreground">{message}</p>
      <Button
        variant="outline"
        onClick={onRetry}
        className="mt-5 h-9 rounded-full border-border bg-card px-4 text-sm"
      >
        <ArrowClockwise size={16} weight="bold" aria-hidden="true" />
        Tentar novamente
      </Button>
    </div>
  )
}

function DashboardEmpty() {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card px-6 py-14 text-center">
      <span className="flex size-11 items-center justify-center rounded-full bg-accent text-brand">
        <Compass size={22} weight="bold" aria-hidden="true" />
      </span>
      <h3 className="mt-4 text-lg font-semibold text-foreground">
        Nenhuma viagem monitorada ainda
      </h3>
      <p className="mt-1.5 max-w-md text-sm leading-relaxed text-muted-foreground">
        Assim que uma rota tiver cotações de preço registradas, ela aparece aqui com o radar.
      </p>
    </div>
  )
}

function DashboardContent({
  trips,
  filter,
  onFilterChange,
}: {
  trips: TripSummary[]
  filter: TripFilter
  onFilterChange: (filter: TripFilter) => void
}) {
  if (trips.length === 0) {
    return <DashboardEmpty />
  }

  const visible = applyFilter(trips, filter)
  if (visible.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card px-6 py-12 text-center">
        <h3 className="text-lg font-semibold text-foreground">Nenhuma viagem neste filtro</h3>
        <p className="mt-1.5 text-sm text-muted-foreground">
          Escolha outro resultado do radar para ver as demais viagens.
        </p>
        <Button
          variant="outline"
          onClick={() => onFilterChange('ALL')}
          className="mt-5 h-9 rounded-full bg-card px-4 text-sm"
        >
          Ver todas
        </Button>
      </div>
    )
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {visible.map((trip) => (
        <TripCard key={trip.tripId} trip={trip} />
      ))}
    </div>
  )
}

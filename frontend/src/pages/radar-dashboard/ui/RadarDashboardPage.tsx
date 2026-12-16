import type { ReactNode } from 'react'
import { useState } from 'react'
import { ArrowClockwise, WarningCircle } from '@phosphor-icons/react'
import { useSearchParams } from 'react-router-dom'
import { fetchInsights, fetchRoutes } from '@/entities/route/api/routeApi'
import type { RouteRadarSummary } from '@/entities/route/model/types'
import { RouteCard } from '@/entities/route/ui/RouteCard'
import {
  applyFilter,
  countByFilter,
  parseRouteFilter,
  type RouteFilter,
} from '@/features/filter-routes/model/routeFilter'
import { ClassificationFilter } from '@/features/filter-routes/ui/ClassificationFilter'
import { filterRoutesByQuery } from '@/features/search-routes/model/routeSearch'
import { RouteSearchInput } from '@/features/search-routes/ui/RouteSearchInput'
import { SimulatedAlertsPanel } from '@/features/simulate-price-alert/ui/SimulatedAlertsPanel'
import { formatDate } from '@/shared/lib/format'
import { useMediaQuery } from '@/shared/lib/useMediaQuery'
import { useResource } from '@/shared/lib/useResource'
import { Button } from '@/shared/ui/button'
import { Skeleton } from '@/shared/ui/skeleton'
import { AirlineMatrix } from '@/widgets/airline-matrix/ui/AirlineMatrix'
import { PriceOverviewCard } from '@/widgets/price-overview/ui/PriceOverviewCard'
import { RadarDistributionCard } from '@/widgets/radar-distribution/ui/RadarDistributionCard'
import { RadarKpiGrid } from '@/widgets/radar-kpis/ui/RadarKpiGrid'
import { RoutesTable } from '@/widgets/routes-table/ui/RoutesTable'
import { WeekdayPattern } from '@/widgets/weekday-pattern/ui/WeekdayPattern'

const WINDOW_DAYS = 90

export function RadarDashboardPage() {
  const resource = useResource(fetchRoutes)
  const insightsResource = useResource(fetchInsights)
  const [searchParams, setSearchParams] = useSearchParams()
  const [query, setQuery] = useState('')
  const isDesktop = useMediaQuery('(min-width: 768px)')
  const filter = parseRouteFilter(searchParams.get('status'))

  function changeFilter(next: RouteFilter) {
    const nextParams = new URLSearchParams(searchParams)
    if (next === 'ALL') {
      nextParams.delete('status')
    } else {
      nextParams.set('status', next)
    }
    setSearchParams(nextParams, { replace: true })
  }

  const routes = resource.status === 'success' ? resource.data : null
  const minSamples = routes?.[0]?.minSamples ?? 14
  const latestObservedDate =
    routes != null && routes.length > 0
      ? routes
          .map((route) => route.observedDate)
          .reduce((a, b) => (a > b ? a : b))
      : null

  return (
    <div className="shell pt-10 pb-16 sm:pt-14 lg:pt-16">
      <header className="grid gap-9 lg:grid-cols-[1fr_16.5rem] lg:gap-14 xl:gap-20">
        <div>
          <p className="label text-ash">PassHub — piloto de radar de preços</p>
          <h1 className="display mt-6 max-w-[10ch] text-[clamp(2.9rem,7.4vw,5.8rem)] text-ink">
            Radar de preços
          </h1>
          <p className="mt-6 max-w-[46ch] text-[1.02rem] leading-[1.65] text-ash">
            Acompanhe se o menor preço de cada rota está{' '}
            <strong className="font-semibold text-ink">caro ou barato</strong> em relação ao
            histórico de cotações da mesma rota.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-4">
            <Button variant="outline" onClick={resource.reload} className="h-10 px-4">
              <ArrowClockwise size={14} weight="bold" aria-hidden="true" />
              Atualizar
            </Button>
            {latestObservedDate != null && (
              <p className="label text-ash">Última coleta em {formatDate(latestObservedDate)}</p>
            )}
          </div>
        </div>

        <aside
          aria-label="Como o radar funciona"
          className="flex flex-col justify-end gap-6 border-t border-rule pt-7 lg:border-t-0 lg:border-l lg:border-rule lg:pt-0 lg:pl-8"
        >
          <RailItem label="Base">
            {routes != null
              ? `${routes.length} ${routes.length === 1 ? 'rota' : 'rotas'} · ${routes.reduce((sum, route) => sum + route.offersCount, 0)} ofertas`
              : '—'}
          </RailItem>
          <RailItem label="Janela">{WINDOW_DAYS} dias de cotações</RailItem>
          <RailItem label="Mínimo">{minSamples} dias de histórico</RailItem>
          <div>
            <p className="label text-ash">Dados</p>
            <p className="mt-2 flex items-center gap-2 font-mono text-[11px] font-medium tracking-[0.06em] text-gold uppercase">
              <span className="live-dot" aria-hidden="true" />
              Planilha do piloto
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
            <RadarKpiGrid routes={resource.data} />
            <PriceOverviewCard routes={resource.data} className="mt-16" />
            <RadarDistributionCard routes={resource.data} className="mt-16" />
            {insightsResource.status === 'success' && (
              <div className="mt-16 grid gap-x-12 gap-y-16 xl:grid-cols-[1.55fr_1fr]">
                <AirlineMatrix insights={insightsResource.data} />
                <WeekdayPattern pattern={insightsResource.data.weekdayPattern} />
              </div>
            )}
            {insightsResource.status === 'loading' && (
              <div
                className="mt-16 grid gap-x-12 gap-y-16 xl:grid-cols-[1.55fr_1fr]"
                aria-hidden="true"
              >
                <div className="border-t-2 border-ink pt-5">
                  <Skeleton className="h-2.5 w-24" />
                  <Skeleton className="mt-4 h-9 w-72" />
                  <Skeleton className="mt-6 h-[260px] w-full" />
                </div>
                <div className="border-t-2 border-ink pt-5">
                  <Skeleton className="h-2.5 w-20" />
                  <Skeleton className="mt-4 h-9 w-60" />
                  <Skeleton className="mt-6 h-[220px] w-full" />
                </div>
              </div>
            )}
            <SimulatedAlertsPanel routes={resource.data} className="mt-16" />
            <RoutesPanel
              routes={resource.data}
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
        Carregando rotas monitoradas…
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
        Nenhuma rota monitorada ainda
      </h2>
      <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-ash">
        Assim que uma rota tiver cotações de preço registradas, ela aparece aqui com o radar.
      </p>
    </div>
  )
}

interface RoutesPanelProps {
  routes: RouteRadarSummary[]
  filter: RouteFilter
  onFilterChange: (filter: RouteFilter) => void
  query: string
  onQueryChange: (query: string) => void
  isDesktop: boolean
}

function RoutesPanel({
  routes,
  filter,
  onFilterChange,
  query,
  onQueryChange,
  isDesktop,
}: RoutesPanelProps) {
  const searched = filterRoutesByQuery(routes, query)
  const counts = countByFilter(searched)
  const visible = applyFilter(searched, filter)

  return (
    <section aria-labelledby="routes-title" className="mt-16 border-t-2 border-ink pt-5">
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-5">
        <div>
          <p className="label text-ash">05 — Rotas</p>
          <div className="mt-3 flex flex-wrap items-baseline gap-x-4 gap-y-1">
            <h2 id="routes-title" className="display text-[clamp(1.9rem,3.4vw,2.8rem)] text-ink">
              Rotas monitoradas
            </h2>
            <span className="label text-ash">
              {visible.length} {visible.length === 1 ? 'exibida' : 'exibidas'}
            </span>
          </div>
          <p className="mt-2 text-sm text-ash">
            Menor preço atual comparado com o histórico de cotações da mesma rota.
          </p>
        </div>
        <RouteSearchInput value={query} onChange={onQueryChange} />
      </div>

      <div className="mt-6">
        <ClassificationFilter value={filter} counts={counts} onChange={onFilterChange} />
      </div>

      <div className="mt-7">
        {searched.length === 0 ? (
          <EmptyPanel
            title="Nenhuma rota encontrada"
            description="Tente buscar por outro destino, cidade ou código IATA."
            action={
              <Button variant="outline" size="sm" onClick={() => onQueryChange('')}>
                Limpar busca
              </Button>
            }
          />
        ) : visible.length === 0 ? (
          <EmptyPanel
            title="Nenhuma rota neste filtro"
            description="Escolha outro resultado do radar para ver as demais rotas."
            action={
              <Button variant="outline" size="sm" onClick={() => onFilterChange('ALL')}>
                Ver todas
              </Button>
            }
          />
        ) : isDesktop ? (
          <>
            <RoutesTable routes={visible} />
            <div className="label flex items-center justify-between gap-3 border-b border-rule py-4 text-ash">
              <span>
                {visible.length === routes.length
                  ? `${routes.length} ${routes.length === 1 ? 'rota monitorada' : 'rotas monitoradas'}`
                  : `Exibindo ${visible.length} de ${routes.length} rotas`}
              </span>
              <span>Preços em BRL</span>
            </div>
          </>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {visible.map((route) => (
              <RouteCard key={route.routeId} route={route} />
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

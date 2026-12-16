import {
  AirplaneTilt,
  ArrowClockwise,
  ArrowLeft,
  CalendarBlank,
  CaretDown,
  WarningCircle,
} from '@phosphor-icons/react'
import { useCallback } from 'react'
import { Link, useParams } from 'react-router-dom'
import { fetchRouteDetail } from '@/entities/route/api/routeApi'
import { classificationHeadline, describeDetail } from '@/entities/route/lib/classification'
import type { RouteRadarDetail } from '@/entities/route/model/types'
import { RouteStatusBadge } from '@/entities/route/ui/RouteStatusBadge'
import { usePriceAlert } from '@/features/simulate-price-alert/model/usePriceAlert'
import { AlertSimulator } from '@/features/simulate-price-alert/ui/AlertSimulator'
import { ApiError } from '@/shared/api/http'
import { formatBRL, formatDate } from '@/shared/lib/format'
import { useResource } from '@/shared/lib/useResource'
import { Button } from '@/shared/ui/button'
import { Skeleton } from '@/shared/ui/skeleton'
import { LatestOffers } from '@/widgets/latest-offers/ui/LatestOffers'
import { PriceHistoryChart } from '@/widgets/price-history-chart/ui/PriceHistoryChart'
import { RouteContextPanel } from '@/widgets/route-context/ui/RouteContextPanel'
import { RouteStatisticsGrid } from '@/widgets/route-stats/ui/RouteStatisticsGrid'

export function RouteDetailPage() {
  const { routeId } = useParams()
  const numericRouteId = Number(routeId)
  const validRouteId = Number.isInteger(numericRouteId) && numericRouteId > 0

  const loadRoute = useCallback(
    () =>
      validRouteId
        ? fetchRouteDetail(numericRouteId)
        : Promise.reject(new ApiError(404, 'Rota não encontrada.')),
    [numericRouteId, validRouteId],
  )
  const resource = useResource(loadRoute)

  return (
    <div className="shell pt-8 pb-16 sm:pt-10">
      <Link
        to="/"
        className="label group inline-flex items-center gap-2 text-ash transition-colors duration-300 hover:text-ink"
      >
        <ArrowLeft
          size={14}
          weight="bold"
          className="transition-transform duration-300 group-hover:-translate-x-0.5"
          aria-hidden="true"
        />
        Voltar ao radar
      </Link>

      <div className="mt-7">
        {resource.status === 'loading' && <DetailLoading />}
        {resource.status === 'error' &&
          (resource.error instanceof ApiError && resource.error.status === 404 ? (
            <NotFoundState />
          ) : (
            <ErrorState message={resource.error.message} onRetry={resource.reload} />
          ))}
        {resource.status === 'success' && (
          <DetailContent key={resource.data.routeId} detail={resource.data} />
        )}
      </div>
    </div>
  )
}

function DetailLoading() {
  return (
    <>
      <div role="status" className="sr-only">
        Carregando detalhes da rota…
      </div>
      <div aria-hidden="true">
        <div className="grid gap-10 border-b-2 border-ink pb-10 lg:grid-cols-[1.12fr_1fr]">
          <div>
            <Skeleton className="h-2.5 w-48" />
            <Skeleton className="mt-6 h-16 w-72 sm:h-20 sm:w-96" />
            <Skeleton className="mt-5 h-3 w-52" />
          </div>
          <div className="flex flex-col justify-end">
            <Skeleton className="h-2.5 w-20" />
            <Skeleton className="mt-4 h-14 w-56" />
            <Skeleton className="mt-6 h-6 w-64" />
            <Skeleton className="mt-3 h-3 w-full max-w-sm" />
          </div>
        </div>
        <div className="grid grid-cols-2 border-b border-rule lg:grid-cols-4">
          {[0, 1, 2, 3].map((item) => (
            <div
              key={item}
              className="border-b border-rule p-5 sm:p-6 lg:border-b-0 lg:border-r lg:last:border-r-0"
            >
              <Skeleton className="h-2.5 w-20" />
              <Skeleton className="mt-4 h-6 w-28" />
              <Skeleton className="mt-3 h-2.5 w-24" />
            </div>
          ))}
        </div>
        <div className="grid gap-10 py-10 lg:grid-cols-[1fr_19rem]">
          <Skeleton className="h-[360px] w-full" />
          <Skeleton className="h-[300px] w-full" />
        </div>
      </div>
    </>
  )
}

function NotFoundState() {
  return (
    <div className="border border-dashed border-rule px-6 py-20 text-center">
      <p className="label text-ash">Fora do radar</p>
      <h2 className="display mt-4 text-[clamp(1.8rem,3.2vw,2.6rem)] text-ink">
        Rota não encontrada
      </h2>
      <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-ash">
        Esta rota não está no radar ou o endereço está incorreto. Volte ao painel para ver as
        rotas monitoradas.
      </p>
    </div>
  )
}

function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div role="alert" className="border border-brick bg-brick-soft px-6 py-12 sm:px-10">
      <p className="label flex items-center gap-2 text-brick">
        <WarningCircle size={14} weight="bold" aria-hidden="true" />
        Erro de conexão
      </p>
      <h2 className="display mt-4 text-[clamp(1.6rem,2.8vw,2.2rem)] text-ink">
        O radar não conseguiu carregar esta rota
      </h2>
      <p className="mt-3 max-w-lg text-sm leading-relaxed text-ash">{message}</p>
      <Button variant="outline" onClick={onRetry} className="mt-6">
        <ArrowClockwise size={14} weight="bold" aria-hidden="true" />
        Tentar novamente
      </Button>
    </div>
  )
}

function DetailContent({ detail }: { detail: RouteRadarDetail }) {
  const offersToday = detail.latestOffers.length
  const priceAlert = usePriceAlert(detail)

  return (
    <div>
      <header className="grid gap-9 border-b-2 border-ink pb-10 lg:grid-cols-[1.12fr_1fr] lg:gap-14">
        <div>
          <p className="label flex flex-wrap items-center gap-x-2 gap-y-1 text-ash">
            <CalendarBlank size={13} aria-hidden="true" />
            <span>Última coleta em {formatDate(detail.current.observedDate)}</span>
            <span aria-hidden="true">·</span>
            <span>
              {offersToday} {offersToday === 1 ? 'oferta' : 'ofertas'} nesta data
            </span>
          </p>
          <h1
            aria-label={`${detail.origin.iata} para ${detail.destination.iata}`}
            className="display mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-[clamp(3rem,7vw,5.6rem)] text-ink"
          >
            <span>{detail.origin.iata}</span>
            <AirplaneTilt weight="fill" className="size-[0.5em] text-gold" aria-hidden="true" />
            <span>{detail.destination.iata}</span>
          </h1>
          <p className="mt-4 flex flex-wrap items-center gap-x-2 text-base text-ash">
            <span>{detail.origin.city}</span>
            <span aria-hidden="true">→</span>
            <span>{detail.destination.city}</span>
          </p>
          <p className="label mt-6 text-ash">
            {detail.offersCount} ofertas no histórico · Preços em BRL
          </p>
        </div>

        <div className="flex flex-col justify-end lg:pl-2">
          <p className="label text-ash">Menor preço atual</p>
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-3">
            <p className="display text-[clamp(2.8rem,5.4vw,4.4rem)] text-ink tabular-nums">
              {formatBRL(detail.current.priceCents)}
            </p>
            <RouteStatusBadge classification={detail.classification} />
          </div>
          <p className="mt-2 font-mono text-[11px] font-medium tracking-[0.06em] text-ash uppercase">
            {detail.current.airline} · {detail.current.flightNumber}
          </p>
          <h2 className="display mt-5 max-w-[18ch] text-[clamp(1.35rem,2.2vw,1.85rem)] leading-[1.05] text-ink">
            {classificationHeadline(detail.classification)}
          </h2>
          <p className="mt-3 max-w-[46ch] text-sm leading-relaxed text-ash">
            {describeDetail(detail)}
          </p>
        </div>
      </header>

      <RouteStatisticsGrid detail={detail} />

      <div className="grid gap-10 py-10 lg:grid-cols-[1fr_19rem] lg:gap-14 xl:grid-cols-[1fr_21rem]">
        <PriceHistoryChart
          history={detail.history}
          statistics={detail.statistics}
          classification={detail.classification}
          windowDays={detail.windowDays}
          targetCents={priceAlert.targetCents}
        />
        <RouteContextPanel detail={detail} className="lg:border-l lg:border-rule lg:pl-8" />
      </div>

      <AlertSimulator
        detail={detail}
        targetInput={priceAlert.targetInput}
        targetCents={priceAlert.targetCents}
        simulation={priceAlert.simulation}
        savedTargetCents={priceAlert.savedAlert?.targetCents ?? null}
        onTargetInputChange={priceAlert.setTargetInput}
        onPreset={priceAlert.applyPreset}
        onSave={priceAlert.save}
        onRemove={priceAlert.remove}
        className="mt-2 pb-10"
      />

      <LatestOffers offers={detail.latestOffers} observedDate={detail.current.observedDate} />

      <section className="mt-10 border-t border-rule">
        <details className="group">
          <summary className="label flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-ink">
            <span className="inline-flex items-center gap-2">
              <CaretDown
                size={13}
                weight="bold"
                className="text-ash transition-transform duration-300 group-open:rotate-180"
                aria-hidden="true"
              />
              Como o radar calcula
            </span>
            <span className="text-ash">Metodologia</span>
          </summary>
          <div className="grid gap-6 border-t border-rule pt-6 pb-8 sm:grid-cols-3">
            <div>
              <p className="text-sm font-semibold text-ink">Mesma rota, mesma série.</p>
              <p className="mt-1.5 text-sm leading-relaxed text-ash">
                O menor preço atual é comparado só com o menor preço de cada dia anterior desta
                rota.
              </p>
            </div>
            <div>
              <p className="text-sm font-semibold text-ink">
                Janela de {detail.windowDays} dias e mínimo de {detail.minSamples} dias.
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-ash">
                Sem dias suficientes, o radar admite que ainda não sabe.
              </p>
            </div>
            <div>
              <p className="text-sm font-semibold text-ink">Quartis, não média.</p>
              <p className="mt-1.5 text-sm leading-relaxed text-ash">
                Bom preço é estar no quartil mais barato (até o P25); acima do normal é passar do
                P75.
              </p>
            </div>
          </div>
        </details>
      </section>
    </div>
  )
}

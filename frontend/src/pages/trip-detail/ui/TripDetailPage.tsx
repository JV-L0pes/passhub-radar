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
import { fetchTripDetail } from '@/entities/trip/api/tripApi'
import { classificationHeadline, describeDetail } from '@/entities/trip/lib/classification'
import type { TripDetail } from '@/entities/trip/model/types'
import { TripStatusBadge } from '@/entities/trip/ui/TripStatusBadge'
import { ApiError } from '@/shared/api/http'
import {
  formatBRL,
  formatDate,
  formatDateTime,
  formatDaysUntil,
  formatWeekday,
} from '@/shared/lib/format'
import { useResource } from '@/shared/lib/useResource'
import { Button } from '@/shared/ui/button'
import { Skeleton } from '@/shared/ui/skeleton'
import { PriceHistoryChart } from '@/widgets/price-history-chart/ui/PriceHistoryChart'
import { TripContextPanel } from '@/widgets/trip-context/ui/TripContextPanel'
import { TripStatisticsGrid } from '@/widgets/trip-stats/ui/TripStatisticsGrid'

export function TripDetailPage() {
  const { tripId } = useParams()
  const numericTripId = Number(tripId)
  const validTripId = Number.isInteger(numericTripId) && numericTripId > 0

  const loadTrip = useCallback(
    () =>
      validTripId
        ? fetchTripDetail(numericTripId)
        : Promise.reject(new ApiError(404, 'Viagem não encontrada.')),
    [numericTripId, validTripId],
  )
  const resource = useResource(loadTrip)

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
        {resource.status === 'success' && <DetailContent detail={resource.data} />}
      </div>
    </div>
  )
}

function DetailLoading() {
  return (
    <>
      <div role="status" className="sr-only">
        Carregando detalhes da viagem…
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
        Viagem não encontrada
      </h2>
      <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-ash">
        Esta viagem não está no radar ou o endereço está incorreto. Volte ao painel para ver as
        viagens monitoradas.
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
        O radar não conseguiu carregar esta viagem
      </h2>
      <p className="mt-3 max-w-lg text-sm leading-relaxed text-ash">{message}</p>
      <Button variant="outline" onClick={onRetry} className="mt-6">
        <ArrowClockwise size={14} weight="bold" aria-hidden="true" />
        Tentar novamente
      </Button>
    </div>
  )
}

function DetailContent({ detail }: { detail: TripDetail }) {
  const days = detail.daysUntilDeparture
  const countdown =
    days > 0
      ? `Faltam ${formatDaysUntil(days)}`
      : days === 0
        ? 'A viagem é hoje'
        : `Viagem ${formatDaysUntil(days)}`

  return (
    <div>
      <header className="grid gap-9 border-b-2 border-ink pb-10 lg:grid-cols-[1.12fr_1fr] lg:gap-14">
        <div>
          <p className="label flex flex-wrap items-center gap-x-2 gap-y-1 text-ash">
            <CalendarBlank size={13} aria-hidden="true" />
            <span>
              {capitalize(formatWeekday(detail.departureWeekday))}, {formatDate(detail.departureDate)}
            </span>
            <span aria-hidden="true">·</span>
            <span>{countdown}</span>
          </p>
          <h1
            aria-label={`${detail.origin.iata} para ${detail.destination.iata}`}
            className="display mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-[clamp(3rem,7vw,5.6rem)] text-ink"
          >
            <span>{detail.origin.iata}</span>
            <AirplaneTilt
              weight="fill"
              className="size-[0.5em] text-gold"
              aria-hidden="true"
            />
            <span>{detail.destination.iata}</span>
          </h1>
          <p className="mt-4 flex flex-wrap items-center gap-x-2 text-base text-ash">
            <span>{detail.origin.city}</span>
            <span aria-hidden="true">→</span>
            <span>{detail.destination.city}</span>
          </p>
          <p className="label mt-6 text-ash">
            Atualizado em {formatDateTime(detail.current.observedAt)} · Preços em BRL
          </p>
        </div>

        <div className="flex flex-col justify-end lg:pl-2">
          <p className="label text-ash">Preço atual</p>
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-3">
            <p className="display text-[clamp(2.8rem,5.4vw,4.4rem)] text-ink tabular-nums">
              {formatBRL(detail.current.priceCents)}
            </p>
            <TripStatusBadge classification={detail.classification} />
          </div>
          <h2 className="display mt-6 max-w-[18ch] text-[clamp(1.35rem,2.2vw,1.85rem)] leading-[1.05] text-ink">
            {classificationHeadline(detail.classification)}
          </h2>
          <p className="mt-3 max-w-[46ch] text-sm leading-relaxed text-ash">
            {describeDetail(detail)}
          </p>
        </div>
      </header>

      <TripStatisticsGrid detail={detail} />

      <div className="grid gap-10 py-10 lg:grid-cols-[1fr_19rem] lg:gap-14 xl:grid-cols-[1fr_21rem]">
        <PriceHistoryChart
          history={detail.history}
          statistics={detail.statistics}
          classification={detail.classification}
          windowDays={detail.windowDays}
        />
        <TripContextPanel detail={detail} className="lg:border-l lg:border-rule lg:pl-8" />
      </div>

      <section className="border-t border-rule">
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
              <p className="text-sm font-semibold text-ink">Mesma viagem, mesmo histórico.</p>
              <p className="mt-1.5 text-sm leading-relaxed text-ash">
                O preço atual é comparado só com cotações anteriores desta rota e data de ida.
              </p>
            </div>
            <div>
              <p className="text-sm font-semibold text-ink">
                Janela de {detail.windowDays} dias e mínimo de {detail.minSamples} cotações.
              </p>
              <p className="mt-1.5 text-sm leading-relaxed text-ash">
                Sem amostra suficiente, o radar admite que ainda não sabe.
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

function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1)
}

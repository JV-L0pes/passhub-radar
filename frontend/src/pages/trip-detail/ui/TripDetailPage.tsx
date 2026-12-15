import {
  AirplaneTilt,
  ArrowClockwise,
  ArrowLeft,
  CalendarBlank,
  CaretDown,
  Info,
  WarningCircle,
} from '@phosphor-icons/react'
import { useCallback } from 'react'
import { Link, useParams } from 'react-router-dom'
import { fetchTripDetail } from '@/entities/trip/api/tripApi'
import {
  classificationHeadline,
  describeDetail,
} from '@/entities/trip/lib/classification'
import type { TripDetail } from '@/entities/trip/model/types'
import { TripStatusBadge } from '@/entities/trip/ui/TripStatusBadge'
import { ApiError } from '@/shared/api/http'
import { formatBRL, formatDate, formatDaysUntil, formatWeekday } from '@/shared/lib/format'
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
    <div className="mx-auto w-full max-w-6xl px-4 pt-6 pb-4 sm:px-6 sm:pt-10 lg:px-8">
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 rounded-lg px-1 py-1 text-sm font-medium text-muted-foreground transition-colors hover:text-brand focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
      >
        <ArrowLeft size={16} weight="bold" aria-hidden="true" />
        Voltar ao radar
      </Link>

      <div className="mt-5">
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
      <div className="space-y-5" aria-hidden="true">
        <Skeleton className="h-[292px] rounded-3xl" />
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {[0, 1, 2, 3].map((item) => (
            <Skeleton key={item} className="h-[118px] rounded-2xl" />
          ))}
        </div>
        <div className="grid gap-4 lg:grid-cols-[1.55fr_1fr]">
          <Skeleton className="h-[420px] rounded-2xl" />
          <Skeleton className="h-[420px] rounded-2xl" />
        </div>
      </div>
    </>
  )
}

function NotFoundState() {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-border/80 bg-card px-6 py-16 text-center">
      <span className="flex size-12 items-center justify-center rounded-full bg-unknown-soft text-unknown-ink">
        <AirplaneTilt size={24} weight="bold" aria-hidden="true" />
      </span>
      <h2 className="mt-4 text-xl font-semibold text-foreground">Viagem não encontrada</h2>
      <p className="mt-1.5 max-w-md text-sm leading-relaxed text-muted-foreground">
        Esta viagem não está no radar ou o endereço está incorreto. Volte ao painel para ver as
        viagens monitoradas.
      </p>
    </div>
  )
}

function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center rounded-2xl border border-above-line bg-above-soft/50 px-6 py-14 text-center"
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

function DetailContent({ detail }: { detail: TripDetail }) {
  const days = detail.daysUntilDeparture
  const countdown =
    days > 0
      ? `Faltam ${formatDaysUntil(days)}`
      : days === 0
        ? 'A viagem é hoje'
        : `Viagem ${formatDaysUntil(days)}`

  return (
    <div className="space-y-4 sm:space-y-5">
      <section className="radar-rings relative overflow-hidden rounded-3xl bg-brand p-6 text-primary-foreground shadow-[0_28px_60px_-38px_rgba(7,42,50,0.9)] sm:p-8">
        <div className="grid gap-8 lg:grid-cols-[1.1fr_1fr] lg:items-end">
          <div>
            <p className="text-xs font-medium text-white/65">
              {capitalize(formatWeekday(detail.departureWeekday))}, {formatDate(detail.departureDate)}
            </p>
            <h1
              aria-label={`${detail.origin.iata} para ${detail.destination.iata}`}
              className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 font-mono text-4xl font-semibold tracking-tight text-white sm:text-5xl"
            >
              <span>{detail.origin.iata}</span>
              <AirplaneTilt
                size={26}
                weight="fill"
                className="rotate-45 text-signal"
                aria-hidden="true"
              />
              <span>{detail.destination.iata}</span>
            </h1>
            <p className="mt-2 flex flex-wrap items-center gap-x-1.5 text-base text-white/75">
              <span>{detail.origin.city}</span>
              <span aria-hidden="true">→</span>
              <span>{detail.destination.city}</span>
            </p>
            <p className="mt-5 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-medium text-white/85">
              <CalendarBlank size={14} aria-hidden="true" />
              {countdown}
            </p>
          </div>

          <div className="lg:pl-4">
            <p className="text-xs font-medium text-white/65">Preço atual</p>
            <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-2">
              <p className="text-4xl font-semibold tracking-tight text-white tabular-nums sm:text-5xl">
                {formatBRL(detail.current.priceCents)}
              </p>
              <TripStatusBadge classification={detail.classification} />
            </div>
            <h2 className="mt-4 text-lg font-semibold text-white">
              {classificationHeadline(detail.classification)}
            </h2>
            <p className="mt-1 max-w-lg text-sm leading-relaxed text-white/75">
              {describeDetail(detail)}
            </p>
          </div>
        </div>
      </section>

      <TripStatisticsGrid detail={detail} />

      <div className="grid gap-4 lg:grid-cols-[1.55fr_1fr]">
        <PriceHistoryChart
          history={detail.history}
          statistics={detail.statistics}
          classification={detail.classification}
          windowDays={detail.windowDays}
        />
        <TripContextPanel detail={detail} />
      </div>

      <section className="rounded-2xl border border-border/80 bg-card px-5 py-4 sm:px-6">
        <details className="group">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-lg py-1 text-sm font-medium text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none">
            <span className="inline-flex items-center gap-2">
              <Info size={16} className="text-brand" aria-hidden="true" />
              Como o radar calcula
            </span>
            <CaretDown
              size={16}
              className="text-muted-foreground transition-transform group-open:rotate-180"
              aria-hidden="true"
            />
          </summary>
          <div className="mt-4 grid gap-3 border-t border-border/70 pt-4 text-sm leading-relaxed text-muted-foreground sm:grid-cols-3">
            <p>
              <strong className="font-semibold text-foreground">Mesma viagem, mesmo histórico.</strong>{' '}
              O preço atual é comparado só com cotações anteriores desta rota e data de ida.
            </p>
            <p>
              <strong className="font-semibold text-foreground">
                Janela de {detail.windowDays} dias e mínimo de {detail.minSamples} cotações.
              </strong>{' '}
              Sem amostra suficiente, o radar admite que ainda não sabe.
            </p>
            <p>
              <strong className="font-semibold text-foreground">Quartis, não média.</strong> Bom
              preço é estar no quartil mais barato (até o P25); acima do normal é passar do P75.
            </p>
          </div>
        </details>
      </section>
    </div>
  )
}

function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1)
}

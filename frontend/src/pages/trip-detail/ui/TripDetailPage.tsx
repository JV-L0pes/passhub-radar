import {
  AirplaneTilt,
  ArrowClockwise,
  ArrowLeft,
  CalendarBlank,
  CaretDown,
  Clock,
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
import {
  formatBRL,
  formatDate,
  formatDateTime,
  formatDaysUntil,
  formatWeekday,
} from '@/shared/lib/format'
import { useResource } from '@/shared/lib/useResource'
import { Button } from '@/shared/ui/button'
import { Card, CardContent } from '@/shared/ui/card'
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
    <div className="mx-auto w-full max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 rounded-lg px-1 py-1 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
      >
        <ArrowLeft size={15} weight="bold" aria-hidden="true" />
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
      <div className="space-y-4 sm:space-y-5" aria-hidden="true">
        <Skeleton className="h-[268px] rounded-xl" />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[0, 1, 2, 3].map((item) => (
            <Skeleton key={item} className="h-[124px] rounded-xl" />
          ))}
        </div>
        <div className="grid gap-4 lg:grid-cols-12">
          <Skeleton className="h-[420px] rounded-xl lg:col-span-8" />
          <Skeleton className="h-[420px] rounded-xl lg:col-span-4" />
        </div>
      </div>
    </>
  )
}

function NotFoundState() {
  return (
    <Card className="[--card-spacing:0]">
      <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
        <span className="flex size-11 items-center justify-center rounded-full bg-muted text-muted-foreground">
          <AirplaneTilt size={22} weight="bold" aria-hidden="true" />
        </span>
        <h2 className="mt-4 text-base font-semibold text-foreground">Viagem não encontrada</h2>
        <p className="mt-1.5 max-w-md text-sm leading-relaxed text-muted-foreground">
          Esta viagem não está no radar ou o endereço está incorreto. Volte ao painel para ver as
          viagens monitoradas.
        </p>
      </div>
    </Card>
  )
}

function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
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
      <Card className="surface-glow [--card-spacing:--spacing(6)]">
        <CardContent>
          <div className="grid gap-8 lg:grid-cols-[1.15fr_1fr] lg:items-end">
            <div>
              <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
                <CalendarBlank size={14} aria-hidden="true" />
                <span>
                  {capitalize(formatWeekday(detail.departureWeekday))},{' '}
                  {formatDate(detail.departureDate)}
                </span>
                <span className="text-muted-foreground/50" aria-hidden="true">
                  ·
                </span>
                <span>{countdown}</span>
              </p>
              <h1
                aria-label={`${detail.origin.iata} para ${detail.destination.iata}`}
                className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 font-mono text-4xl font-semibold tracking-tight text-foreground sm:text-5xl"
              >
                <span>{detail.origin.iata}</span>
                <AirplaneTilt
                  size={24}
                  weight="fill"
                  className="rotate-45 text-signal"
                  aria-hidden="true"
                />
                <span>{detail.destination.iata}</span>
              </h1>
              <p className="mt-2 flex flex-wrap items-center gap-x-1.5 text-sm text-muted-foreground sm:text-base">
                <span>{detail.origin.city}</span>
                <span aria-hidden="true">→</span>
                <span>{detail.destination.city}</span>
              </p>
              <div className="mt-5 flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-muted/40 px-2.5 py-1">
                  <Clock size={12} aria-hidden="true" />
                  Atualizado em {formatDateTime(detail.current.observedAt)}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-muted/40 px-2.5 py-1">
                  Preços em BRL
                </span>
              </div>
            </div>

            <div className="lg:border-l lg:border-border/70 lg:pl-8">
              <p className="text-xs font-medium text-muted-foreground">Preço atual</p>
              <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-2">
                <p className="text-4xl font-semibold tracking-tight text-foreground tabular-nums sm:text-5xl">
                  {formatBRL(detail.current.priceCents)}
                </p>
                <TripStatusBadge classification={detail.classification} />
              </div>
              <h2 className="mt-4 text-base font-semibold text-foreground sm:text-lg">
                {classificationHeadline(detail.classification)}
              </h2>
              <p className="mt-1 max-w-lg text-sm leading-relaxed text-muted-foreground">
                {describeDetail(detail)}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <TripStatisticsGrid detail={detail} />

      <div className="grid gap-4 lg:grid-cols-12">
        <PriceHistoryChart
          history={detail.history}
          statistics={detail.statistics}
          classification={detail.classification}
          windowDays={detail.windowDays}
          className="lg:col-span-8"
        />
        <TripContextPanel detail={detail} className="lg:col-span-4" />
      </div>

      <Card className="[--card-spacing:0]">
        <details className="group">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-sm font-medium text-foreground focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none">
            <span className="inline-flex items-center gap-2">
              <Info size={15} className="text-signal" aria-hidden="true" />
              Como o radar calcula
            </span>
            <CaretDown
              size={15}
              className="text-muted-foreground transition-transform group-open:rotate-180"
              aria-hidden="true"
            />
          </summary>
          <div className="grid gap-5 border-t border-border/70 px-5 py-5 text-sm leading-relaxed text-muted-foreground sm:grid-cols-3">
            <div>
              <p className="text-xs font-medium text-foreground">Mesma viagem, mesmo histórico.</p>
              <p className="mt-1 text-xs leading-relaxed">
                O preço atual é comparado só com cotações anteriores desta rota e data de ida.
              </p>
            </div>
            <div>
              <p className="text-xs font-medium text-foreground">
                Janela de {detail.windowDays} dias e mínimo de {detail.minSamples} cotações.
              </p>
              <p className="mt-1 text-xs leading-relaxed">
                Sem amostra suficiente, o radar admite que ainda não sabe.
              </p>
            </div>
            <div>
              <p className="text-xs font-medium text-foreground">Quartis, não média.</p>
              <p className="mt-1 text-xs leading-relaxed">
                Bom preço é estar no quartil mais barato (até o P25); acima do normal é passar do
                P75.
              </p>
            </div>
          </div>
        </details>
      </Card>
    </div>
  )
}

function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1)
}

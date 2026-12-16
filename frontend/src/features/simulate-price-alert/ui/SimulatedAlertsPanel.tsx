import { ArrowUpRight } from '@phosphor-icons/react'
import { Link } from 'react-router-dom'
import { cn } from 'cn'
import type { RouteRadarSummary } from '@/entities/route/model/types'
import { formatBRL, formatPercent } from '@/shared/lib/format'
import { Button } from '@/shared/ui/button'
import { simulatePriceAlert } from '../model/alertSimulation'
import { useSavedAlerts, type SavedAlert } from '../model/savedAlerts'

interface AlertRow {
  alert: SavedAlert
  route: RouteRadarSummary
  wouldTriggerNow: boolean
  gapCents: number
  gapPercent: number
}

interface SimulatedAlertsPanelProps {
  routes: RouteRadarSummary[]
  className?: string
}

export function SimulatedAlertsPanel({ routes, className }: SimulatedAlertsPanelProps) {
  const { alerts, removeAlert } = useSavedAlerts()
  const rows: AlertRow[] = []

  for (const alert of alerts) {
    const route = routes.find((item) => item.routeId === alert.routeId)
    if (!route) {
      continue
    }
    const simulation = simulatePriceAlert(
      route.history,
      route.currentPriceCents,
      alert.targetCents,
    )
    rows.push({
      alert,
      route,
      wouldTriggerNow: simulation.wouldTriggerNow,
      gapCents: simulation.gapToTargetCents,
      gapPercent: simulation.gapPercent,
    })
  }

  if (rows.length === 0) {
    return null
  }

  return (
    <section
      aria-labelledby="simulated-alerts-title"
      className={cn('border-t-2 border-ink pt-5', className)}
    >
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
        <div>
          <p className="label text-ash">Alertas</p>
          <h2
            id="simulated-alerts-title"
            className="display mt-3 text-[clamp(1.9rem,3.4vw,2.8rem)] text-ink"
          >
            Alertas simulados
          </h2>
          <p className="mt-2 max-w-[62ch] text-sm leading-relaxed text-ash">
            Alvos salvos neste navegador e como o preço atual de cada rota se compara a eles.
          </p>
        </div>
        <p className="label text-ash">
          {rows.length} {rows.length === 1 ? 'alerta salvo' : 'alertas salvos'}
        </p>
      </div>

      <ul className="mt-6 border-t border-rule">
        {rows.map(({ alert, route, wouldTriggerNow, gapCents, gapPercent }) => (
          <li
            key={alert.routeId}
            className="grid gap-4 border-b border-rule py-5 sm:grid-cols-[minmax(0,1fr)_10rem_auto] sm:items-center sm:gap-8"
          >
            <div className="min-w-0">
              <Link
                to={`/rotas/${route.routeId}`}
                className="group inline-flex items-center gap-1.5 font-mono text-[11px] font-medium tracking-[0.08em] text-ink uppercase hover:text-gold"
              >
                <span>{route.origin.iata}</span>
                <span className="text-ash" aria-hidden="true">
                  →
                </span>
                <span>{route.destination.iata}</span>
                <ArrowUpRight
                  size={13}
                  weight="bold"
                  className="text-ash transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden="true"
                />
              </Link>
              <p className="mt-1.5 flex flex-wrap items-center gap-x-1 text-xs text-ash">
                <span>{route.origin.city}</span>
                <span aria-hidden="true">→</span>
                <span>{route.destination.city}</span>
              </p>
            </div>

            <div>
              <p className="label text-ash">Alvo</p>
              <p className="mt-1 text-sm font-semibold tracking-[-0.01em] text-ink tabular-nums">
                {formatBRL(alert.targetCents)}
              </p>
              <p className="mt-0.5 text-xs text-ash">
                atual {formatBRL(route.currentPriceCents)}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 sm:justify-end">
              {wouldTriggerNow ? (
                <span className="label inline-flex border border-good-line bg-good-soft px-1.5 py-1 text-[0.58rem] leading-none text-good-ink">
                  Dispararia agora
                </span>
              ) : (
                <p className="text-right text-xs leading-relaxed text-ash">
                  Faltam{' '}
                  <span className="font-semibold text-ink tabular-nums">
                    {formatBRL(gapCents)}
                  </span>{' '}
                  <span className="font-mono text-[10px] tracking-[0.04em]">
                    ({formatPercent(gapPercent)})
                  </span>
                </p>
              )}
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => removeAlert(alert.routeId)}
                aria-label={`Remover alerta de ${route.origin.iata} para ${route.destination.iata}`}
              >
                Remover
              </Button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}

import { cn } from 'cn'
import type { RadarInsights } from '@/entities/route/model/types'
import { formatBRL } from '@/shared/lib/format'

interface AirlineMatrixProps {
  insights: RadarInsights
  className?: string
}

function airlineColumns(insights: RadarInsights): string[] {
  const routesByAirline = new Map<string, number>()
  for (const route of insights.routeAirlines) {
    for (const airline of route.airlines) {
      routesByAirline.set(airline.airline, (routesByAirline.get(airline.airline) ?? 0) + 1)
    }
  }
  return [...routesByAirline.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([airline]) => airline)
}

export function AirlineMatrix({ insights, className }: AirlineMatrixProps) {
  const columns = airlineColumns(insights)

  return (
    <section
      aria-labelledby="airline-matrix-title"
      className={cn('min-w-0 border-t-2 border-ink pt-5', className)}
    >
      <p className="label text-ash">03 — Companhias</p>
      <h2
        id="airline-matrix-title"
        className="display mt-3 text-[clamp(1.9rem,3.4vw,2.8rem)] text-ink"
      >
        Companhias por rota
      </h2>
      <p className="mt-2 max-w-[58ch] text-sm leading-relaxed text-ash">
        Preço médio das ofertas de cada companhia nos 90 dias. O destaque é a companhia que
        ofereceu o menor preço com mais frequência na rota.
      </p>

      <div className="mt-6 overflow-x-auto">
        <table className="w-full min-w-[620px] border-collapse text-left">
          <thead>
            <tr className="border-b border-ink">
              <th scope="col" className="label py-3 pr-4 text-ash">
                Rota
              </th>
              {columns.map((airline) => (
                <th
                  key={airline}
                  scope="col"
                  className="label px-3 py-3 text-right whitespace-nowrap text-ash"
                >
                  {airline}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {insights.routeAirlines.map((route) => (
              <tr key={route.routeId} className="border-b border-rule">
                <th
                  scope="row"
                  className="py-4 pr-4 text-left align-middle font-normal whitespace-nowrap"
                >
                  <span className="font-mono text-[11px] font-medium tracking-[0.08em] text-ink uppercase">
                    {route.originIata} → {route.destinationIata}
                  </span>
                </th>
                {columns.map((airlineName) => {
                  const stats = route.airlines.find((airline) => airline.airline === airlineName)
                  return (
                    <td
                      key={airlineName}
                      className={cn(
                        'px-3 py-4 text-right align-middle',
                        stats?.cheapest && 'bg-good-soft',
                      )}
                    >
                      {stats ? (
                        <>
                          <p
                            className={cn(
                              'text-sm font-semibold tracking-[-0.01em] tabular-nums',
                              stats.cheapest ? 'text-good-ink' : 'text-ink',
                            )}
                          >
                            {formatBRL(stats.averagePriceCents)}
                          </p>
                          <p className="label mt-1 text-[0.52rem] text-ash">
                            {stats.cheapest ? 'mais barata · ' : ''}
                            {stats.cheapestDays}× menor
                          </p>
                        </>
                      ) : (
                        <span className="text-sm text-ash">—</span>
                      )}
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="label mt-4 text-ash">
        “{`× menor`}” = número de dias em que a companhia teve a oferta mais barata da rota
      </p>
    </section>
  )
}

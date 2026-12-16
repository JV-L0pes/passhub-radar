import { useId } from 'react'
import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceArea,
  ReferenceDot,
  ReferenceLine,
  XAxis,
  YAxis,
} from 'recharts'
import { classificationTone, type StatusTone } from '@/entities/trip/lib/classification'
import type { Classification, PricePoint, RadarStatistics } from '@/entities/trip/model/types'
import { formatBRL, formatBRLCompact, formatChartDate } from '@/shared/lib/format'
import { Card, CardContent } from '@/shared/ui/card'
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from '@/shared/ui/chart'

const DOT_COLORS: Record<StatusTone, string> = {
  good: '#34d399',
  normal: '#60a5fa',
  above: '#f87171',
  unknown: '#a1a1aa',
}

const chartConfig = {
  price: { label: 'Preço cobrado', color: '#5eead4' },
} satisfies ChartConfig

interface PriceHistoryChartProps {
  history: PricePoint[]
  statistics: RadarStatistics | null
  classification: Classification
  windowDays: number
  className?: string
}

export function PriceHistoryChart({
  history,
  statistics,
  classification,
  windowDays,
  className,
}: PriceHistoryChartProps) {
  const gradientId = useId().replace(/:/g, '')
  const data = history.map((point) => ({
    timestamp: new Date(point.observedAt).getTime(),
    price: point.priceCents / 100,
  }))
  const latest = data[data.length - 1]
  const tone = classificationTone(classification)
  const prices = data.map((point) => point.price)
  const bandLow = statistics ? statistics.lowerBandCents / 100 : null
  const bandHigh = statistics ? statistics.upperBandCents / 100 : null
  const typical = statistics ? statistics.typicalPriceCents / 100 : null

  const bounds = [
    ...prices,
    ...(bandLow != null ? [bandLow] : []),
    ...(bandHigh != null ? [bandHigh] : []),
  ]
  const min = Math.min(...bounds)
  const max = Math.max(...bounds)
  const padding = Math.max((max - min) * 0.12, max * 0.02, 1)
  const yDomain: [number, number] = [Math.floor(min - padding), Math.ceil(max + padding)]

  return (
    <section aria-labelledby="price-history-title" className={className}>
      <Card className="h-full [--card-spacing:--spacing(5)]">
        <CardContent className="flex h-full flex-col">
          <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
            <div>
              <h2 id="price-history-title" className="text-sm font-semibold text-foreground">
                Histórico de preços
              </h2>
              <p className="mt-1 text-xs text-muted-foreground">
                Coletas diárias dos últimos {windowDays} dias de cotações desta viagem.
              </p>
            </div>
            <ul
              className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] text-muted-foreground"
              aria-label="Legenda do gráfico"
            >
              <li className="inline-flex items-center gap-1.5">
                <span className="h-0.5 w-4 rounded-full bg-signal-ink" aria-hidden="true" />
                Preço cobrado
              </li>
              {bandLow != null && bandHigh != null && (
                <li className="inline-flex items-center gap-1.5">
                  <span
                    className="h-2.5 w-4 rounded-sm border border-signal-line bg-signal-soft"
                    aria-hidden="true"
                  />
                  Faixa típica
                </li>
              )}
              <li className="inline-flex items-center gap-1.5">
                <span
                  className="size-2.5 rounded-full"
                  style={{ backgroundColor: DOT_COLORS[tone] }}
                  aria-hidden="true"
                />
                Preço atual
              </li>
            </ul>
          </div>

          <figure className="mt-4 flex-1">
            <ChartContainer
              config={chartConfig}
              className="aspect-auto h-[280px] w-full sm:h-[320px]"
            >
              <AreaChart
                data={data}
                margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
                accessibilityLayer
              >
                <defs>
                  <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#2dd4bf" stopOpacity={0.22} />
                    <stop offset="100%" stopColor="#2dd4bf" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  vertical={false}
                  stroke="rgba(255,255,255,0.07)"
                  strokeDasharray="3 4"
                />
                <XAxis
                  dataKey="timestamp"
                  type="number"
                  scale="time"
                  domain={['dataMin', 'dataMax']}
                  tickFormatter={(value) =>
                    formatChartDate(new Date(Number(value)).toISOString())
                  }
                  tickLine={false}
                  axisLine={false}
                  tickMargin={10}
                  minTickGap={40}
                  tick={{ fontSize: 11 }}
                />
                <YAxis
                  width={58}
                  tickFormatter={(value) => formatBRLCompact(Number(value) * 100)}
                  tickLine={false}
                  axisLine={false}
                  tickMargin={4}
                  domain={yDomain}
                  tickCount={5}
                  tick={{ fontSize: 11 }}
                />
                {bandLow != null && bandHigh != null && (
                  <ReferenceArea
                    y1={bandLow}
                    y2={bandHigh}
                    fill="#2dd4bf"
                    fillOpacity={0.07}
                    stroke="none"
                    ifOverflow="extendDomain"
                  />
                )}
                {typical != null && (
                  <ReferenceLine
                    y={typical}
                    stroke="#8d979e"
                    strokeDasharray="4 5"
                    strokeOpacity={0.6}
                  />
                )}
                <ChartTooltip
                  cursor={{ stroke: 'rgba(255,255,255,0.16)', strokeDasharray: '3 3' }}
                  content={
                    <ChartTooltipContent
                      indicator="line"
                      labelFormatter={(_, payload) => {
                        const timestamp = payload?.[0]?.payload?.timestamp
                        if (!timestamp) {
                          return ''
                        }
                        return new Intl.DateTimeFormat('pt-BR', {
                          day: '2-digit',
                          month: 'long',
                          year: 'numeric',
                          timeZone: 'America/Sao_Paulo',
                        }).format(new Date(Number(timestamp)))
                      }}
                      formatter={(value) => (
                        <span className="font-mono font-semibold text-foreground">
                          {formatBRL(Math.round(Number(value) * 100))}
                        </span>
                      )}
                    />
                  }
                />
                <Area
                  type="monotone"
                  dataKey="price"
                  stroke="#5eead4"
                  strokeWidth={2}
                  fill={`url(#${gradientId})`}
                  dot={false}
                  activeDot={{ r: 4, fill: '#5eead4', stroke: '#101214', strokeWidth: 2 }}
                  isAnimationActive={false}
                />
                {latest && (
                  <ReferenceDot
                    x={latest.timestamp}
                    y={latest.price}
                    r={5}
                    fill={DOT_COLORS[tone]}
                    stroke="#101214"
                    strokeWidth={2.5}
                    ifOverflow="extendDomain"
                  />
                )}
              </AreaChart>
            </ChartContainer>
            <figcaption className="sr-only">
              {statistics
                ? `Histórico de preços dos últimos ${windowDays} dias: ${history.length} cotações, preço típico de ${formatBRL(statistics.typicalPriceCents)}, faixa típica de ${formatBRL(statistics.lowerBandCents)} a ${formatBRL(statistics.upperBandCents)} e preço atual de ${formatBRL(history[history.length - 1]?.priceCents ?? 0)}.`
                : `Histórico de preços dos últimos ${windowDays} dias: ${history.length} cotações registradas. Ainda não há cotações suficientes para calcular a faixa típica.`}
            </figcaption>
          </figure>
        </CardContent>
      </Card>
    </section>
  )
}

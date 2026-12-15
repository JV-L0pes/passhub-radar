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
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from '@/shared/ui/chart'

const DOT_COLORS: Record<StatusTone, string> = {
  good: '#109460',
  normal: '#2f80c0',
  above: '#d0442f',
  unknown: '#7a8c94',
}

const chartConfig = {
  price: { label: 'Preço cobrado', color: '#0b3b45' },
} satisfies ChartConfig

interface PriceHistoryChartProps {
  history: PricePoint[]
  statistics: RadarStatistics | null
  classification: Classification
  windowDays: number
}

export function PriceHistoryChart({
  history,
  statistics,
  classification,
  windowDays,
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
    <section
      aria-labelledby="price-history-title"
      className="rounded-2xl border border-border/80 bg-card p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
        <div>
          <h2 id="price-history-title" className="text-base font-semibold text-foreground">
            Histórico de preços
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Coletas diárias dos últimos {windowDays} dias de cotações desta viagem.
          </p>
        </div>
        <ul
          className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-muted-foreground"
          aria-label="Legenda do gráfico"
        >
          <li className="inline-flex items-center gap-1.5">
            <span className="h-0.5 w-4 rounded-full bg-brand" aria-hidden="true" />
            Preço cobrado
          </li>
          {bandLow != null && bandHigh != null && (
            <li className="inline-flex items-center gap-1.5">
              <span
                className="h-2.5 w-4 rounded-sm border border-brand-mist bg-brand-mist"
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

      <figure className="mt-5">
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
                <stop offset="0%" stopColor="#0e7a6b" stopOpacity={0.2} />
                <stop offset="100%" stopColor="#0e7a6b" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} stroke="var(--color-border)" strokeDasharray="3 4" />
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
              tickMargin={9}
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
                fill="#dcebe7"
                fillOpacity={0.75}
                stroke="none"
                ifOverflow="extendDomain"
              />
            )}
            {typical != null && (
              <ReferenceLine
                y={typical}
                stroke="#4b6470"
                strokeDasharray="4 5"
                strokeOpacity={0.55}
              />
            )}
            <ChartTooltip
              cursor={{ stroke: 'var(--color-border)', strokeDasharray: '3 3' }}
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
              stroke="#0b3b45"
              strokeWidth={2.5}
              fill={`url(#${gradientId})`}
              dot={false}
              activeDot={{ r: 4, fill: '#0b3b45', stroke: '#ffffff', strokeWidth: 2 }}
              isAnimationActive={false}
            />
            {latest && (
              <ReferenceDot
                x={latest.timestamp}
                y={latest.price}
                r={5}
                fill={DOT_COLORS[tone]}
                stroke="#ffffff"
                strokeWidth={2}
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
    </section>
  )
}

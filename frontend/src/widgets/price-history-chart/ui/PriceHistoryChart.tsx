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
import { cn } from 'cn'
import { classificationTone } from '@/entities/route/lib/classification'
import type { Classification, DailyPrice, RadarStatistics } from '@/entities/route/model/types'
import {
  formatBRL,
  formatBRLCompact,
  formatDate,
  formatDayMonth,
  parseCalendarDate,
} from '@/shared/lib/format'
import { useTheme, type Theme } from '@/shared/lib/theme'
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from '@/shared/ui/chart'

interface ChartPalette {
  ink: string
  paper: string
  ash: string
  rule: string
  gold: string
  brick: string
}

const PALETTES: Record<Theme, ChartPalette> = {
  light: {
    ink: '#0d0d0c',
    paper: '#fbfbf9',
    ash: '#75736d',
    rule: '#dfddd6',
    gold: '#8a6b00',
    brick: '#a33a2b',
  },
  dark: {
    ink: '#f4f3ef',
    paper: '#0d0d0c',
    ash: '#918e86',
    rule: '#2b2b27',
    gold: '#f3ca4d',
    brick: '#e58a7c',
  },
}

function markerColor(tone: ReturnType<typeof classificationTone>, palette: ChartPalette): string {
  if (tone === 'good') return palette.gold
  if (tone === 'above') return palette.brick
  if (tone === 'normal') return palette.ink
  return palette.ash
}

interface SquareMarkerProps {
  cx?: number
  cy?: number
  fill?: string
  stroke?: string
}

function SquareMarker({ cx, cy, fill, stroke }: SquareMarkerProps) {
  if (cx == null || cy == null || !fill) {
    return null
  }
  return (
    <rect
      x={cx - 4.5}
      y={cy - 4.5}
      width={9}
      height={9}
      fill={fill}
      stroke={stroke ?? 'none'}
      strokeWidth={2}
    />
  )
}

interface PriceHistoryChartProps {
  history: DailyPrice[]
  statistics: RadarStatistics | null
  classification: Classification
  windowDays: number
  targetCents?: number | null
  className?: string
}

export function PriceHistoryChart({
  history,
  statistics,
  classification,
  windowDays,
  targetCents = null,
  className,
}: PriceHistoryChartProps) {
  const theme = useTheme()
  const palette = PALETTES[theme]
  const gradientId = useId().replace(/:/g, '')
  const data = history.map((day) => ({
    timestamp: parseCalendarDate(day.date)?.getTime() ?? 0,
    date: day.date,
    price: day.priceCents / 100,
  }))
  const latest = data[data.length - 1]
  const tone = classificationTone(classification)
  const prices = data.map((point) => point.price)
  const bandLow = statistics ? statistics.lowerBandCents / 100 : null
  const bandHigh = statistics ? statistics.upperBandCents / 100 : null
  const typical = statistics ? statistics.typicalPriceCents / 100 : null
  const target = targetCents != null && targetCents > 0 ? targetCents / 100 : null

  const bounds = [
    ...prices,
    ...(bandLow != null ? [bandLow] : []),
    ...(bandHigh != null ? [bandHigh] : []),
    ...(target != null ? [target] : []),
  ]
  const min = Math.min(...bounds)
  const max = Math.max(...bounds)
  const padding = Math.max((max - min) * 0.12, max * 0.02, 1)
  const yDomain: [number, number] = [Math.floor(min - padding), Math.ceil(max + padding)]

  const chartConfig = {
    price: { label: 'Menor preço do dia', color: palette.ink },
  } satisfies ChartConfig

  return (
    <section aria-labelledby="price-history-title" className={cn(className)}>
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
        <div>
          <h2
            id="price-history-title"
            className="display text-[clamp(1.5rem,2.2vw,1.9rem)] text-ink"
          >
            Histórico de preços
          </h2>
          <p className="mt-2 text-sm text-ash">
            Menor preço de cada dia nos últimos {windowDays} dias de cotações desta rota.
          </p>
        </div>
        <ul
          className="label flex flex-wrap items-center gap-x-5 gap-y-2 text-ash"
          aria-label="Legenda do gráfico"
        >
          <li className="inline-flex items-center gap-2">
            <span className="h-px w-4 bg-ink" aria-hidden="true" />
            Menor preço do dia
          </li>
          {bandLow != null && bandHigh != null && (
            <li className="inline-flex items-center gap-2">
              <span
                className="h-2 w-4 border border-rule bg-[var(--ink-soft)]"
                aria-hidden="true"
              />
              Faixa típica
            </li>
          )}
          <li className="inline-flex items-center gap-2">
            <span
              className="size-1.5"
              style={{ backgroundColor: markerColor(tone, palette) }}
              aria-hidden="true"
            />
            Preço atual
          </li>
          {target != null && (
            <li className="inline-flex items-center gap-2">
              <span
                className="w-4 border-t border-dashed"
                style={{ borderColor: palette.gold }}
                aria-hidden="true"
              />
              Alvo do alerta
            </li>
          )}
        </ul>
      </div>

      <figure className="mt-6">
        <ChartContainer
          config={chartConfig}
          className="aspect-auto h-[280px] w-full sm:h-[320px]"
        >
          <AreaChart
            data={data}
            margin={{ top: 10, right: 8, left: 0, bottom: 0 }}
            accessibilityLayer
          >
            <defs>
              <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={palette.ink} stopOpacity={0.14} />
                <stop offset="100%" stopColor={palette.ink} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} stroke={palette.rule} strokeDasharray="3 4" />
            <XAxis
              dataKey="timestamp"
              type="number"
              scale="time"
              domain={['dataMin', 'dataMax']}
              tickFormatter={(value) =>
                formatDayMonth(new Date(Number(value)).toISOString().slice(0, 10))
              }
              tickLine={false}
              axisLine={false}
              tickMargin={10}
              minTickGap={40}
              tick={{ fontSize: 10.5, fill: palette.ash }}
            />
            <YAxis
              width={58}
              tickFormatter={(value) => formatBRLCompact(Number(value) * 100)}
              tickLine={false}
              axisLine={false}
              tickMargin={4}
              domain={yDomain}
              tickCount={5}
              tick={{ fontSize: 10.5, fill: palette.ash }}
            />
            {bandLow != null && bandHigh != null && (
              <ReferenceArea
                y1={bandLow}
                y2={bandHigh}
                fill={palette.ink}
                fillOpacity={0.06}
                stroke="none"
                ifOverflow="extendDomain"
              />
            )}
            {typical != null && (
              <ReferenceLine
                y={typical}
                stroke={palette.ash}
                strokeDasharray="4 5"
                strokeOpacity={0.75}
              />
            )}
            {target != null && (
              <ReferenceLine
                y={target}
                stroke={palette.gold}
                strokeDasharray="6 4"
                strokeWidth={1.5}
                ifOverflow="extendDomain"
              />
            )}
            <ChartTooltip
              cursor={{ stroke: palette.rule, strokeDasharray: '3 3' }}
              content={
                <ChartTooltipContent
                  indicator="line"
                  className="border border-ink bg-background text-foreground shadow-none"
                  labelFormatter={(_, payload) => {
                    const date = payload?.[0]?.payload?.date
                    return typeof date === 'string' ? formatDate(date) : ''
                  }}
                  formatter={(value) => (
                    <span className="font-mono text-[11px] font-medium text-foreground">
                      {formatBRL(Math.round(Number(value) * 100))}
                    </span>
                  )}
                />
              }
            />
            <Area
              type="monotone"
              dataKey="price"
              stroke={palette.ink}
              strokeWidth={1.8}
              fill={`url(#${gradientId})`}
              dot={false}
              activeDot={{ r: 3.5, fill: palette.ink, stroke: palette.paper, strokeWidth: 2 }}
              isAnimationActive={false}
            />
            {latest && (
              <ReferenceDot
                x={latest.timestamp}
                y={latest.price}
                r={4.5}
                fill={markerColor(tone, palette)}
                stroke={palette.paper}
                strokeWidth={2}
                shape={<SquareMarker />}
                ifOverflow="extendDomain"
              />
            )}
          </AreaChart>
        </ChartContainer>
        <figcaption className="sr-only">
          {statistics
            ? `Histórico de preços dos últimos ${windowDays} dias: ${history.length} dias, preço típico de ${formatBRL(statistics.typicalPriceCents)}, faixa típica de ${formatBRL(statistics.lowerBandCents)} a ${formatBRL(statistics.upperBandCents)} e menor preço atual de ${formatBRL(history[history.length - 1]?.priceCents ?? 0)}.`
            : `Histórico de preços dos últimos ${windowDays} dias: ${history.length} dias registrados. Ainda não há dias suficientes para calcular a faixa típica.`}
          {target != null
            ? ` Alvo do alerta simulado: ${formatBRL(targetCents ?? 0)}.`
            : ''}
        </figcaption>
      </figure>
    </section>
  )
}

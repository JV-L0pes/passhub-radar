import { cn } from 'cn'
import type { WeekdayIndex } from '@/entities/route/model/types'

const WEEKDAY_SHORT: Record<string, string> = {
  MONDAY: 'seg',
  TUESDAY: 'ter',
  WEDNESDAY: 'qua',
  THURSDAY: 'qui',
  FRIDAY: 'sex',
  SATURDAY: 'sáb',
  SUNDAY: 'dom',
}

const WEEKDAY_FULL: Record<string, string> = {
  MONDAY: 'segunda-feira',
  TUESDAY: 'terça-feira',
  WEDNESDAY: 'quarta-feira',
  THURSDAY: 'quinta-feira',
  FRIDAY: 'sexta-feira',
  SATURDAY: 'sábado',
  SUNDAY: 'domingo',
}

function formatIndex(value: number): string {
  return value.toFixed(1).replace('.', ',')
}

interface WeekdayPatternProps {
  pattern: WeekdayIndex[]
  className?: string
}

export function WeekdayPattern({ pattern, className }: WeekdayPatternProps) {
  const maxDeviation = Math.max(
    ...pattern.map((day) => Math.abs(day.indexPercent - 100)),
    1,
  )

  return (
    <section
      aria-labelledby="weekday-pattern-title"
      className={cn('min-w-0 border-t-2 border-ink pt-5', className)}
    >
      <p className="label text-ash">04 — Semana</p>
      <h2
        id="weekday-pattern-title"
        className="display mt-3 text-[clamp(1.9rem,3.4vw,2.8rem)] text-ink"
      >
        Quando os preços sobem
      </h2>
      <p className="mt-2 max-w-[48ch] text-sm leading-relaxed text-ash">
        Índice do menor preço diário por dia da semana da coleta, normalizado por rota (100 = média
        da rota).
      </p>

      <div className="mt-8" role="img" aria-label="Índice do menor preço por dia da semana da coleta">
        <div className="relative h-44 sm:h-48">
          <div
            className="absolute inset-x-0 top-1/2 border-t border-dashed border-rule"
            aria-hidden="true"
          />
          <div className="absolute inset-0 grid grid-cols-7 gap-2 sm:gap-3">
            {pattern.map((day) => {
              const delta = day.indexPercent - 100
              const above = delta > 0
              const magnitude = Math.min(Math.abs(delta) / maxDeviation, 1)
              const barHeight = `${Math.max(magnitude * 40, 2)}%`
              return (
                <div key={day.weekday} className="relative h-full">
                  {above ? (
                    <>
                      <div
                        className="absolute inset-x-0 bottom-1/2 mx-auto w-full max-w-7 bg-brick"
                        style={{ height: barHeight }}
                      />
                      <span
                        className="label absolute inset-x-0 text-center text-[0.55rem] text-brick tabular-nums"
                        style={{ bottom: `calc(50% + ${barHeight} + 6px)` }}
                      >
                        {formatIndex(day.indexPercent)}
                      </span>
                    </>
                  ) : (
                    <>
                      <div
                        className="absolute inset-x-0 top-1/2 mx-auto w-full max-w-7 bg-ink"
                        style={{ height: barHeight }}
                      />
                      <span
                        className="label absolute inset-x-0 text-center text-[0.55rem] text-ash tabular-nums"
                        style={{ top: `calc(50% + ${barHeight} + 6px)` }}
                      >
                        {formatIndex(day.indexPercent)}
                      </span>
                    </>
                  )}
                </div>
              )
            })}
          </div>
        </div>
        <div className="mt-3 grid grid-cols-7 gap-2 border-t border-rule pt-3 sm:gap-3">
          {pattern.map((day) => (
            <p
              key={day.weekday}
              className="label text-center text-ash"
              title={WEEKDAY_FULL[day.weekday]}
            >
              {WEEKDAY_SHORT[day.weekday] ?? day.weekday}
            </p>
          ))}
        </div>
      </div>

      <p className="mt-5 max-w-[48ch] text-xs leading-relaxed text-ash">
        Acima de 100: dias de coleta em que o menor preço ficou, em média, mais caro que a média
        da rota. Abaixo de 100: mais barato.
      </p>
    </section>
  )
}

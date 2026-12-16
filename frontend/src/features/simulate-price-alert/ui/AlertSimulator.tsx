import { cn } from 'cn'
import type { RouteRadarDetail } from '@/entities/route/model/types'
import { formatBRL, formatDate, formatPercent } from '@/shared/lib/format'
import { Button } from '@/shared/ui/button'
import { Input } from '@/shared/ui/input'
import type { AlertEvidence, AlertSimulation } from '../model/alertSimulation'

const EVIDENCE_STYLES: Record<AlertEvidence, { panel: string; badge: string }> = {
  triggered: {
    panel: 'border-good-line bg-good-soft',
    badge: 'border-good-line bg-good-soft text-good-ink',
  },
  seen: {
    panel: 'border-rule bg-[var(--ink-soft)]',
    badge: 'border-ink-line text-ink',
  },
  never: {
    panel: 'border-ash-line bg-ash-soft',
    badge: 'border-ash-line text-ash',
  },
}

const EVIDENCE_LABEL: Record<AlertEvidence, string> = {
  triggered: 'Dispararia hoje',
  seen: 'Já apareceu no histórico',
  never: 'Nunca apareceu no período',
}

const EVIDENCE_HEADLINE: Record<AlertEvidence, string> = {
  triggered: 'O preço atual já está no seu alvo',
  seen: 'O preço já chegou ao seu alvo',
  never: 'O preço ainda não chegou ao seu alvo',
}

function describeSimulation(simulation: AlertSimulation): string {
  const target = formatBRL(simulation.targetCents)
  const current = formatBRL(simulation.currentPriceCents)

  if (simulation.wouldTriggerNow) {
    if (simulation.gapToTargetCents === 0) {
      return `Com o preço atual de ${current}, o alerta dispararia agora: ele está exatamente no alvo de ${target}.`
    }
    return `Com o preço atual de ${current}, o alerta dispararia agora: ele está ${formatBRL(Math.abs(simulation.gapToTargetCents))} abaixo do alvo de ${target}.`
  }

  if (simulation.evaluatedDays === 0) {
    return `Ainda não há dias anteriores para comparar com o alvo de ${target}.`
  }

  const gap = `${formatBRL(simulation.gapToTargetCents)} (${formatPercent(simulation.gapPercent)})`
  const days = `${simulation.daysAtOrBelow} ${simulation.daysAtOrBelow === 1 ? 'dia' : 'dias'}`

  if (simulation.evidence === 'seen' && simulation.lastReachedDate) {
    return `Nos ${simulation.evaluatedDays} dias anteriores, o menor preço diário ficou igual ou abaixo de ${target} em ${days} (${simulation.sharePercent}%). A última vez foi em ${formatDate(simulation.lastReachedDate)}. Hoje, faltam ${gap} para o preço atual de ${current} chegar ao alvo.`
  }

  return `Nenhum dos ${simulation.evaluatedDays} dias anteriores teve o menor preço diário igual ou abaixo de ${target}. O menor preço do período foi de ${formatBRL(simulation.lowestPreviousCents ?? 0)}. Hoje, faltam ${gap} para o preço atual de ${current} chegar ao alvo.`
}

function PresetButton({
  label,
  cents,
  onSelect,
}: {
  label: string
  cents: number
  onSelect: (cents: number) => void
}) {
  return (
    <Button type="button" variant="outline" size="sm" onClick={() => onSelect(cents)}>
      {label} · {formatBRL(cents)}
    </Button>
  )
}

interface AlertSimulatorProps {
  detail: RouteRadarDetail
  targetInput: string
  targetCents: number | null
  simulation: AlertSimulation | null
  savedTargetCents: number | null
  onTargetInputChange: (value: string) => void
  onPreset: (cents: number) => void
  onSave: () => void
  onRemove: () => void
  className?: string
}

export function AlertSimulator({
  detail,
  targetInput,
  targetCents,
  simulation,
  savedTargetCents,
  onTargetInputChange,
  onPreset,
  onSave,
  onRemove,
  className,
}: AlertSimulatorProps) {
  const stats = detail.statistics
  const savedSameTarget = savedTargetCents != null && savedTargetCents === targetCents

  return (
    <section
      aria-label="Alerta simulado"
      className={cn('border-t-2 border-ink pt-5', className)}
    >
      <p className="label text-ash">Alerta simulado</p>
      <h2 className="display mt-3 text-[clamp(1.5rem,2.2vw,1.9rem)] text-ink">
        E se o preço chegar ao seu alvo?
      </h2>
      <p className="mt-2 max-w-[68ch] text-sm leading-relaxed text-ash">
        Escolha quanto você quer pagar e veja como o histórico desta rota respondeu a esse valor.
        É uma simulação local: nada é enviado e nenhuma previsão é feita.
      </p>

      <div className="mt-8 grid gap-9 lg:grid-cols-[21rem_minmax(0,1fr)] lg:gap-14">
        <div className="min-w-0">
          <label htmlFor="price-alert-target" className="label text-ash">
            Preço-alvo (R$)
          </label>
          <Input
            id="price-alert-target"
            value={targetInput}
            onChange={(event) => onTargetInputChange(event.target.value)}
            inputMode="decimal"
            autoComplete="off"
            placeholder="Ex.: 277,76"
            aria-invalid={targetCents == null}
            aria-describedby={targetCents == null ? 'price-alert-target-error' : undefined}
            className="mt-2 h-10 max-w-[12rem] border-ink text-xl font-semibold tracking-[-0.02em] tabular-nums"
          />
          {targetCents == null && (
            <p id="price-alert-target-error" role="alert" className="mt-3 text-xs text-brick">
              Informe um preço-alvo maior que zero (ex.: 277,76).
            </p>
          )}

          {stats && (
            <div className="mt-5">
              <p className="label text-ash">Atalhos do histórico</p>
              <div className="mt-2 flex flex-wrap gap-2">
                <PresetButton label="Bom preço" cents={stats.lowerBandCents} onSelect={onPreset} />
                <PresetButton label="Típico" cents={stats.typicalPriceCents} onSelect={onPreset} />
                <PresetButton label="Mínimo" cents={stats.minPriceCents} onSelect={onPreset} />
              </div>
            </div>
          )}

          {savedTargetCents != null && (
            <p role="status" className="mt-6 text-xs leading-relaxed text-ink">
              Alerta salvo neste navegador:{' '}
              <strong className="font-semibold">{formatBRL(savedTargetCents)}</strong>.
              {!savedSameTarget && ' Salvar substitui o alvo salvo.'}
            </p>
          )}

          <div className="mt-5 flex flex-wrap items-center gap-2">
            {savedSameTarget ? (
              <Button type="button" variant="outline" size="sm" onClick={onRemove}>
                Remover alerta
              </Button>
            ) : (
              <>
                <Button
                  type="button"
                  variant="default"
                  size="sm"
                  onClick={onSave}
                  disabled={targetCents == null}
                >
                  Salvar alerta
                </Button>
                {savedTargetCents != null && (
                  <Button type="button" variant="ghost" size="sm" onClick={onRemove}>
                    Remover salvo
                  </Button>
                )}
              </>
            )}
          </div>

          <p className="mt-4 text-xs leading-relaxed text-ash">
            O alerta simulado fica salvo apenas neste navegador; não há envio de e-mail ou
            notificação.
          </p>
        </div>

        <div className="min-w-0">
          {simulation ? (
            <>
              <div
                className={cn(
                  'border p-5 sm:p-6',
                  EVIDENCE_STYLES[simulation.evidence].panel,
                )}
              >
                <span
                  className={cn(
                    'label inline-flex border px-1.5 py-1 text-[0.58rem] leading-none',
                    EVIDENCE_STYLES[simulation.evidence].badge,
                  )}
                >
                  {EVIDENCE_LABEL[simulation.evidence]}
                </span>
                <h3 className="display mt-4 text-[clamp(1.35rem,2.2vw,1.8rem)] leading-[1.02] text-ink">
                  {EVIDENCE_HEADLINE[simulation.evidence]}
                </h3>
                <p className="mt-3 max-w-[62ch] text-sm leading-relaxed text-ash">
                  {describeSimulation(simulation)}
                </p>
              </div>

              <dl className="grid grid-cols-1 border-b border-rule sm:grid-cols-3">
                <div className="border-b border-rule py-4 sm:border-b-0 sm:border-r sm:pr-5">
                  <dt className="label text-ash">Dias no alvo</dt>
                  <dd className="display mt-2.5 text-[1.2rem] leading-tight tracking-[-0.035em] text-ink tabular-nums">
                    {simulation.daysAtOrBelow} de {simulation.evaluatedDays}
                  </dd>
                  <dd className="mt-1.5 text-xs text-ash">
                    {simulation.sharePercent}% dos dias anteriores
                  </dd>
                </div>
                <div className="border-b border-rule py-4 sm:border-b-0 sm:border-r sm:px-5">
                  <dt className="label text-ash">Última vez no alvo</dt>
                  <dd className="display mt-2.5 text-[1.2rem] leading-tight tracking-[-0.035em] text-ink tabular-nums">
                    {simulation.lastReachedDate
                      ? formatDate(simulation.lastReachedDate)
                      : simulation.wouldTriggerNow
                        ? 'Só hoje'
                        : 'Não apareceu'}
                  </dd>
                  <dd className="mt-1.5 text-xs text-ash">
                    nos {simulation.evaluatedDays} dias anteriores
                  </dd>
                </div>
                <div className="py-4 sm:pl-5">
                  <dt className="label text-ash">Menor preço do período</dt>
                  <dd className="display mt-2.5 text-[1.2rem] leading-tight tracking-[-0.035em] text-ink tabular-nums">
                    {simulation.lowestPreviousCents != null
                      ? formatBRL(simulation.lowestPreviousCents)
                      : '—'}
                  </dd>
                  <dd className="mt-1.5 text-xs text-ash">
                    entre os {simulation.evaluatedDays} dias anteriores
                  </dd>
                </div>
              </dl>

              <p className="mt-4 text-xs leading-relaxed text-ash">
                Simulação baseada só no histórico desta rota; não é previsão nem garantia de que o
                preço vai voltar a esse valor.
              </p>
            </>
          ) : (
            <div className="border border-dashed border-rule px-6 py-12 text-center">
              <p className="text-sm text-ash">Digite um preço-alvo para simular o alerta.</p>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}

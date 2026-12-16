import { ArrowUpRight, Gauge } from '@phosphor-icons/react'
import { cn } from 'cn'
import { Link, useLocation } from 'react-router-dom'
import {
  classificationLabel,
  classificationTone,
} from '@/entities/trip/lib/classification'
import type { Classification } from '@/entities/trip/model/types'
import { TONE_STYLES } from '@/entities/trip/ui/toneStyles'
import { parseTripFilter } from '@/features/filter-trips/model/tripFilter'
import { PassHubLogo } from './PassHubLogo'

const RESULTS: Classification[] = ['GOOD_PRICE', 'NORMAL', 'ABOVE_NORMAL', 'INSUFFICIENT_DATA']

export function AppSidebar() {
  const location = useLocation()
  const onDashboard = location.pathname === '/'
  const activeFilter = onDashboard
    ? parseTripFilter(new URLSearchParams(location.search).get('status'))
    : null

  return (
    <aside className="sticky top-0 hidden h-dvh w-[248px] shrink-0 flex-col border-r border-sidebar-border bg-sidebar lg:flex">
      <div className="flex h-14 shrink-0 items-center border-b border-sidebar-border px-5">
        <PassHubLogo />
      </div>

      <nav className="flex flex-1 flex-col gap-6 overflow-y-auto px-3 py-5" aria-label="Navegação principal">
        <div>
          <p className="px-3 pb-2 text-[10px] font-semibold tracking-[0.14em] text-muted-foreground/70 uppercase">
            Painel
          </p>
          <Link
            to="/"
            aria-current={activeFilter === 'ALL' ? 'page' : undefined}
            className={cn(
              'flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] font-medium transition-colors focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none',
              activeFilter === 'ALL'
                ? 'bg-primary text-primary-foreground'
                : 'text-muted-foreground hover:bg-muted/60 hover:text-foreground',
            )}
          >
            <Gauge size={16} weight="bold" aria-hidden="true" />
            Visão geral
          </Link>
        </div>

        <div>
          <p className="px-3 pb-2 text-[10px] font-semibold tracking-[0.14em] text-muted-foreground/70 uppercase">
            Resultados
          </p>
          <ul className="space-y-1">
            {RESULTS.map((classification) => {
              const active = activeFilter === classification
              return (
                <li key={classification}>
                  <Link
                    to={`/?status=${classification}`}
                    aria-current={active ? 'page' : undefined}
                    className={cn(
                      'flex items-center justify-between gap-2 rounded-lg px-3 py-2 text-[13px] font-medium transition-colors focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none',
                      active
                        ? 'bg-primary text-primary-foreground'
                        : 'text-muted-foreground hover:bg-muted/60 hover:text-foreground',
                    )}
                  >
                    <span className="inline-flex items-center gap-2.5">
                      <span
                        className={cn(
                          'size-2 shrink-0 rounded-full',
                          TONE_STYLES[classificationTone(classification)].dot,
                        )}
                        aria-hidden="true"
                      />
                      {classificationLabel(classification)}
                    </span>
                  </Link>
                </li>
              )
            })}
          </ul>
        </div>
      </nav>

      <div className="shrink-0 border-t border-sidebar-border p-3">
        <div className="rounded-xl border border-border bg-card p-4">
          <p className="text-[13px] font-medium text-foreground">Radar de oportunidades</p>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
            Veja as viagens no quartil mais barato do próprio histórico.
          </p>
          <Link
            to="/?status=GOOD_PRICE"
            className="mt-3.5 inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-lg bg-signal px-3 text-[13px] font-semibold text-[#04211e] transition-colors hover:bg-signal/90 focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:ring-offset-2 focus-visible:ring-offset-card focus-visible:outline-none active:translate-y-px"
          >
            Ver bons preços
            <ArrowUpRight size={14} weight="bold" aria-hidden="true" />
          </Link>
        </div>
        <p className="mt-3 px-1 text-[10px] text-muted-foreground/60">Protótipo · v0.1</p>
      </div>
    </aside>
  )
}

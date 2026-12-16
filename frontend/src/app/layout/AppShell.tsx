import type { ReactNode } from 'react'
import { useLocation } from 'react-router-dom'
import { AppSidebar } from './AppSidebar'
import { PassHubLogo } from './PassHubLogo'

export function AppShell({ children }: { children: ReactNode }) {
  const location = useLocation()
  const isDashboard = location.pathname === '/'

  return (
    <div className="min-h-dvh bg-background lg:grid lg:grid-cols-[248px_minmax(0,1fr)]">
      <AppSidebar />

      <div className="flex min-h-dvh min-w-0 flex-col">
        <header className="sticky top-0 z-30 border-b border-border/70 bg-background/85 backdrop-blur supports-[backdrop-filter]:bg-background/70">
          <div className="flex h-14 items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <span className="lg:hidden">
                <PassHubLogo />
              </span>
              <div className="hidden items-center gap-2 text-sm lg:flex">
                <span className="text-muted-foreground">Radar</span>
                <span className="text-muted-foreground/50" aria-hidden="true">
                  /
                </span>
                <span className="font-medium text-foreground">
                  {isDashboard ? 'Visão geral' : 'Detalhes da viagem'}
                </span>
              </div>
            </div>

            <span className="hidden items-center gap-1.5 rounded-full border border-border bg-card px-2.5 py-1 text-[11px] font-medium text-muted-foreground sm:inline-flex">
              <span className="size-1.5 rounded-full bg-signal" aria-hidden="true" />
              Dados sintéticos do piloto
            </span>
          </div>
        </header>

        <main className="flex-1">{children}</main>

        <footer className="border-t border-border/70">
          <div className="flex flex-col justify-between gap-1 px-4 py-5 text-[11px] leading-relaxed text-muted-foreground sm:flex-row sm:items-center sm:gap-6 sm:px-6 lg:px-8">
            <span>PassHub · Radar de preços — protótipo de desafio</span>
            <span className="max-w-xl sm:text-right">
              Os preços vêm de uma base sintética do piloto e não representam ofertas reais.
            </span>
          </div>
        </footer>
      </div>
    </div>
  )
}

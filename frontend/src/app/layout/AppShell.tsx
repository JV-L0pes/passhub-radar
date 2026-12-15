import type { ReactNode } from 'react'
import { PassHubLogo } from './PassHubLogo'

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="border-b border-border/60 bg-background/80">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <PassHubLogo />
          <span className="hidden items-center gap-2 rounded-full border border-border bg-card px-3 py-1.5 text-xs font-medium text-muted-foreground sm:inline-flex">
            <span className="size-1.5 rounded-full bg-signal" aria-hidden="true" />
            Dados sintéticos do piloto
          </span>
        </div>
      </header>

      <main className="flex-1">{children}</main>

      <footer className="mt-16 border-t border-border/60">
        <div className="mx-auto flex w-full max-w-6xl flex-col justify-between gap-1.5 px-4 py-7 text-xs leading-relaxed text-muted-foreground sm:flex-row sm:items-center sm:gap-6 sm:px-6 lg:px-8">
          <span>PassHub · Radar de preços — protótipo de desafio</span>
          <span className="max-w-xl sm:text-right">
            Os preços vêm de uma base sintética do piloto e não representam ofertas reais.
          </span>
        </div>
      </footer>
    </div>
  )
}

import type { ReactNode } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { cn } from 'cn'
import { ThemeToggle } from '@/features/toggle-theme/ui/ThemeToggle'
import { PassHubLogo } from './PassHubLogo'

const NAV = [
  { label: 'Visão geral', to: '/', status: '' },
  { label: 'Bom preço', to: '/?status=GOOD_PRICE', status: 'GOOD_PRICE' },
  { label: 'Acima do normal', to: '/?status=ABOVE_NORMAL', status: 'ABOVE_NORMAL' },
] as const

export function AppShell({ children }: { children: ReactNode }) {
  const location = useLocation()
  const onDashboard = location.pathname === '/'
  const status = onDashboard ? (new URLSearchParams(location.search).get('status') ?? '') : null

  return (
    <div className="flex min-h-dvh flex-col bg-background text-foreground">
      <header className="sticky top-0 z-40 border-b border-rule bg-[var(--bar-bg)] backdrop-blur-md">
        <div className="shell flex h-16 items-center justify-between gap-4">
          <PassHubLogo />

          <nav className="hidden items-center gap-8 md:flex" aria-label="Navegação principal">
            {NAV.map((item) => {
              const active = status === item.status
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'label border-b pb-0.5 transition-colors duration-300',
                    active
                      ? 'border-ink text-ink'
                      : 'border-transparent text-ash hover:text-ink',
                  )}
                >
                  {item.label}
                </Link>
              )
            })}
          </nav>

          <div className="flex items-center gap-3">
            <span className="label hidden items-center gap-2 text-gold sm:inline-flex">
              <span className="live-dot" aria-hidden="true" />
              Dados sintéticos do piloto
            </span>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="flex-1">{children}</main>

      <footer className="border-t border-rule">
        <div className="shell flex flex-col justify-between gap-2 py-6 sm:flex-row sm:items-center sm:gap-8">
          <p className="label text-ash">PassHub — Radar de preços · protótipo de desafio</p>
          <p className="max-w-md text-xs leading-relaxed text-ash sm:text-right">
            Os preços vêm de uma base sintética do piloto e não representam ofertas reais.
          </p>
        </div>
      </footer>
    </div>
  )
}

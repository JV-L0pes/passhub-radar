import { Link } from 'react-router-dom'

export function PassHubLogo() {
  return (
    <Link
      to="/"
      aria-label="PassHub, Radar de preços, ir para o início"
      className="inline-flex items-center gap-2.5 rounded-lg focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
    >
      <span
        className="flex size-9 items-center justify-center rounded-xl bg-brand text-primary-foreground"
        aria-hidden="true"
      >
        <svg viewBox="0 0 24 24" className="size-5" fill="none" aria-hidden="true">
          <path
            d="M12 12 19.5 4.5"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <circle cx="12" cy="12" r="7.5" stroke="currentColor" strokeWidth="1.6" opacity="0.55" />
          <circle cx="12" cy="12" r="3.5" stroke="currentColor" strokeWidth="1.6" opacity="0.8" />
          <circle cx="12" cy="12" r="1.6" fill="currentColor" />
        </svg>
      </span>
      <span className="flex flex-col leading-none">
        <span className="text-lg font-semibold tracking-tight text-brand">PassHub</span>
        <span className="mt-0.5 text-[11px] font-medium text-muted-foreground">Radar de preços</span>
      </span>
    </Link>
  )
}

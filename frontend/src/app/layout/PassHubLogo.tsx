import { Link } from 'react-router-dom'

export function PassHubLogo() {
  return (
    <Link
      to="/"
      aria-label="PassHub, Radar de preços, ir para o início"
      className="inline-flex items-center gap-2.5 rounded-lg focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
    >
      <span
        className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground"
        aria-hidden="true"
      >
        <svg viewBox="0 0 24 24" className="size-[18px]" fill="none" aria-hidden="true">
          <path
            d="M12 12 19.5 4.5"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
          <circle cx="12" cy="12" r="7.5" stroke="currentColor" strokeWidth="1.6" opacity="0.5" />
          <circle cx="12" cy="12" r="3.5" stroke="currentColor" strokeWidth="1.6" opacity="0.8" />
          <circle cx="12" cy="12" r="1.6" fill="currentColor" />
        </svg>
      </span>
      <span className="flex flex-col leading-none">
        <span className="text-[15px] font-semibold tracking-tight text-foreground">PassHub</span>
        <span className="mt-1 text-[10px] font-medium text-muted-foreground">Radar de preços</span>
      </span>
    </Link>
  )
}

import { Link } from 'react-router-dom'

export function PassHubLogo() {
  return (
    <Link
      to="/"
      aria-label="PassHub, Radar de preços, ir para o início"
      className="group inline-flex items-center gap-3"
    >
      <span
        className="grid size-[34px] shrink-0 place-items-center bg-ink text-paper transition-transform duration-500 ease-[var(--ease)] group-hover:-rotate-90"
        aria-hidden="true"
      >
        <svg viewBox="0 0 34 34" className="size-[22px]" fill="none" aria-hidden="true">
          <g stroke="currentColor" strokeWidth="1.7" fill="none">
            <path d="M6 22 A 6 6 0 0 1 12 28" opacity="0.45" />
            <path d="M6 16.5 A 11.5 11.5 0 0 1 17.5 28" opacity="0.7" />
            <path d="M6 11 A 17 17 0 0 1 23 28" />
            <path d="M6 28 L27 7" strokeWidth="1.5" />
          </g>
          <rect x="23.5" y="5.5" width="5" height="5" fill="#F3CA4D" />
        </svg>
      </span>
      <span className="flex items-baseline gap-2.5">
        <span className="text-[15px] leading-none font-bold tracking-[-0.02em] text-ink">
          PassHub
        </span>
        <span className="label hidden text-ash md:inline">Radar de preços</span>
      </span>
    </Link>
  )
}

import { Link } from 'react-router-dom'

export function PassHubLogo() {
  return (
    <Link
      to="/"
      aria-label="PassHub, Radar de preços, ir para o início"
      className="group inline-flex items-center gap-3"
    >
      <span
        className="display grid size-[34px] shrink-0 place-items-center bg-ink text-[0.68rem] tracking-[-0.02em] text-paper transition-transform duration-500 ease-[var(--ease)] group-hover:-rotate-90"
        aria-hidden="true"
      >
        PH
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

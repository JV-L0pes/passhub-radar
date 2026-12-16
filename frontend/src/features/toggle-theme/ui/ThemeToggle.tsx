import { useRef } from 'react'
import { setTheme, useTheme } from '@/shared/lib/theme'

interface ViewTransitionLike {
  ready: Promise<void>
  finished: Promise<void>
}

type DocumentWithViewTransition = Document & {
  startViewTransition?: (callback: () => void) => ViewTransitionLike
}

function CircleHalfIcon() {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="10" />
      <path d="M12 2a10 10 0 0 1 0 20z" fill="currentColor" stroke="none" />
    </svg>
  )
}

export function ThemeToggle() {
  const theme = useTheme()
  const button = useRef<HTMLButtonElement>(null)
  const nextTheme = theme === 'dark' ? 'light' : 'dark'

  const toggle = () => {
    const root = document.documentElement
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const transitionDocument = document as DocumentWithViewTransition

    if (reduce || !transitionDocument.startViewTransition || !button.current) {
      setTheme(nextTheme)
      return
    }

    const rect = button.current.getBoundingClientRect()
    const x = rect.left + rect.width / 2
    const y = rect.top + rect.height / 2
    const corner = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y),
    )
    const radius = Math.max(corner, Math.hypot(window.innerWidth, window.innerHeight)) * 1.25
    const duration = Math.round(400 * (radius / corner))

    root.classList.add('vt-theme', 'theme-swapping')
    const transition = transitionDocument.startViewTransition(() => setTheme(nextTheme))
    transition.finished.finally(() => root.classList.remove('vt-theme', 'theme-swapping'))
    transition.ready.then(() => {
      root.animate(
        {
          clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`],
        },
        { duration, easing: 'linear', pseudoElement: '::view-transition-new(root)' },
      )
    })
  }

  return (
    <button
      ref={button}
      type="button"
      onClick={toggle}
      aria-pressed={theme === 'dark'}
      aria-label={theme === 'dark' ? 'Mudar para o tema claro' : 'Mudar para o tema escuro'}
      title={theme === 'dark' ? 'Mudar para o tema claro' : 'Mudar para o tema escuro'}
      className="grid size-[34px] shrink-0 place-items-center border border-ink bg-transparent text-ink transition-colors duration-300 hover:bg-ink hover:text-paper"
    >
      <CircleHalfIcon />
    </button>
  )
}

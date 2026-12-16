import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { setTheme, THEME_STORAGE_KEY } from '@/shared/lib/theme'
import { ThemeToggle } from './ThemeToggle'

describe('ThemeToggle', () => {
  beforeEach(() => {
    window.localStorage.clear()
    setTheme('dark')
  })

  it('switches between dark and light, updates the document theme and persists the choice', async () => {
    const user = userEvent.setup()
    render(<ThemeToggle />)

    expect(document.documentElement.dataset.theme).toBe('dark')
    const toLight = screen.getByRole('button', { name: 'Mudar para o tema claro' })
    expect(toLight).toHaveAttribute('aria-pressed', 'true')

    await user.click(toLight)

    expect(screen.getByRole('button', { name: 'Mudar para o tema escuro' })).toBeInTheDocument()
    expect(document.documentElement.dataset.theme).toBe('light')
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe('light')

    await user.click(screen.getByRole('button', { name: 'Mudar para o tema escuro' }))

    expect(document.documentElement.dataset.theme).toBe('dark')
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark')
  })
})

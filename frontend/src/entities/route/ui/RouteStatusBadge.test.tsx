import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import type { Classification } from '../model/types'
import { RouteStatusBadge } from './RouteStatusBadge'

describe('RouteStatusBadge', () => {
  const cases: Array<[Classification, string]> = [
    ['GOOD_PRICE', 'Bom preço'],
    ['NORMAL', 'Preço normal'],
    ['ABOVE_NORMAL', 'Acima do normal'],
    ['INSUFFICIENT_DATA', 'Histórico insuficiente'],
  ]

  it.each(cases)('renders the label for %s', (classification, label) => {
    const { container } = render(<RouteStatusBadge classification={classification} />)

    expect(screen.getByText(label)).toBeInTheDocument()
    const indicator = container.querySelector('[data-indicator]')
    expect(indicator).not.toBeNull()
    expect(indicator).toHaveAttribute('aria-hidden', 'true')
  })
})

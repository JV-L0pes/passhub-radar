import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { goodRoute, insufficientRoute } from '@/test/fixtures'
import { RouteCard } from './RouteCard'

function renderCard(route = goodRoute) {
  return render(
    <MemoryRouter>
      <RouteCard route={route} />
    </MemoryRouter>,
  )
}

describe('RouteCard', () => {
  it('shows route, current price, verdict and short explanation as a link to the detail page', () => {
    renderCard()

    const link = screen.getByRole('link')
    expect(link).toHaveAttribute('href', '/rotas/6')
    expect(screen.getByText('SSA')).toBeInTheDocument()
    expect(screen.getByText('GIG')).toBeInTheDocument()
    expect(screen.getByText('Salvador')).toBeInTheDocument()
    expect(screen.getByText('Rio de Janeiro')).toBeInTheDocument()
    expect(screen.getByText('R$ 263,53')).toBeInTheDocument()
    expect(screen.getByText('Bom preço')).toBeInTheDocument()
    expect(screen.getByText('CeuLinhas · CL3283')).toBeInTheDocument()
    expect(screen.getByText('11,6% abaixo do preço típico de R$ 298,07.')).toBeInTheDocument()
    expect(screen.getByText(/coleta de 13 de dez\./)).toBeInTheDocument()
  })

  it('explains insufficient history instead of inventing a verdict', () => {
    renderCard(insufficientRoute)

    expect(screen.getByText('R$ 724,10')).toBeInTheDocument()
    expect(screen.getByText('Histórico insuficiente')).toBeInTheDocument()
    expect(
      screen.getByText('Ainda não há histórico suficiente: 4 de 14 dias de cotações anteriores.'),
    ).toBeInTheDocument()
  })
})

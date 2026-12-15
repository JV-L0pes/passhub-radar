import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { goodSummary, insufficientSummary } from '@/test/fixtures'
import { TripCard } from './TripCard'

function renderCard(trip = goodSummary) {
  return render(
    <MemoryRouter>
      <TripCard trip={trip} />
    </MemoryRouter>,
  )
}

describe('TripCard', () => {
  it('shows route, price, verdict and short explanation as a link to the detail page', () => {
    renderCard()

    const link = screen.getByRole('link')
    expect(link).toHaveAttribute('href', '/viagens/1')
    expect(screen.getByText('GRU')).toBeInTheDocument()
    expect(screen.getByText('GIG')).toBeInTheDocument()
    expect(screen.getByText('São Paulo')).toBeInTheDocument()
    expect(screen.getByText('Rio de Janeiro')).toBeInTheDocument()
    expect(screen.getByText('R$ 329,90')).toBeInTheDocument()
    expect(screen.getByText('Bom preço')).toBeInTheDocument()
    expect(
      screen.getByText('21,5% abaixo do preço típico de R$ 420,00.'),
    ).toBeInTheDocument()
    expect(screen.getByText(/18 de jan\./)).toBeInTheDocument()
    expect(screen.getByText('faltam 34 dias')).toBeInTheDocument()
  })

  it('explains insufficient history instead of inventing a verdict', () => {
    renderCard(insufficientSummary)

    expect(screen.getByText('R$ 449,90')).toBeInTheDocument()
    expect(screen.getByText('Histórico insuficiente')).toBeInTheDocument()
    expect(
      screen.getByText('Ainda não há histórico suficiente: 4 de 14 cotações anteriores.'),
    ).toBeInTheDocument()
  })
})

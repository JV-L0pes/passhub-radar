import { render, screen, within } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { goodDetail, insufficientDetail } from '@/test/fixtures'
import { server } from '@/test/server'
import { TripDetailPage } from './TripDetailPage'

function renderDetail(tripId = 1) {
  return render(
    <MemoryRouter initialEntries={[`/viagens/${tripId}`]}>
      <Routes>
        <Route path="/viagens/:tripId" element={<TripDetailPage />} />
      </Routes>
    </MemoryRouter>,
  )
}

describe('TripDetailPage', () => {
  it('shows the verdict, statistics, context and history of a trip', async () => {
    server.use(http.get('*/api/trips/1', () => HttpResponse.json(goodDetail)))

    renderDetail(1)

    expect(screen.getByRole('status')).toHaveTextContent('Carregando detalhes da viagem')
    expect(
      await screen.findByRole('heading', { level: 1, name: 'GRU para GIG' }),
    ).toBeInTheDocument()

    expect(screen.getByText('R$ 329,90')).toBeInTheDocument()
    expect(screen.getAllByText('Bom preço').length).toBeGreaterThan(0)
    expect(screen.getByText('O preço está abaixo do normal')).toBeInTheDocument()
    expect(
      screen.getByText(
        'O preço atual está abaixo da faixa típica de R$ 398,00 a R$ 510,00. São 21,5% abaixo do preço típico de R$ 420,00.',
      ),
    ).toBeInTheDocument()

    const stats = screen.getByRole('region', { name: 'Números do radar' })
    expect(within(stats).getByText('Preço típico')).toBeInTheDocument()
    expect(within(stats).getByText('R$ 420,00')).toBeInTheDocument()
    expect(within(stats).getByText('Faixa típica')).toBeInTheDocument()
    expect(within(stats).getByText('R$ 398,00 a R$ 510,00')).toBeInTheDocument()
    expect(within(stats).getByText('Mínimo e máximo')).toBeInTheDocument()
    expect(within(stats).getByText('R$ 372,00 a R$ 534,00')).toBeInTheDocument()
    expect(within(stats).getByText('Cotações usadas')).toBeInTheDocument()

    expect(screen.getByText('Antecedência')).toBeInTheDocument()
    expect(screen.getByText('34 dias')).toBeInTheDocument()
    expect(screen.getByText('Dia da semana')).toBeInTheDocument()
    expect(screen.getByText('segunda-feira')).toBeInTheDocument()
    expect(screen.getByText('Tendência (7 dias)')).toBeInTheDocument()
    expect(screen.getByText('Caiu 4,2% em 7 dias')).toBeInTheDocument()
    expect(screen.getByText('Posição no histórico')).toBeInTheDocument()
    expect(screen.getByText('Mais barato que 91% das cotações')).toBeInTheDocument()

    expect(
      screen.getByRole('heading', { name: 'Histórico de preços' }),
    ).toBeInTheDocument()
    expect(screen.getByText(/90 dias de cotações/)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Voltar ao radar/ })).toHaveAttribute('href', '/')
  })

  it('admits insufficient history and shows how many quotations are still missing', async () => {
    server.use(http.get('*/api/trips/6', () => HttpResponse.json(insufficientDetail)))

    renderDetail(6)

    expect(
      await screen.findByText('Ainda não dá para dizer se está caro ou barato'),
    ).toBeInTheDocument()
    expect(
      screen.getByText(
        'São 4 cotações anteriores e o radar precisa de pelo menos 14 para comparar com segurança.',
      ),
    ).toBeInTheDocument()
    expect(screen.getByText('4 de 14 cotações anteriores')).toBeInTheDocument()
    expect(screen.getByText('R$ 449,90')).toBeInTheDocument()
    expect(screen.queryByText('Preço típico')).not.toBeInTheDocument()
    expect(screen.getByText('Antecedência')).toBeInTheDocument()
    expect(screen.getByText('24 dias')).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: 'Histórico de preços' }),
    ).toBeInTheDocument()
  })

  it('shows a not-found state with a way back for an unknown trip', async () => {
    server.use(
      http.get('*/api/trips/999', () =>
        HttpResponse.json({ title: 'Viagem não encontrada' }, { status: 404 }),
      ),
    )

    renderDetail(999)

    expect(await screen.findByText('Viagem não encontrada')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Voltar ao radar/ })).toHaveAttribute('href', '/')
    expect(screen.queryByRole('button', { name: 'Tentar novamente' })).not.toBeInTheDocument()
  })

  it('shows an error state with retry for unexpected failures', async () => {
    server.use(
      http.get('*/api/trips/1', () =>
        HttpResponse.json({ title: 'Erro interno' }, { status: 500 }),
      ),
    )

    renderDetail(1)

    expect(
      await screen.findByText('Não foi possível carregar os dados do radar. Tente novamente.'),
    ).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Tentar novamente' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Voltar ao radar/ })).toHaveAttribute('href', '/')
  })
})

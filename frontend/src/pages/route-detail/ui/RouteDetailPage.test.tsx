import { render, screen, within } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { goodDetail, insufficientDetail } from '@/test/fixtures'
import { server } from '@/test/server'
import { RouteDetailPage } from './RouteDetailPage'

function renderDetail(routeId = 6) {
  return render(
    <MemoryRouter initialEntries={[`/rotas/${routeId}`]}>
      <Routes>
        <Route path="/rotas/:routeId" element={<RouteDetailPage />} />
      </Routes>
    </MemoryRouter>,
  )
}

describe('RouteDetailPage', () => {
  it('shows the verdict, statistics, context, history and latest offers of a route', async () => {
    server.use(http.get('*/api/routes/6', () => HttpResponse.json(goodDetail)))

    renderDetail(6)

    expect(screen.getByRole('status')).toHaveTextContent('Carregando detalhes da rota')
    expect(
      await screen.findByRole('heading', { level: 1, name: 'SSA para GIG' }),
    ).toBeInTheDocument()

    expect(screen.getAllByText('R$ 263,53').length).toBeGreaterThan(0)
    expect(screen.getAllByText('Bom preço').length).toBeGreaterThan(0)
    expect(screen.getByText('O preço está abaixo do normal')).toBeInTheDocument()
    expect(
      screen.getByText(
        'O preço atual está abaixo da faixa típica de R$ 277,76 a R$ 315,47. São 11,6% abaixo do preço típico de R$ 298,07.',
      ),
    ).toBeInTheDocument()
    expect(screen.getAllByText('CeuLinhas · CL3283').length).toBeGreaterThan(0)
    expect(screen.getByText(/última coleta em 13 de dezembro de 2026/i)).toBeInTheDocument()

    const stats = screen.getByRole('region', { name: 'Números do radar' })
    expect(within(stats).getByText('Preço típico')).toBeInTheDocument()
    expect(within(stats).getByText('R$ 298,07')).toBeInTheDocument()
    expect(within(stats).getByText('Faixa típica')).toBeInTheDocument()
    expect(within(stats).getByText('R$ 277,76 a R$ 315,47')).toBeInTheDocument()
    expect(within(stats).getByText('Mínimo e máximo')).toBeInTheDocument()
    expect(within(stats).getByText('R$ 192,31 a R$ 390,53')).toBeInTheDocument()
    expect(within(stats).getByText('Dias no histórico')).toBeInTheDocument()
    expect(within(stats).getByText('89')).toBeInTheDocument()
    expect(within(stats).getByText('de 15/09 a 12/12')).toBeInTheDocument()

    const context = screen.getByRole('region', { name: 'Contexto da viagem' })
    expect(within(context).getByText('Última coleta')).toBeInTheDocument()
    expect(within(context).getByText('13 de dezembro de 2026')).toBeInTheDocument()
    expect(within(context).getByText(/2 ofertas disponíveis nesta data/i)).toBeInTheDocument()
    expect(within(context).getByText('Companhia mais barata')).toBeInTheDocument()
    expect(within(context).getByText('Tendência (7 dias)')).toBeInTheDocument()
    expect(within(context).getByText('Subiu 11,4% em 7 dias')).toBeInTheDocument()
    expect(within(context).getByText('Posição no histórico')).toBeInTheDocument()
    expect(within(context).getByText('Mais barato que 84% dos dias')).toBeInTheDocument()

    expect(screen.getByRole('heading', { name: 'Histórico de preços' })).toBeInTheDocument()
    expect(screen.getByText(/90 dias de cotações/)).toBeInTheDocument()

    const offers = screen.getByRole('region', { name: 'Ofertas da última coleta' })
    expect(within(offers).getByText('Menor preço')).toBeInTheDocument()
    expect(within(offers).getByText('CeuLinhas')).toBeInTheDocument()
    expect(within(offers).getByText('RotaBrasil')).toBeInTheDocument()
    expect(within(offers).getAllByText('RB8558').length).toBeGreaterThan(0)
    expect(within(offers).getByText('R$ 271,70')).toBeInTheDocument()
    expect(within(offers).getByText('+3,1%')).toBeInTheDocument()

    expect(screen.getByRole('link', { name: /Voltar ao radar/ })).toHaveAttribute('href', '/')
  })

  it('admits insufficient history and shows how many days are still missing', async () => {
    server.use(http.get('*/api/routes/5', () => HttpResponse.json(insufficientDetail)))

    renderDetail(5)

    expect(
      await screen.findByText('Ainda não dá para dizer se está caro ou barato'),
    ).toBeInTheDocument()
    expect(
      screen.getByText(
        'São 4 dias de histórico e o radar precisa de pelo menos 14 para comparar com segurança.',
      ),
    ).toBeInTheDocument()
    expect(screen.getByText('4 de 14 dias de histórico')).toBeInTheDocument()
    expect(screen.getAllByText('R$ 724,10').length).toBeGreaterThan(0)
    expect(screen.queryByText('Preço típico')).not.toBeInTheDocument()
    expect(screen.getByText('Última coleta')).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: 'Histórico de preços' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('region', { name: 'Ofertas da última coleta' }),
    ).toHaveTextContent('RotaBrasil')
  })

  it('shows a not-found state with a way back for an unknown route', async () => {
    server.use(
      http.get('*/api/routes/999', () =>
        HttpResponse.json({ title: 'Rota não encontrada' }, { status: 404 }),
      ),
    )

    renderDetail(999)

    expect(await screen.findByText('Rota não encontrada')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Voltar ao radar/ })).toHaveAttribute('href', '/')
    expect(screen.queryByRole('button', { name: 'Tentar novamente' })).not.toBeInTheDocument()
  })

  it('shows an error state with retry for unexpected failures', async () => {
    server.use(
      http.get('*/api/routes/6', () =>
        HttpResponse.json({ title: 'Erro interno' }, { status: 500 }),
      ),
    )

    renderDetail(6)

    expect(
      await screen.findByText('Não foi possível carregar os dados do radar. Tente novamente.'),
    ).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Tentar novamente' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Voltar ao radar/ })).toHaveAttribute('href', '/')
  })
})

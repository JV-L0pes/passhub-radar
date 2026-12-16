import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { allRoutes } from '@/test/fixtures'
import { setMatchMedia } from '@/test/matchMedia'
import { server } from '@/test/server'
import { RadarDashboardPage } from './RadarDashboardPage'

function renderPage(initialEntry = '/') {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <Routes>
        <Route path="/" element={<RadarDashboardPage />} />
      </Routes>
    </MemoryRouter>,
  )
}

describe('RadarDashboardPage', () => {
  it('shows a loading state before rendering the radar', async () => {
    server.use(http.get('*/api/routes', () => HttpResponse.json(allRoutes)))

    renderPage()

    expect(screen.getByRole('heading', { level: 1, name: 'Radar de preços' })).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('Carregando rotas monitoradas')
    expect(await screen.findByRole('table')).toBeInTheDocument()
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })

  it('renders the indicators, the price overview, the distribution and the routes table', async () => {
    server.use(http.get('*/api/routes', () => HttpResponse.json(allRoutes)))

    renderPage()

    const kpis = await screen.findByRole('region', { name: 'Indicadores do radar' })
    expect(within(kpis).getByText('Rotas monitoradas')).toBeInTheDocument()
    expect(within(kpis).getByText('Bom preço agora')).toBeInTheDocument()
    expect(within(kpis).getByText('Ofertas no histórico')).toBeInTheDocument()
    expect(within(kpis).getByText('Acima do normal')).toBeInTheDocument()
    expect(within(kpis).getByText('625')).toBeInTheDocument()

    const overview = screen.getByRole('region', { name: 'Panorama de preços' })
    expect(within(overview).getAllByRole('link')).toHaveLength(4)
    expect(within(overview).getByRole('link', { name: /GRU.*GIG/ })).toHaveAttribute(
      'href',
      '/rotas/1',
    )
    expect(within(overview).getByText('Coletando histórico')).toBeInTheDocument()

    const distribution = screen.getByRole('region', { name: 'Resultados do radar' })
    expect(
      within(distribution).getByRole('heading', { name: 'Resultados do radar' }),
    ).toBeInTheDocument()
    expect(within(distribution).getByText('Bom preço')).toBeInTheDocument()
    expect(within(distribution).getByText('Preço normal')).toBeInTheDocument()
    expect(within(distribution).getByText('Acima do normal')).toBeInTheDocument()
    expect(within(distribution).getByText('Histórico insuficiente')).toBeInTheDocument()
    expect(within(distribution).getAllByText('25%')).toHaveLength(4)

    const table = screen.getByRole('table')
    expect(within(table).getAllByRole('link')).toHaveLength(4)
    expect(within(table).getByRole('columnheader', { name: 'Rota' })).toBeInTheDocument()
    expect(within(table).getByRole('columnheader', { name: 'Última coleta' })).toBeInTheDocument()
    expect(within(table).getByRole('columnheader', { name: 'Preço atual' })).toBeInTheDocument()
    expect(within(table).getByText('R$ 263,53')).toBeInTheDocument()
    expect(within(table).getByText('R$ 620,00')).toBeInTheDocument()
    expect(within(table).getByText('R$ 791,81')).toBeInTheDocument()
    expect(within(table).getByText('R$ 724,10')).toBeInTheDocument()
    expect(within(table).getByText('Bom preço')).toBeInTheDocument()
    expect(within(table).getByText('Histórico insuficiente')).toBeInTheDocument()
  })

  it('filters the table by classification through the tabs', async () => {
    server.use(http.get('*/api/routes', () => HttpResponse.json(allRoutes)))
    const user = userEvent.setup()

    renderPage()
    await screen.findByRole('table')

    const goodTab = screen.getByRole('tab', { name: /^Bom preço/ })
    expect(goodTab).toHaveAttribute('aria-selected', 'false')
    await user.click(goodTab)

    expect(goodTab).toHaveAttribute('aria-selected', 'true')
    const table = screen.getByRole('table')
    expect(within(table).getAllByRole('link')).toHaveLength(1)
    expect(within(table).getByRole('link', { name: /SSA para GIG/ })).toHaveAttribute(
      'href',
      '/rotas/6',
    )
    expect(within(table).queryByText('R$ 620,00')).not.toBeInTheDocument()

    await user.click(screen.getByRole('tab', { name: /^Todos/ }))
    expect(within(screen.getByRole('table')).getAllByRole('link')).toHaveLength(4)
  })

  it('reads the initial filter from the URL', async () => {
    server.use(http.get('*/api/routes', () => HttpResponse.json(allRoutes)))

    renderPage('/?status=ABOVE_NORMAL')

    await screen.findByRole('table')
    expect(screen.getByRole('tab', { name: /^Acima do normal/ })).toHaveAttribute(
      'aria-selected',
      'true',
    )
    const table = screen.getByRole('table')
    expect(within(table).getAllByRole('link')).toHaveLength(1)
    expect(within(table).getByText('R$ 791,81')).toBeInTheDocument()
  })

  it('searches by city or airport code and handles an empty search', async () => {
    server.use(http.get('*/api/routes', () => HttpResponse.json(allRoutes)))
    const user = userEvent.setup()

    renderPage()
    await screen.findByRole('table')

    const search = screen.getByRole('searchbox', { name: 'Buscar viagens' })
    await user.type(search, 'recife')

    expect(within(screen.getByRole('table')).getAllByRole('link')).toHaveLength(1)
    expect(within(screen.getByRole('table')).getByText('R$ 620,00')).toBeInTheDocument()
    expect(screen.getByRole('tab', { name: /^Todos/ })).toHaveTextContent('1')

    await user.clear(search)
    await user.type(search, 'lisboa')

    expect(await screen.findByText('Nenhuma rota encontrada')).toBeInTheDocument()
    expect(screen.queryByRole('table')).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Limpar busca' }))
    expect(within(screen.getByRole('table')).getAllByRole('link')).toHaveLength(4)
  })

  it('explains the error and recovers when the person tries again', async () => {
    server.use(
      http.get('*/api/routes', () =>
        HttpResponse.json({ title: 'Erro interno' }, { status: 500 }),
      ),
    )
    const user = userEvent.setup()

    renderPage()

    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent(
      'Não foi possível carregar os dados do radar. Tente novamente.',
    )
    expect(screen.queryByRole('table')).not.toBeInTheDocument()

    server.use(http.get('*/api/routes', () => HttpResponse.json(allRoutes)))
    await user.click(screen.getByRole('button', { name: 'Tentar novamente' }))

    expect(await screen.findByRole('table')).toBeInTheDocument()
    expect(within(screen.getByRole('table')).getAllByRole('link')).toHaveLength(4)
  })

  it('shows a helpful empty state when there are no monitored routes', async () => {
    server.use(http.get('*/api/routes', () => HttpResponse.json([])))

    renderPage()

    expect(await screen.findByText('Nenhuma rota monitorada ainda')).toBeInTheDocument()
    expect(
      screen.getByText(
        'Assim que uma rota tiver cotações de preço registradas, ela aparece aqui com o radar.',
      ),
    ).toBeInTheDocument()
    expect(screen.queryByRole('region', { name: 'Indicadores do radar' })).not.toBeInTheDocument()
  })

  it('shows an empty filter state with a way back to all routes', async () => {
    server.use(
      http.get('*/api/routes', () =>
        HttpResponse.json(allRoutes.filter((route) => route.classification !== 'ABOVE_NORMAL')),
      ),
    )
    const user = userEvent.setup()

    renderPage()
    await screen.findByRole('table')

    await user.click(screen.getByRole('tab', { name: /^Acima do normal/ }))

    expect(await screen.findByText('Nenhuma rota neste filtro')).toBeInTheDocument()
    expect(screen.queryByRole('table')).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Ver todas' }))
    expect(within(screen.getByRole('table')).getAllByRole('link')).toHaveLength(3)
  })

  it('renders route cards instead of the table on small screens', async () => {
    setMatchMedia(false)
    server.use(http.get('*/api/routes', () => HttpResponse.json(allRoutes)))

    renderPage()

    const routes = await screen.findByRole('region', { name: 'Rotas monitoradas' })
    expect(screen.queryByRole('table')).not.toBeInTheDocument()
    const cards = within(routes).getAllByRole('link')
    expect(cards).toHaveLength(4)
    expect(screen.getByText('11,6% abaixo do preço típico de R$ 298,07.')).toBeInTheDocument()
  })
})

import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import { ALERTS_STORAGE_KEY } from '@/features/simulate-price-alert/model/savedAlerts'
import { allRoutes, insightsFixture } from '@/test/fixtures'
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

async function findRoutesTable() {
  const region = await screen.findByRole('region', { name: 'Rotas monitoradas' })
  return within(region).getByRole('table')
}

function routesTable() {
  const region = screen.getByRole('region', { name: 'Rotas monitoradas' })
  return within(region).getByRole('table')
}

describe('RadarDashboardPage', () => {
  beforeEach(() => {
    window.localStorage.clear()
    server.use(http.get('*/api/insights', () => HttpResponse.json(insightsFixture)))
  })

  it('shows a loading state before rendering the radar', async () => {
    server.use(http.get('*/api/routes', () => HttpResponse.json(allRoutes)))

    renderPage()

    expect(screen.getByRole('heading', { level: 1, name: 'Radar de preços' })).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('Carregando rotas monitoradas')
    expect(await findRoutesTable()).toBeInTheDocument()
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })

  it('renders indicators, price overview, insights and the routes table', async () => {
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
    expect(within(overview).getAllByRole('img')).toHaveLength(3)

    const distribution = screen.getByRole('region', { name: 'Resultados do radar' })
    expect(
      within(distribution).getByRole('heading', { name: 'Resultados do radar' }),
    ).toBeInTheDocument()
    expect(within(distribution).getByText('Bom preço')).toBeInTheDocument()
    expect(within(distribution).getByText('Preço normal')).toBeInTheDocument()
    expect(within(distribution).getByText('Acima do normal')).toBeInTheDocument()
    expect(within(distribution).getByText('Histórico insuficiente')).toBeInTheDocument()
    expect(within(distribution).getAllByText('25%')).toHaveLength(4)

    const airlineMatrix = await screen.findByRole('region', { name: 'Companhias por rota' })
    expect(within(airlineMatrix).getByRole('columnheader', { name: 'VoeJá' })).toBeInTheDocument()
    expect(
      within(airlineMatrix).getByRole('columnheader', { name: 'CeuLinhas' }),
    ).toBeInTheDocument()
    expect(within(airlineMatrix).getByText('R$ 701,19')).toBeInTheDocument()
    expect(within(airlineMatrix).getByText('R$ 296,67')).toBeInTheDocument()
    expect(within(airlineMatrix).getByText('mais barata · 68× menor')).toBeInTheDocument()

    const weekdayPattern = screen.getByRole('region', { name: 'Quando os preços sobem' })
    expect(within(weekdayPattern).getByText('seg')).toBeInTheDocument()
    expect(within(weekdayPattern).getByText('sáb')).toBeInTheDocument()
    expect(within(weekdayPattern).getByText('107,4')).toBeInTheDocument()
    expect(within(weekdayPattern).getByText('94,3')).toBeInTheDocument()

    expect(screen.queryByText('Sem chute, sem planilha')).not.toBeInTheDocument()
    expect(screen.getByText(/Última coleta em 13 de dezembro de 2026/)).toBeInTheDocument()

    const table = await findRoutesTable()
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
    await findRoutesTable()

    const goodTab = screen.getByRole('tab', { name: /^Bom preço/ })
    expect(goodTab).toHaveAttribute('aria-selected', 'false')
    await user.click(goodTab)

    expect(goodTab).toHaveAttribute('aria-selected', 'true')
    const table = routesTable()
    expect(within(table).getAllByRole('link')).toHaveLength(1)
    expect(within(table).getByRole('link', { name: /SSA para GIG/ })).toHaveAttribute(
      'href',
      '/rotas/6',
    )
    expect(within(table).queryByText('R$ 620,00')).not.toBeInTheDocument()

    await user.click(screen.getByRole('tab', { name: /^Todos/ }))
    expect(within(routesTable()).getAllByRole('link')).toHaveLength(4)
  })

  it('reads the initial filter from the URL', async () => {
    server.use(http.get('*/api/routes', () => HttpResponse.json(allRoutes)))

    renderPage('/?status=ABOVE_NORMAL')

    await findRoutesTable()
    expect(screen.getByRole('tab', { name: /^Acima do normal/ })).toHaveAttribute(
      'aria-selected',
      'true',
    )
    const table = routesTable()
    expect(within(table).getAllByRole('link')).toHaveLength(1)
    expect(within(table).getByText('R$ 791,81')).toBeInTheDocument()
  })

  it('searches by city or airport code and handles an empty search', async () => {
    server.use(http.get('*/api/routes', () => HttpResponse.json(allRoutes)))
    const user = userEvent.setup()

    renderPage()
    await findRoutesTable()

    const search = screen.getByRole('searchbox', { name: 'Buscar viagens' })
    await user.type(search, 'recife')

    expect(within(routesTable()).getAllByRole('link')).toHaveLength(1)
    expect(within(routesTable()).getByText('R$ 620,00')).toBeInTheDocument()
    expect(screen.getByRole('tab', { name: /^Todos/ })).toHaveTextContent('1')

    await user.clear(search)
    await user.type(search, 'lisboa')

    expect(await screen.findByText('Nenhuma rota encontrada')).toBeInTheDocument()
    const region = screen.getByRole('region', { name: 'Rotas monitoradas' })
    expect(within(region).queryByRole('table')).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Limpar busca' }))
    expect(within(routesTable()).getAllByRole('link')).toHaveLength(4)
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
    expect(
      screen.queryByRole('region', { name: 'Rotas monitoradas' }),
    ).not.toBeInTheDocument()

    server.use(http.get('*/api/routes', () => HttpResponse.json(allRoutes)))
    await user.click(screen.getByRole('button', { name: 'Tentar novamente' }))

    expect(await findRoutesTable()).toBeInTheDocument()
    expect(within(routesTable()).getAllByRole('link')).toHaveLength(4)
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
    await findRoutesTable()

    await user.click(screen.getByRole('tab', { name: /^Acima do normal/ }))

    expect(await screen.findByText('Nenhuma rota neste filtro')).toBeInTheDocument()
    const region = screen.getByRole('region', { name: 'Rotas monitoradas' })
    expect(within(region).queryByRole('table')).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Ver todas' }))
    expect(within(routesTable()).getAllByRole('link')).toHaveLength(3)
  })

  it('lists saved simulated alerts and lets the person remove them', async () => {
    window.localStorage.setItem(
      ALERTS_STORAGE_KEY,
      JSON.stringify([
        { routeId: 6, targetCents: 28000 },
        { routeId: 1, targetCents: 65000 },
      ]),
    )
    server.use(http.get('*/api/routes', () => HttpResponse.json(allRoutes)))
    const user = userEvent.setup()

    renderPage()

    const alerts = await screen.findByRole('region', { name: 'Alertas simulados' })
    expect(within(alerts).getByRole('link', { name: /SSA.*GIG/ })).toHaveAttribute(
      'href',
      '/rotas/6',
    )
    expect(within(alerts).getByText('2 alertas salvos')).toBeInTheDocument()
    expect(within(alerts).getByText('Dispararia agora')).toBeInTheDocument()
    expect(within(alerts).getByText('R$ 280,00')).toBeInTheDocument()
    expect(within(alerts).getByText('R$ 650,00')).toBeInTheDocument()
    expect(within(alerts).getByText('R$ 141,81')).toBeInTheDocument()
    expect(within(alerts).getByText('(17,9%)')).toBeInTheDocument()

    await user.click(
      within(alerts).getByRole('button', { name: 'Remover alerta de SSA para GIG' }),
    )

    expect(within(alerts).queryByRole('link', { name: /SSA.*GIG/ })).not.toBeInTheDocument()
    expect(JSON.parse(window.localStorage.getItem(ALERTS_STORAGE_KEY) ?? '[]')).toEqual([
      { routeId: 1, targetCents: 65000 },
    ])

    await user.click(
      within(alerts).getByRole('button', { name: 'Remover alerta de GRU para GIG' }),
    )

    expect(screen.queryByRole('region', { name: 'Alertas simulados' })).not.toBeInTheDocument()
  })

  it('renders route cards instead of the table on small screens', async () => {
    setMatchMedia(false)
    server.use(http.get('*/api/routes', () => HttpResponse.json(allRoutes)))

    renderPage()

    const routes = await screen.findByRole('region', { name: 'Rotas monitoradas' })
    expect(within(routes).queryByRole('table')).not.toBeInTheDocument()
    const cards = within(routes).getAllByRole('link')
    expect(cards).toHaveLength(4)
    expect(screen.getByText('11,6% abaixo do preço típico de R$ 298,07.')).toBeInTheDocument()
  })
})

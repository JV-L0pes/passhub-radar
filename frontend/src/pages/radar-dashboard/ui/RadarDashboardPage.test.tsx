import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { allSummaries } from '@/test/fixtures'
import { server } from '@/test/server'
import { RadarDashboardPage } from './RadarDashboardPage'

function renderPage() {
  return render(
    <MemoryRouter>
      <RadarDashboardPage />
    </MemoryRouter>,
  )
}

describe('RadarDashboardPage', () => {
  it('shows a loading state before rendering the monitored trips', async () => {
    server.use(http.get('*/api/trips', () => HttpResponse.json(allSummaries)))

    renderPage()

    expect(screen.getByRole('status')).toHaveTextContent('Carregando viagens monitoradas')
    expect(await screen.findByText('R$ 329,90')).toBeInTheDocument()
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })

  it('renders the radar summary and one card per monitored trip', async () => {
    server.use(http.get('*/api/trips', () => HttpResponse.json(allSummaries)))

    renderPage()

    const summary = await screen.findByRole('region', { name: /resumo do radar/i })
    expect(summary).toHaveTextContent('1 viagem com bom preço agora')
    expect(summary).toHaveTextContent('Bom preço')
    expect(summary).toHaveTextContent('Acima do normal')

    const links = await screen.findAllByRole('link')
    expect(links).toHaveLength(4)
    expect(screen.getByText('R$ 329,90')).toBeInTheDocument()
    expect(screen.getByText('R$ 769,90')).toBeInTheDocument()
    expect(screen.getByText('R$ 1.129,90')).toBeInTheDocument()
    expect(screen.getByText('R$ 449,90')).toBeInTheDocument()
  })

  it('filters the cards by classification', async () => {
    server.use(http.get('*/api/trips', () => HttpResponse.json(allSummaries)))
    const user = userEvent.setup()

    renderPage()
    await screen.findByText('R$ 329,90')

    const goodFilter = screen.getByRole('button', { name: /^Bom preço/ })
    expect(goodFilter).toHaveAttribute('aria-pressed', 'false')
    await user.click(goodFilter)

    expect(goodFilter).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getAllByRole('link')).toHaveLength(1)
    expect(screen.getByText('R$ 329,90')).toBeInTheDocument()
    expect(screen.queryByText('R$ 769,90')).not.toBeInTheDocument()
    expect(screen.queryByText('R$ 449,90')).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /^Todos/ }))
    expect(screen.getAllByRole('link')).toHaveLength(4)
  })

  it('explains the error and recovers when the person tries again', async () => {
    server.use(
      http.get('*/api/trips', () =>
        HttpResponse.json({ title: 'Erro interno' }, { status: 500 }),
      ),
    )
    const user = userEvent.setup()

    renderPage()

    expect(
      await screen.findByText('Não foi possível carregar os dados do radar. Tente novamente.'),
    ).toBeInTheDocument()
    expect(screen.queryAllByRole('link')).toHaveLength(0)

    server.use(http.get('*/api/trips', () => HttpResponse.json(allSummaries)))
    await user.click(screen.getByRole('button', { name: 'Tentar novamente' }))

    expect(await screen.findByText('R$ 329,90')).toBeInTheDocument()
    expect(screen.getAllByRole('link')).toHaveLength(4)
  })

  it('shows a helpful empty state when there are no monitored trips', async () => {
    server.use(http.get('*/api/trips', () => HttpResponse.json([])))

    renderPage()

    expect(await screen.findByText('Nenhuma viagem monitorada ainda')).toBeInTheDocument()
    expect(
      screen.getByText(
        'Assim que uma rota tiver cotações de preço registradas, ela aparece aqui com o radar.',
      ),
    ).toBeInTheDocument()
  })

  it('shows an empty filter state when the selected classification has no trips', async () => {
    server.use(
      http.get('*/api/trips', () =>
        HttpResponse.json(allSummaries.filter((trip) => trip.classification !== 'ABOVE_NORMAL')),
      ),
    )
    const user = userEvent.setup()

    renderPage()
    await screen.findByText('R$ 329,90')

    await user.click(screen.getByRole('button', { name: /^Acima do normal/ }))

    await waitFor(() => expect(screen.queryAllByRole('link')).toHaveLength(0))
    expect(screen.getByText('Nenhuma viagem neste filtro')).toBeInTheDocument()
  })
})

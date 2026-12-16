import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import { ALERTS_STORAGE_KEY } from '@/features/simulate-price-alert/model/savedAlerts'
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
  beforeEach(() => {
    window.localStorage.clear()
  })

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

  it('simulates a target alert, reflects it on the chart and saves it in the browser', async () => {
    server.use(http.get('*/api/routes/6', () => HttpResponse.json(goodDetail)))
    const user = userEvent.setup()

    const view = renderDetail(6)

    const alert = await screen.findByRole('region', { name: 'Alerta simulado' })
    const input = within(alert).getByLabelText('Preço-alvo (R$)')
    expect(input).toHaveValue('277,76')
    expect(within(alert).getByText('Dispararia hoje')).toBeInTheDocument()
    expect(within(alert).getByText('O preço atual já está no seu alvo')).toBeInTheDocument()
    expect(within(alert).getByText(/alerta dispararia agora/i)).toBeInTheDocument()
    expect(within(alert).getByText('Dias no alvo')).toBeInTheDocument()
    expect(within(alert).getByText('0 de 2')).toBeInTheDocument()
    expect(screen.getByText('Alvo do alerta')).toBeInTheDocument()

    await user.clear(input)
    expect(within(alert).getByText('Informe um preço-alvo maior que zero (ex.: 277,76).')).toBeInTheDocument()
    expect(within(alert).getByRole('button', { name: 'Salvar alerta' })).toBeDisabled()
    expect(within(alert).getByText('Digite um preço-alvo para simular o alerta.')).toBeInTheDocument()

    await user.type(input, '250,00')
    expect(within(alert).getByText('Nunca apareceu no período')).toBeInTheDocument()
    expect(within(alert).getByText('O preço ainda não chegou ao seu alvo')).toBeInTheDocument()
    expect(
      within(alert).getByText(
        'Nenhum dos 2 dias anteriores teve o menor preço diário igual ou abaixo de R$ 250,00. O menor preço do período foi de R$ 285,00. Hoje, faltam R$ 13,53 (5,1%) para o preço atual de R$ 263,53 chegar ao alvo.',
      ),
    ).toBeInTheDocument()
    expect(within(alert).getByText('R$ 285,00')).toBeInTheDocument()

    await user.click(within(alert).getByRole('button', { name: /Mínimo · R\$ 192,31/ }))
    expect(input).toHaveValue('192,31')

    await user.clear(input)
    await user.type(input, '250,00')
    await user.click(within(alert).getByRole('button', { name: 'Salvar alerta' }))

    expect(within(alert).getByRole('status')).toHaveTextContent(
      'Alerta salvo neste navegador: R$ 250,00.',
    )
    expect(window.localStorage.getItem(ALERTS_STORAGE_KEY)).toBe(
      JSON.stringify([{ routeId: 6, targetCents: 25000 }]),
    )

    view.unmount()
    renderDetail(6)

    const reloaded = await screen.findByRole('region', { name: 'Alerta simulado' })
    expect(within(reloaded).getByLabelText('Preço-alvo (R$)')).toHaveValue('250,00')
    expect(within(reloaded).getByRole('status')).toHaveTextContent(
      'Alerta salvo neste navegador: R$ 250,00.',
    )
    await user.click(within(reloaded).getByRole('button', { name: 'Remover alerta' }))
    expect(within(reloaded).queryByRole('status')).not.toBeInTheDocument()
    expect(window.localStorage.getItem(ALERTS_STORAGE_KEY)).toBe('[]')
  })

  it('shows a target that already appeared in previous days even with little history', async () => {
    server.use(http.get('*/api/routes/5', () => HttpResponse.json(insufficientDetail)))

    renderDetail(5)

    const alert = await screen.findByRole('region', { name: 'Alerta simulado' })
    expect(within(alert).getByLabelText('Preço-alvo (R$)')).toHaveValue('690,00')
    expect(within(alert).getByText('Já apareceu no histórico')).toBeInTheDocument()
    expect(within(alert).getByText('O preço já chegou ao seu alvo')).toBeInTheDocument()
    expect(
      within(alert).getByText(
        'Nos 4 dias anteriores, o menor preço diário ficou igual ou abaixo de R$ 690,00 em 1 dia (25%). A última vez foi em 9 de dezembro de 2026. Hoje, faltam R$ 34,10 (4,7%) para o preço atual de R$ 724,10 chegar ao alvo.',
      ),
    ).toBeInTheDocument()
    expect(within(alert).getByText('1 de 4')).toBeInTheDocument()
    expect(within(alert).getByText('25% dos dias anteriores')).toBeInTheDocument()
    expect(within(alert).getByText('9 de dezembro de 2026')).toBeInTheDocument()
    expect(within(alert).queryByText('Atalhos do histórico')).not.toBeInTheDocument()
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

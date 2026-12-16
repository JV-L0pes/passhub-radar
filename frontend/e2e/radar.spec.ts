import { expect, test, type Page } from '@playwright/test'

const routesRegion = (page: Page) => page.getByRole('region', { name: 'Rotas monitoradas' })

async function horizontalOverflow(page: Page): Promise<number> {
  return page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
}

test.describe('Radar de preços', () => {
  test('mostra indicadores, panorama, distribuição e as seis rotas da planilha', async ({
    page,
  }) => {
    await page.goto('/')

    await expect(page.getByRole('heading', { level: 1, name: 'Radar de preços' })).toBeVisible()
    await expect(page.getByText(/dados sintéticos do piloto/i).first()).toBeVisible()
    await expect(page.getByText(/última coleta em 13 de dezembro de 2026/i)).toBeVisible()
    await expect(page.getByText('Sem chute, sem planilha')).toHaveCount(0)

    const kpis = page.getByRole('region', { name: 'Indicadores do radar' })
    await expect(kpis).toContainText(/rotas monitoradas/i)
    await expect(kpis).toContainText(/bom preço agora/i)
    await expect(kpis).toContainText(/1 rota no quartil mais barato/i)
    await expect(kpis).toContainText(/ofertas no histórico/i)
    await expect(kpis).toContainText('1008')
    await expect(kpis).toContainText(/5 rotas no quartil mais caro/i)

    const overview = page.getByRole('region', { name: 'Panorama de preços' })
    await expect(overview.getByRole('link')).toHaveCount(6)
    await expect(overview.getByRole('link', { name: /GRU.*GIG/ })).toContainText('12,2%')
    await expect(overview.getByRole('link', { name: /SSA.*GIG/ })).toContainText('11,6%')

    const distribution = page.getByRole('region', { name: 'Resultados do radar' })
    await expect(distribution).toContainText(/bom preço/i)
    await expect(distribution).toContainText(/preço normal/i)
    await expect(distribution).toContainText(/acima do normal/i)
    await expect(distribution).toContainText(/histórico insuficiente/i)
    await expect(distribution).toContainText('17%')
    await expect(distribution).toContainText('83%')

    await expect(overview.locator('svg[role="img"]')).toHaveCount(6)

    const airlineMatrix = page.getByRole('region', { name: 'Companhias por rota' })
    await expect(airlineMatrix.getByRole('columnheader', { name: 'VoeJá' })).toBeVisible()
    await expect(airlineMatrix.getByRole('columnheader', { name: 'AeroSul' })).toBeVisible()
    await expect(airlineMatrix).toContainText('R$ 701,19')
    await expect(airlineMatrix).toContainText('R$ 296,67')
    await expect(airlineMatrix).toContainText('mais barata · 68× menor')

    const weekdayPattern = page.getByRole('region', { name: 'Quando os preços sobem' })
    await expect(weekdayPattern).toContainText('107,4')
    await expect(weekdayPattern).toContainText('94,3')
    await expect(weekdayPattern.getByText('sáb')).toBeVisible()

    const routes = routesRegion(page)
    await expect(routes.getByRole('table')).toBeVisible()
    await expect(routes.getByRole('link')).toHaveCount(6)
    await expect(routes.getByRole('row').filter({ hasText: /GRU.*GIG/ })).toContainText(
      /acima do normal/i,
    )
    await expect(routes.getByRole('row').filter({ hasText: /SSA.*GIG/ })).toContainText(
      /bom preço/i,
    )
    await expect(routes.getByRole('row').filter({ hasText: /GRU.*CWB/ })).toContainText(
      /acima do normal/i,
    )
  })

  test('filtra as rotas pelos resultados do radar', async ({ page }) => {
    await page.goto('/')
    const routes = routesRegion(page)
    await expect(routes.getByRole('link')).toHaveCount(6)

    const goodTab = routes.getByRole('tab', { name: /^bom preço/i })
    await goodTab.click()
    await expect(goodTab).toHaveAttribute('aria-selected', 'true')
    await expect(routes.getByRole('link')).toHaveCount(1)
    await expect(routes.getByRole('link', { name: /SSA para GIG/ })).toBeVisible()

    await routes.getByRole('tab', { name: /^acima do normal/i }).click()
    await expect(routes.getByRole('link')).toHaveCount(5)
    await expect(routes.getByRole('link', { name: /GRU para GIG/ })).toBeVisible()

    await routes.getByRole('tab', { name: /^preço normal/i }).click()
    await expect(routes.getByRole('link')).toHaveCount(0)
    await expect(routes.getByText('Nenhuma rota neste filtro')).toBeVisible()

    await routes.getByRole('button', { name: 'Ver todas' }).click()
    await expect(routes.getByRole('link')).toHaveCount(6)
  })

  test('navega pelo menu do topo e reflete o filtro na URL', async ({ page }) => {
    await page.goto('/')

    const nav = page.getByRole('navigation', { name: 'Navegação principal' })
    await nav.getByRole('link', { name: /bom preço/i }).click()

    await expect(page).toHaveURL(/\/\?status=GOOD_PRICE$/)
    const routes = routesRegion(page)
    await expect(routes.getByRole('link')).toHaveCount(1)
    await expect(routes.getByRole('link', { name: /SSA para GIG/ })).toBeVisible()
    await expect(nav.getByRole('link', { name: /bom preço/i })).toHaveAttribute(
      'aria-current',
      'page',
    )

    await nav.getByRole('link', { name: /visão geral/i }).click()
    await expect(page).toHaveURL(/\/$/)
    await expect(routes.getByRole('link')).toHaveCount(6)
  })

  test('busca rotas por cidade ou código e limpa a busca', async ({ page }) => {
    await page.goto('/')
    const routes = routesRegion(page)
    await expect(routes.getByRole('link')).toHaveCount(6)

    const search = routes.getByRole('searchbox', { name: 'Buscar viagens' })
    await search.fill('recife')
    await expect(routes.getByRole('link')).toHaveCount(1)
    await expect(routes.getByRole('link', { name: /POA para REC/ })).toBeVisible()

    await search.fill('lisboa')
    await expect(routes.getByText('Nenhuma rota encontrada')).toBeVisible()
    await expect(routes.getByRole('link')).toHaveCount(0)

    await routes.getByRole('button', { name: 'Limpar busca' }).click()
    await expect(routes.getByRole('link')).toHaveCount(6)
  })

  test('alterna entre tema claro e escuro e persiste a escolha', async ({ page }) => {
    await page.goto('/')
    const html = page.locator('html')
    await expect(html).toHaveAttribute('data-theme', 'light')

    await page.getByRole('button', { name: /mudar para o tema escuro/i }).click()

    await expect(html).toHaveAttribute('data-theme', 'dark')
    const toLight = page.getByRole('button', { name: /mudar para o tema claro/i })
    await expect(toLight).toHaveAttribute('aria-pressed', 'true')

    await page.reload()
    await expect(html).toHaveAttribute('data-theme', 'dark')

    await page.getByRole('button', { name: /mudar para o tema claro/i }).click()
    await expect(html).toHaveAttribute('data-theme', 'light')
  })

  test('abre o detalhe de uma rota com bom preço, gráfico, ofertas e metodologia', async ({
    page,
  }) => {
    await page.goto('/')
    await routesRegion(page)
      .getByRole('link', { name: 'Ver detalhes da rota SSA para GIG' })
      .click()

    await expect(page).toHaveURL(/\/rotas\/\d+$/)
    const main = page.getByRole('main')
    await expect(main.getByRole('heading', { level: 1, name: 'SSA para GIG' })).toBeVisible()
    await expect(main.getByText(/^bom preço$/i)).toBeVisible()
    await expect(
      main.getByRole('heading', { name: 'O preço está abaixo do normal' }),
    ).toBeVisible()

    const stats = main.getByRole('region', { name: 'Números do radar' })
    await expect(stats).toContainText(/preço típico/i)
    await expect(stats).toContainText(/faixa típica/i)
    await expect(stats).toContainText(/dias no histórico/i)
    await expect(stats).toContainText('89')

    const context = main.getByRole('region', { name: 'Contexto da viagem' })
    await expect(context).toContainText(/última coleta/i)
    await expect(context).toContainText(/companhia mais barata/i)
    await expect(context).toContainText(/tendência \(7 dias\)/i)
    await expect(context).toContainText(/posição no histórico/i)

    await expect(main.getByRole('heading', { name: 'Histórico de preços' })).toBeVisible()
    await expect(main.locator('figure svg.recharts-surface').first()).toBeVisible()
    await expect(main.getByText(/^faixa típica$/i).last()).toBeVisible()

    const offers = main.getByRole('region', { name: 'Ofertas da última coleta' })
    await expect(offers).toContainText('Menor preço')
    await expect(offers).toContainText('CeuLinhas')
    await expect(offers).toContainText('RotaBrasil')
    await expect(offers).toContainText('RB8558')

    await main.getByText(/como o radar calcula/i).click()
    await expect(main.getByText(/Quartis, não média/)).toBeVisible()
  })

  test('simula um alerta de preço, salva no navegador e mostra no painel', async ({ page }) => {
    await page.goto('/rotas/6')
    const main = page.getByRole('main')
    const alerts = main.getByRole('region', { name: 'Alerta simulado' })

    await expect(alerts.getByLabel('Preço-alvo (R$)')).toHaveValue('277,76')
    await expect(alerts).toContainText('Dispararia hoje')
    await expect(alerts).toContainText('O preço atual já está no seu alvo')
    await expect(main.getByText('Alvo do alerta', { exact: true })).toBeVisible()

    const target = alerts.getByLabel('Preço-alvo (R$)')
    await target.fill('150,00')
    await expect(alerts).toContainText('Nunca apareceu no período')
    await expect(alerts).toContainText('O preço ainda não chegou ao seu alvo')
    await expect(alerts).toContainText('O menor preço do período foi de R$ 192,31.')

    await alerts.getByRole('button', { name: 'Salvar alerta' }).click()
    await expect(alerts.getByRole('status')).toContainText(
      'Alerta salvo neste navegador: R$ 150,00.',
    )

    await page.reload()
    const reloaded = page
      .getByRole('main')
      .getByRole('region', { name: 'Alerta simulado' })
    await expect(reloaded.getByLabel('Preço-alvo (R$)')).toHaveValue('150,00')
    await expect(reloaded.getByRole('button', { name: 'Remover alerta' })).toBeVisible()

    await page.goto('/')
    const panel = page.getByRole('region', { name: 'Alertas simulados' })
    await expect(panel).toContainText('SSA')
    await expect(panel).toContainText('R$ 150,00')
    await expect(panel).toContainText('R$ 263,53')
    await expect(panel).toContainText('Faltam R$ 113,53')
    await expect(panel).toContainText('(43,1%)')

    await panel.getByRole('button', { name: 'Remover alerta de SSA para GIG' }).click()
    await expect(page.getByRole('region', { name: 'Alertas simulados' })).toHaveCount(0)
  })

  test('abre o detalhe de uma rota acima do normal com as ofertas da última coleta', async ({
    page,
  }) => {
    await page.goto('/')
    await routesRegion(page)
      .getByRole('link', { name: 'Ver detalhes da rota GRU para GIG' })
      .click()

    await expect(page).toHaveURL(/\/rotas\/1$/)
    const main = page.getByRole('main')
    await expect(main.getByRole('heading', { level: 1, name: 'GRU para GIG' })).toBeVisible()
    await expect(
      main.getByRole('heading', { name: 'O preço está acima do normal' }),
    ).toBeVisible()
    await expect(main.getByText(/^acima do normal$/i)).toBeVisible()

    const offers = main.getByRole('region', { name: 'Ofertas da última coleta' })
    await expect(offers).toContainText('VoeJá')
    await expect(offers).toContainText('CeuLinhas')
    await expect(offers).toContainText('AeroSul')
    await expect(offers).toContainText('VJ4139')
  })

  test('mostra uma página de rota não encontrada para um id inexistente', async ({ page }) => {
    await page.goto('/rotas/999999')

    const main = page.getByRole('main')
    await expect(main.getByRole('heading', { name: 'Rota não encontrada' })).toBeVisible()
    await expect(main.getByRole('link', { name: /voltar ao radar/i })).toBeVisible()
  })
})

test.describe('Radar no celular', () => {
  test.use({ viewport: { width: 390, height: 844 } })

  test('painel e detalhe cabem na largura da tela sem rolagem horizontal', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByRole('heading', { level: 1, name: 'Radar de preços' })).toBeVisible()

    const routes = routesRegion(page)
    await expect(routes.getByRole('link')).toHaveCount(6)
    await expect(routes.getByRole('table')).toHaveCount(0)
    expect(await horizontalOverflow(page)).toBeLessThanOrEqual(1)

    await routes
      .getByRole('link')
      .filter({ hasText: 'Salvador' })
      .filter({ hasText: 'Rio de Janeiro' })
      .click()
    const main = page.getByRole('main')
    await expect(main.getByRole('heading', { level: 1, name: 'SSA para GIG' })).toBeVisible()
    await expect(main.getByRole('heading', { name: 'Histórico de preços' })).toBeVisible()
    await expect(main.locator('figure svg.recharts-surface').first()).toBeVisible()
    expect(await horizontalOverflow(page)).toBeLessThanOrEqual(1)
  })
})

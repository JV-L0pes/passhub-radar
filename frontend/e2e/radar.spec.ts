import { expect, test, type Page } from '@playwright/test'

const tripsRegion = (page: Page) => page.getByRole('region', { name: 'Viagens monitoradas' })

async function horizontalOverflow(page: Page): Promise<number> {
  return page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
}

test.describe('Radar de preços', () => {
  test('mostra indicadores, panorama, distribuição e as seis viagens do piloto', async ({
    page,
  }) => {
    await page.goto('/')

    await expect(page.getByRole('heading', { level: 1, name: 'Radar de preços' })).toBeVisible()
    await expect(page.getByText('Dados sintéticos do piloto')).toBeVisible()

    const kpis = page.getByRole('region', { name: 'Indicadores do radar' })
    await expect(kpis).toContainText('Viagens monitoradas')
    await expect(kpis).toContainText('Bom preço agora')
    await expect(kpis).toContainText('2 viagens no quartil mais barato')
    await expect(kpis).toContainText('Cotações no histórico')
    await expect(kpis).toContainText('380')
    await expect(kpis).toContainText('1 viagem no quartil mais caro')

    const overview = page.getByRole('region', { name: 'Panorama de preços' })
    await expect(overview.getByRole('link')).toHaveCount(6)
    await expect(overview.getByRole('link', { name: /GIG/ })).toContainText('21,7%')
    await expect(overview.getByText('Coletando histórico')).toBeVisible()

    const distribution = page.getByRole('region', { name: 'Resultados do radar' })
    await expect(distribution).toContainText('Bom preço')
    await expect(distribution).toContainText('Preço normal')
    await expect(distribution).toContainText('Acima do normal')
    await expect(distribution).toContainText('Histórico insuficiente')
    await expect(distribution).toContainText('33%')

    const trips = tripsRegion(page)
    await expect(trips.getByRole('table')).toBeVisible()
    await expect(trips.getByRole('link')).toHaveCount(6)
    await expect(trips.getByRole('row').filter({ hasText: 'GIG' })).toContainText('Bom preço')
    await expect(trips.getByRole('row').filter({ hasText: 'FLN' })).toContainText(
      'Histórico insuficiente',
    )
    await expect(trips.getByRole('row').filter({ hasText: 'FOR' })).toContainText(
      'Acima do normal',
    )
  })

  test('filtra as viagens pelos resultados do radar', async ({ page }) => {
    await page.goto('/')
    const trips = tripsRegion(page)
    await expect(trips.getByRole('link')).toHaveCount(6)

    const goodTab = trips.getByRole('tab', { name: /^Bom preço/ })
    await goodTab.click()
    await expect(goodTab).toHaveAttribute('aria-selected', 'true')
    await expect(trips.getByRole('link')).toHaveCount(2)
    await expect(trips.getByRole('link', { name: /GRU para SSA/ })).toBeVisible()
    await expect(trips.getByRole('link', { name: /GRU para REC/ })).toHaveCount(0)

    await trips.getByRole('tab', { name: /^Acima do normal/ }).click()
    await expect(trips.getByRole('link')).toHaveCount(1)
    await expect(trips.getByRole('link', { name: /GRU para FOR/ })).toBeVisible()

    await trips.getByRole('tab', { name: /^Preço normal/ }).click()
    await expect(trips.getByRole('link')).toHaveCount(2)

    await trips.getByRole('tab', { name: /^Histórico insuficiente/ }).click()
    await expect(trips.getByRole('link')).toHaveCount(1)
    await expect(trips.getByRole('link', { name: /GRU para FLN/ })).toBeVisible()

    await trips.getByRole('tab', { name: /^Todos/ }).click()
    await expect(trips.getByRole('link')).toHaveCount(6)
  })

  test('navega pelo filtro do menu lateral e reflete o resultado na URL', async ({ page }) => {
    await page.goto('/')

    const sidebar = page.locator('aside')
    await sidebar.getByRole('link', { name: 'Acima do normal' }).click()

    await expect(page).toHaveURL(/\/\?status=ABOVE_NORMAL$/)
    const trips = tripsRegion(page)
    await expect(trips.getByRole('link')).toHaveCount(1)
    await expect(trips.getByRole('link', { name: /GRU para FOR/ })).toBeVisible()
    await expect(sidebar.getByRole('link', { name: 'Acima do normal' })).toHaveAttribute(
      'aria-current',
      'page',
    )

    await sidebar.getByRole('link', { name: 'Visão geral' }).click()
    await expect(page).toHaveURL(/\/$/)
    await expect(trips.getByRole('link')).toHaveCount(6)
  })

  test('busca viagens por cidade ou código e limpa a busca', async ({ page }) => {
    await page.goto('/')
    const trips = tripsRegion(page)
    await expect(trips.getByRole('link')).toHaveCount(6)

    const search = trips.getByRole('searchbox', { name: 'Buscar viagens' })
    await search.fill('recife')
    await expect(trips.getByRole('link')).toHaveCount(1)
    await expect(trips.getByRole('link', { name: /GRU para REC/ })).toBeVisible()

    await search.fill('lisboa')
    await expect(trips.getByText('Nenhuma viagem encontrada')).toBeVisible()
    await expect(trips.getByRole('link')).toHaveCount(0)

    await trips.getByRole('button', { name: 'Limpar busca' }).click()
    await expect(trips.getByRole('link')).toHaveCount(6)
  })

  test('abre o detalhe de uma viagem com bom preço, gráfico e explicação do cálculo', async ({
    page,
  }) => {
    await page.goto('/')
    await tripsRegion(page)
      .getByRole('link', { name: 'Ver detalhes da viagem GRU para GIG' })
      .click()

    await expect(page).toHaveURL(/\/viagens\/\d+$/)
    const main = page.getByRole('main')
    await expect(main.getByRole('heading', { level: 1, name: 'GRU para GIG' })).toBeVisible()
    await expect(main.getByText('Bom preço', { exact: true })).toBeVisible()
    await expect(
      main.getByRole('heading', { name: 'O preço está abaixo do normal' }),
    ).toBeVisible()

    const stats = main.getByRole('region', { name: 'Números do radar' })
    await expect(stats).toContainText('Preço típico')
    await expect(stats).toContainText('Faixa típica')
    await expect(stats).toContainText('Cotações usadas')
    await expect(stats).toContainText('74')

    const context = main.getByRole('region', { name: 'Contexto da viagem' })
    await expect(context).toContainText('Antecedência')
    await expect(context).toContainText('Dia da semana')
    await expect(context).toContainText('Tendência (7 dias)')
    await expect(context).toContainText('Posição no histórico')

    await expect(main.getByRole('heading', { name: 'Histórico de preços' })).toBeVisible()
    await expect(main.locator('figure svg.recharts-surface').first()).toBeVisible()
    await expect(main.getByText('Faixa típica', { exact: true }).last()).toBeVisible()

    await main.getByText('Como o radar calcula').click()
    await expect(main.getByText(/Quartis, não média/)).toBeVisible()
  })

  test('mostra histórico insuficiente sem inventar um veredito de caro ou barato', async ({
    page,
  }) => {
    await page.goto('/')
    await tripsRegion(page)
      .getByRole('link', { name: 'Ver detalhes da viagem GRU para FLN' })
      .click()

    const main = page.getByRole('main')
    await expect(
      main.getByRole('heading', { name: 'Ainda não dá para dizer se está caro ou barato' }),
    ).toBeVisible()
    await expect(main.getByRole('region', { name: 'Histórico em formação' })).toContainText(
      '4 de 14 cotações anteriores',
    )
    await expect(main.getByText('Preço típico', { exact: true })).toHaveCount(0)
    await expect(main.getByText('Histórico insuficiente', { exact: true })).toBeVisible()
    await expect(main.getByRole('heading', { name: 'Histórico de preços' })).toBeVisible()
    await expect(main.getByRole('region', { name: 'Contexto da viagem' })).toContainText(
      'Antecedência',
    )
  })

  test('mostra uma página de viagem não encontrada para um id inexistente', async ({ page }) => {
    await page.goto('/viagens/999999')

    const main = page.getByRole('main')
    await expect(main.getByRole('heading', { name: 'Viagem não encontrada' })).toBeVisible()
    await expect(main.getByRole('link', { name: 'Voltar ao radar' })).toBeVisible()
  })
})

test.describe('Radar no celular', () => {
  test.use({ viewport: { width: 390, height: 844 } })

  test('painel e detalhe cabem na largura da tela sem rolagem horizontal', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByRole('heading', { level: 1, name: 'Radar de preços' })).toBeVisible()

    const trips = tripsRegion(page)
    await expect(trips.getByRole('link')).toHaveCount(6)
    await expect(trips.getByRole('table')).toHaveCount(0)
    expect(await horizontalOverflow(page)).toBeLessThanOrEqual(1)

    await trips
      .getByRole('link')
      .filter({ hasText: 'GIG' })
      .click()
    const main = page.getByRole('main')
    await expect(main.getByRole('heading', { level: 1, name: 'GRU para GIG' })).toBeVisible()
    await expect(main.getByRole('heading', { name: 'Histórico de preços' })).toBeVisible()
    await expect(main.locator('figure svg.recharts-surface').first()).toBeVisible()
    expect(await horizontalOverflow(page)).toBeLessThanOrEqual(1)
  })
})

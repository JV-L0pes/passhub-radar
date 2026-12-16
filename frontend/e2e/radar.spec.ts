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
    await expect(page.getByText(/dados sintéticos do piloto/i).first()).toBeVisible()

    const kpis = page.getByRole('region', { name: 'Indicadores do radar' })
    await expect(kpis).toContainText(/viagens monitoradas/i)
    await expect(kpis).toContainText(/bom preço agora/i)
    await expect(kpis).toContainText(/2 viagens no quartil mais barato/i)
    await expect(kpis).toContainText(/cotações no histórico/i)
    await expect(kpis).toContainText('380')
    await expect(kpis).toContainText(/1 viagem no quartil mais caro/i)

    const overview = page.getByRole('region', { name: 'Panorama de preços' })
    await expect(overview.getByRole('link')).toHaveCount(6)
    await expect(overview.getByRole('link', { name: /GIG/ })).toContainText('21,7%')
    await expect(overview.getByText(/coletando histórico/i)).toBeVisible()

    const distribution = page.getByRole('region', { name: 'Resultados do radar' })
    await expect(distribution).toContainText(/bom preço/i)
    await expect(distribution).toContainText(/preço normal/i)
    await expect(distribution).toContainText(/acima do normal/i)
    await expect(distribution).toContainText(/histórico insuficiente/i)
    await expect(distribution).toContainText('33%')

    const trips = tripsRegion(page)
    await expect(trips.getByRole('table')).toBeVisible()
    await expect(trips.getByRole('link')).toHaveCount(6)
    await expect(trips.getByRole('row').filter({ hasText: 'GIG' })).toContainText(/bom preço/i)
    await expect(trips.getByRole('row').filter({ hasText: 'FLN' })).toContainText(
      /histórico insuficiente/i,
    )
    await expect(trips.getByRole('row').filter({ hasText: 'FOR' })).toContainText(
      /acima do normal/i,
    )
  })

  test('filtra as viagens pelos resultados do radar', async ({ page }) => {
    await page.goto('/')
    const trips = tripsRegion(page)
    await expect(trips.getByRole('link')).toHaveCount(6)

    const goodTab = trips.getByRole('tab', { name: /^bom preço/i })
    await goodTab.click()
    await expect(goodTab).toHaveAttribute('aria-selected', 'true')
    await expect(trips.getByRole('link')).toHaveCount(2)
    await expect(trips.getByRole('link', { name: /GRU para SSA/ })).toBeVisible()
    await expect(trips.getByRole('link', { name: /GRU para REC/ })).toHaveCount(0)

    await trips.getByRole('tab', { name: /^acima do normal/i }).click()
    await expect(trips.getByRole('link')).toHaveCount(1)
    await expect(trips.getByRole('link', { name: /GRU para FOR/ })).toBeVisible()

    await trips.getByRole('tab', { name: /^preço normal/i }).click()
    await expect(trips.getByRole('link')).toHaveCount(2)

    await trips.getByRole('tab', { name: /^histórico insuficiente/i }).click()
    await expect(trips.getByRole('link')).toHaveCount(1)
    await expect(trips.getByRole('link', { name: /GRU para FLN/ })).toBeVisible()

    await trips.getByRole('tab', { name: /^todos/i }).click()
    await expect(trips.getByRole('link')).toHaveCount(6)
  })

  test('navega pelo menu do topo e reflete o filtro na URL', async ({ page }) => {
    await page.goto('/')

    const nav = page.getByRole('navigation', { name: 'Navegação principal' })
    await nav.getByRole('link', { name: /bom preço/i }).click()

    await expect(page).toHaveURL(/\/\?status=GOOD_PRICE$/)
    const trips = tripsRegion(page)
    await expect(trips.getByRole('link')).toHaveCount(2)
    await expect(trips.getByRole('link', { name: /GRU para SSA/ })).toBeVisible()
    await expect(nav.getByRole('link', { name: /bom preço/i })).toHaveAttribute(
      'aria-current',
      'page',
    )

    await nav.getByRole('link', { name: /visão geral/i }).click()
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

  test('alterna entre tema claro e escuro e persiste a escolha', async ({ page }) => {
    await page.goto('/')
    const html = page.locator('html')
    await expect(html).toHaveAttribute('data-theme', 'light')

    const toDark = page.getByRole('button', { name: /mudar para o tema escuro/i })
    await toDark.click()

    await expect(html).toHaveAttribute('data-theme', 'dark')
    const toLight = page.getByRole('button', { name: /mudar para o tema claro/i })
    await expect(toLight).toBeVisible()
    await expect(toLight).toHaveAttribute('aria-pressed', 'true')

    await page.reload()
    await expect(html).toHaveAttribute('data-theme', 'dark')

    await page.getByRole('button', { name: /mudar para o tema claro/i }).click()
    await expect(html).toHaveAttribute('data-theme', 'light')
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
    await expect(main.getByText(/^bom preço$/i)).toBeVisible()
    await expect(
      main.getByRole('heading', { name: 'O preço está abaixo do normal' }),
    ).toBeVisible()

    const stats = main.getByRole('region', { name: 'Números do radar' })
    await expect(stats).toContainText(/preço típico/i)
    await expect(stats).toContainText(/faixa típica/i)
    await expect(stats).toContainText(/cotações usadas/i)
    await expect(stats).toContainText('74')

    const context = main.getByRole('region', { name: 'Contexto da viagem' })
    await expect(context).toContainText(/antecedência/i)
    await expect(context).toContainText(/dia da semana/i)
    await expect(context).toContainText(/tendência \(7 dias\)/i)
    await expect(context).toContainText(/posição no histórico/i)

    await expect(main.getByRole('heading', { name: 'Histórico de preços' })).toBeVisible()
    await expect(main.locator('figure svg.recharts-surface').first()).toBeVisible()
    await expect(main.getByText(/^faixa típica$/i).last()).toBeVisible()

    await main.getByText(/como o radar calcula/i).click()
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
      /4 de 14 cotações anteriores/i,
    )
    await expect(main.getByText(/^preço típico$/i)).toHaveCount(0)
    await expect(main.getByText(/^histórico insuficiente$/i)).toBeVisible()
    await expect(main.getByRole('heading', { name: 'Histórico de preços' })).toBeVisible()
    await expect(main.getByRole('region', { name: 'Contexto da viagem' })).toContainText(
      /antecedência/i,
    )
  })

  test('mostra uma página de viagem não encontrada para um id inexistente', async ({ page }) => {
    await page.goto('/viagens/999999')

    const main = page.getByRole('main')
    await expect(main.getByRole('heading', { name: 'Viagem não encontrada' })).toBeVisible()
    await expect(main.getByRole('link', { name: /voltar ao radar/i })).toBeVisible()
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

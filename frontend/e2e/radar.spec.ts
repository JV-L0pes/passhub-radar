import { expect, test, type Page } from '@playwright/test'

const tripLinks = (page: Page) => page.locator('a[href^="/viagens/"]')

async function horizontalOverflow(page: Page): Promise<number> {
  return page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
}

test.describe('Radar de preços', () => {
  test('lista as seis viagens do piloto com os quatro resultados possíveis', async ({ page }) => {
    await page.goto('/')

    await expect(
      page.getByRole('heading', { level: 1, name: /Saiba se o preço de hoje é bom/ }),
    ).toBeVisible()

    const summary = page.getByRole('region', { name: 'Resumo do radar' })
    await expect(summary).toContainText('2 viagens com bom preço agora')
    await expect(summary).toContainText('Bom preço')
    await expect(summary).toContainText('Preço normal')
    await expect(summary).toContainText('Acima do normal')
    await expect(summary).toContainText('Histórico insuficiente')

    await expect(tripLinks(page)).toHaveCount(6)
    await expect(tripLinks(page).filter({ hasText: 'GRU' }).filter({ hasText: 'GIG' })).toContainText(
      'Bom preço',
    )
    await expect(tripLinks(page).filter({ hasText: 'GRU' }).filter({ hasText: 'FLN' })).toContainText(
      'Histórico insuficiente',
    )
    await expect(page.getByText('Dados sintéticos do piloto')).toBeVisible()
  })

  test('filtra as viagens por resultado do radar', async ({ page }) => {
    await page.goto('/')
    await expect(tripLinks(page)).toHaveCount(6)

    const goodFilter = page.getByRole('button', { name: /^Bom preço/ })
    await goodFilter.click()
    await expect(goodFilter).toHaveAttribute('aria-pressed', 'true')
    await expect(tripLinks(page)).toHaveCount(2)
    await expect(tripLinks(page).filter({ hasText: 'SSA' })).toBeVisible()
    await expect(tripLinks(page).filter({ hasText: 'REC' })).toHaveCount(0)

    await page.getByRole('button', { name: /^Acima do normal/ }).click()
    await expect(tripLinks(page)).toHaveCount(1)
    await expect(tripLinks(page).filter({ hasText: 'FOR' })).toBeVisible()

    await page.getByRole('button', { name: /^Preço normal/ }).click()
    await expect(tripLinks(page)).toHaveCount(2)

    await page.getByRole('button', { name: /^Histórico insuficiente/ }).click()
    await expect(tripLinks(page)).toHaveCount(1)
    await expect(tripLinks(page).filter({ hasText: 'FLN' })).toBeVisible()

    await page.getByRole('button', { name: /^Todos/ }).click()
    await expect(tripLinks(page)).toHaveCount(6)
  })

  test('abre o detalhe de uma viagem com bom preço, gráfico e explicação do cálculo', async ({
    page,
  }) => {
    await page.goto('/')
    await tripLinks(page).filter({ hasText: 'GIG' }).click()

    await expect(page).toHaveURL(/\/viagens\/\d+$/)
    await expect(page.getByRole('heading', { level: 1, name: 'GRU para GIG' })).toBeVisible()
    await expect(page.getByText('Bom preço', { exact: true })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'O preço está abaixo do normal' })).toBeVisible()

    const stats = page.getByRole('region', { name: 'Números do radar' })
    await expect(stats).toContainText('Preço típico')
    await expect(stats).toContainText('Faixa típica')
    await expect(stats).toContainText('Cotações usadas')
    await expect(stats).toContainText('74')

    const context = page.getByRole('region', { name: 'Contexto da viagem' })
    await expect(context).toContainText('Antecedência')
    await expect(context).toContainText('Dia da semana')
    await expect(context).toContainText('Tendência (7 dias)')
    await expect(context).toContainText('Posição no histórico')

    await expect(page.getByRole('heading', { name: 'Histórico de preços' })).toBeVisible()
    await expect(page.locator('figure svg.recharts-surface').first()).toBeVisible()
    await expect(page.getByText('Faixa típica', { exact: true }).last()).toBeVisible()

    await page.getByText('Como o radar calcula').click()
    await expect(page.getByText(/Quartis, não média/)).toBeVisible()
  })

  test('mostra histórico insuficiente sem inventar um veredito de caro ou barato', async ({
    page,
  }) => {
    await page.goto('/')
    await tripLinks(page).filter({ hasText: 'FLN' }).click()

    await expect(
      page.getByRole('heading', { name: 'Ainda não dá para dizer se está caro ou barato' }),
    ).toBeVisible()
    await expect(page.getByRole('region', { name: 'Histórico em formação' })).toContainText(
      '4 de 14 cotações anteriores',
    )
    await expect(page.getByText('Preço típico', { exact: true })).toHaveCount(0)
    await expect(page.getByText('Histórico insuficiente', { exact: true })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Histórico de preços' })).toBeVisible()
    await expect(page.getByRole('region', { name: 'Contexto da viagem' })).toContainText(
      'Antecedência',
    )
  })

  test('mostra uma página de viagem não encontrada para um id inexistente', async ({ page }) => {
    await page.goto('/viagens/999999')

    await expect(page.getByRole('heading', { name: 'Viagem não encontrada' })).toBeVisible()
    await expect(page.getByRole('link', { name: 'Voltar ao radar' })).toBeVisible()
  })
})

test.describe('Radar no celular', () => {
  test.use({ viewport: { width: 390, height: 844 } })

  test('painel e detalhe cabem na largura da tela sem rolagem horizontal', async ({ page }) => {
    await page.goto('/')
    await expect(tripLinks(page)).toHaveCount(6)
    await expect(
      page.getByRole('heading', { level: 1, name: /Saiba se o preço de hoje é bom/ }),
    ).toBeVisible()
    expect(await horizontalOverflow(page)).toBeLessThanOrEqual(1)

    await tripLinks(page).filter({ hasText: 'GIG' }).click()
    await expect(page.getByRole('heading', { level: 1, name: 'GRU para GIG' })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'Histórico de preços' })).toBeVisible()
    await expect(page.locator('figure svg.recharts-surface').first()).toBeVisible()
    expect(await horizontalOverflow(page)).toBeLessThanOrEqual(1)
  })
})

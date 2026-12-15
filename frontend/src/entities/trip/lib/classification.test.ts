import { describe, expect, it } from 'vitest'
import {
  goodDetail,
  goodSummary,
  aboveSummary,
  insufficientDetail,
  insufficientSummary,
  normalSummary,
} from '@/test/fixtures'
import {
  classificationHeadline,
  classificationLabel,
  describeDetail,
  describeSummary,
  trendLabel,
} from './classification'

describe('classificationLabel', () => {
  it('maps every classification to a short Portuguese label', () => {
    expect(classificationLabel('GOOD_PRICE')).toBe('Bom preço')
    expect(classificationLabel('NORMAL')).toBe('Preço normal')
    expect(classificationLabel('ABOVE_NORMAL')).toBe('Acima do normal')
    expect(classificationLabel('INSUFFICIENT_DATA')).toBe('Histórico insuficiente')
  })
})

describe('classificationHeadline', () => {
  it('explains the verdict in plain language', () => {
    expect(classificationHeadline('GOOD_PRICE')).toBe('O preço está abaixo do normal')
    expect(classificationHeadline('NORMAL')).toBe('O preço está dentro do normal')
    expect(classificationHeadline('ABOVE_NORMAL')).toBe('O preço está acima do normal')
    expect(classificationHeadline('INSUFFICIENT_DATA')).toBe(
      'Ainda não dá para dizer se está caro ou barato',
    )
  })
})

describe('describeSummary', () => {
  it('explains a good price comparison with the typical price', () => {
    expect(describeSummary(goodSummary)).toBe(
      '21,5% abaixo do preço típico de R$ 420,00.',
    )
  })

  it('explains a normal price comparison with the typical price', () => {
    expect(describeSummary(normalSummary)).toBe(
      '1,3% abaixo do preço típico de R$ 780,00.',
    )
  })

  it('explains an above-normal price comparison with the typical price', () => {
    expect(describeSummary(aboveSummary)).toBe(
      '28,4% acima do preço típico de R$ 880,00.',
    )
  })

  it('explains why there is no verdict when history is insufficient', () => {
    expect(describeSummary(insufficientSummary)).toBe(
      'Ainda não há histórico suficiente: 4 de 14 cotações anteriores.',
    )
  })

  it('handles a price exactly at the typical value', () => {
    expect(
      describeSummary({ ...normalSummary, variationFromTypicalPercent: 0 }),
    ).toBe('No preço típico de R$ 780,00.')
  })
})

describe('describeDetail', () => {
  it('compares the good price with the typical range and the typical price', () => {
    expect(describeDetail(goodDetail)).toBe(
      'O preço atual está abaixo da faixa típica de R$ 398,00 a R$ 510,00. São 21,5% abaixo do preço típico de R$ 420,00.',
    )
  })

  it('compares a normal price with the typical range', () => {
    expect(
      describeDetail({
        ...goodDetail,
        classification: 'NORMAL',
        statistics: {
          ...goodDetail.statistics!,
          variationFromTypicalPercent: 2.2,
        },
      }),
    ).toBe(
      'O preço atual está dentro da faixa típica de R$ 398,00 a R$ 510,00 e 2,2% acima do preço típico de R$ 420,00.',
    )
  })

  it('handles a normal price below the typical value', () => {
    expect(
      describeDetail({
        ...goodDetail,
        classification: 'NORMAL',
        statistics: {
          ...goodDetail.statistics!,
          variationFromTypicalPercent: -1.3,
        },
      }),
    ).toBe(
      'O preço atual está dentro da faixa típica de R$ 398,00 a R$ 510,00 e 1,3% abaixo do preço típico de R$ 420,00.',
    )
  })

  it('compares an above-normal price with the typical range', () => {
    expect(
      describeDetail({
        ...goodDetail,
        classification: 'ABOVE_NORMAL',
        statistics: {
          ...goodDetail.statistics!,
          variationFromTypicalPercent: 28.4,
        },
      }),
    ).toBe(
      'O preço atual está acima da faixa típica de R$ 398,00 a R$ 510,00. São 28,4% acima do preço típico de R$ 420,00.',
    )
  })

  it('explains how many quotations are still missing', () => {
    expect(describeDetail(insufficientDetail)).toBe(
      'São 4 cotações anteriores e o radar precisa de pelo menos 14 para comparar com segurança.',
    )
  })
})

describe('trendLabel', () => {
  it('describes falling, rising and stable trends', () => {
    expect(trendLabel('DOWN', -4.2)).toBe('Caiu 4,2% em 7 dias')
    expect(trendLabel('UP', 1)).toBe('Subiu 1% em 7 dias')
    expect(trendLabel('STABLE', 0.5)).toBe('Estável: 0,5% em 7 dias')
  })

  it('explains when there is not enough history for a trend', () => {
    expect(trendLabel('UNKNOWN', null)).toBe('Ainda sem 7 dias de histórico')
  })
})

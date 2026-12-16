import { cn } from 'cn'
import type { Offer } from '@/entities/route/model/types'
import { formatBRL, formatDate, formatPercent } from '@/shared/lib/format'

interface LatestOffersProps {
  offers: Offer[]
  observedDate: string
  className?: string
}

export function LatestOffers({ offers, observedDate, className }: LatestOffersProps) {
  const cheapest = offers[0]?.priceCents ?? 0

  return (
    <section
      aria-labelledby="latest-offers-title"
      className={cn('border-t border-rule pt-5', className)}
    >
      <p className="label text-ash">Ofertas</p>
      <h2
        id="latest-offers-title"
        className="display mt-3 text-[clamp(1.5rem,2.2vw,1.9rem)] text-ink"
      >
        Ofertas da última coleta
      </h2>
      <p className="mt-2 max-w-[60ch] text-sm text-ash">
        Comparação entre as ofertas disponíveis em {formatDate(observedDate)} para esta rota.
      </p>

      <ul className="mt-6 border-t border-rule">
        {offers.map((offer, index) => {
          const difference =
            cheapest > 0 ? ((offer.priceCents - cheapest) / cheapest) * 100 : 0
          const isCheapest = index === 0
          return (
            <li
              key={`${offer.airline}-${offer.flightNumber}`}
              className="grid grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-4 border-b border-rule py-4 sm:grid-cols-[minmax(0,1fr)_8rem_auto_4.5rem] sm:gap-6"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-[11px] font-medium tracking-[0.08em] text-ink uppercase">
                    {offer.airline}
                  </span>
                  {isCheapest && (
                    <span className="label border border-good-line bg-good-soft px-1.5 py-1 text-[0.55rem] leading-none text-good-ink">
                      Menor preço
                    </span>
                  )}
                </div>
                <p className="label mt-1.5 text-[0.55rem] text-ash sm:hidden">
                  {offer.flightNumber}
                </p>
              </div>
              <p className="label hidden text-ash sm:block">{offer.flightNumber}</p>
              <p className="text-right text-sm font-semibold tracking-[-0.01em] text-ink tabular-nums">
                {formatBRL(offer.priceCents)}
              </p>
              <p
                className={cn(
                  'label w-16 text-right text-[0.55rem] tabular-nums',
                  isCheapest ? 'text-ash' : 'text-brick',
                )}
              >
                {isCheapest ? 'menor' : `+${formatPercent(difference)}`}
              </p>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

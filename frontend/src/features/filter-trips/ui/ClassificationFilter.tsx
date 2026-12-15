import { cn } from 'cn'
import { FILTER_ORDER, filterLabel, type TripFilter } from '../model/tripFilter'

interface ClassificationFilterProps {
  value: TripFilter
  counts: Record<TripFilter, number>
  onChange: (value: TripFilter) => void
}

export function ClassificationFilter({ value, counts, onChange }: ClassificationFilterProps) {
  return (
    <div
      role="group"
      aria-label="Filtrar viagens por resultado do radar"
      className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 py-1"
    >
      {FILTER_ORDER.map((filter) => {
        const active = filter === value
        return (
          <button
            key={filter}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(filter)}
            className={cn(
              'inline-flex shrink-0 items-center gap-2 rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none active:translate-y-px',
              active
                ? 'border-brand bg-brand text-primary-foreground'
                : 'border-border bg-card text-foreground hover:border-brand/30 hover:bg-accent/60',
            )}
          >
            <span>{filterLabel(filter)}</span>
            <span
              className={cn(
                'rounded-full px-1.5 py-0.5 text-xs tabular-nums',
                active ? 'bg-white/15 text-primary-foreground' : 'bg-muted text-muted-foreground',
              )}
            >
              {counts[filter]}
            </span>
          </button>
        )
      })}
    </div>
  )
}

import { Tabs, TabsList, TabsTrigger } from '@/shared/ui/tabs'
import { FILTER_ORDER, filterLabel, type TripFilter } from '../model/tripFilter'

interface ClassificationFilterProps {
  value: TripFilter
  counts: Record<TripFilter, number>
  onChange: (value: TripFilter) => void
}

export function ClassificationFilter({ value, counts, onChange }: ClassificationFilterProps) {
  return (
    <Tabs value={value} onValueChange={(next) => onChange(next as TripFilter)} className="gap-0">
      <TabsList className="no-scrollbar h-9 max-w-full justify-start overflow-x-auto bg-muted/70 p-1">
        {FILTER_ORDER.map((filter) => (
          <TabsTrigger
            key={filter}
            value={filter}
            className="h-7 shrink-0 rounded-md px-2.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground data-active:bg-primary data-active:text-primary-foreground data-active:shadow-none sm:px-3"
          >
            {filterLabel(filter)}
            <span className="ml-1 text-[11px] tabular-nums opacity-60">{counts[filter]}</span>
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  )
}

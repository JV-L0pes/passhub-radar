import { Tabs, TabsList, TabsTrigger } from '@/shared/ui/tabs'
import { FILTER_ORDER, filterLabel, type RouteFilter } from '../model/routeFilter'

interface ClassificationFilterProps {
  value: RouteFilter
  counts: Record<RouteFilter, number>
  onChange: (value: RouteFilter) => void
}

export function ClassificationFilter({ value, counts, onChange }: ClassificationFilterProps) {
  return (
    <Tabs value={value} onValueChange={(next) => onChange(next as RouteFilter)} className="gap-0">
      <TabsList>
        {FILTER_ORDER.map((filter) => (
          <TabsTrigger key={filter} value={filter}>
            {filterLabel(filter)}
            <span className="ml-1.5 text-[0.55rem] tabular-nums opacity-60">{counts[filter]}</span>
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  )
}

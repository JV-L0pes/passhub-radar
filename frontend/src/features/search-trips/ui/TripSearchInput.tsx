import { MagnifyingGlass, X } from '@phosphor-icons/react'
import { Input } from '@/shared/ui/input'

interface TripSearchInputProps {
  value: string
  onChange: (value: string) => void
}

export function TripSearchInput({ value, onChange }: TripSearchInputProps) {
  return (
    <div className="relative w-full sm:w-64">
      <MagnifyingGlass
        size={15}
        className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted-foreground"
        aria-hidden="true"
      />
      <Input
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Buscar por rota ou cidade"
        aria-label="Buscar viagens"
        className="h-9 rounded-lg border-border bg-muted/40 pr-9 pl-9 text-sm placeholder:text-muted-foreground/70 focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/40 [&::-webkit-search-cancel-button]:hidden"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label="Limpar campo de busca"
          className="absolute top-1/2 right-2 flex size-6 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/50 focus-visible:outline-none"
        >
          <X size={13} weight="bold" aria-hidden="true" />
        </button>
      )}
    </div>
  )
}

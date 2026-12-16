import { MagnifyingGlass, X } from '@phosphor-icons/react'
import { Input } from '@/shared/ui/input'

interface RouteSearchInputProps {
  value: string
  onChange: (value: string) => void
}

export function RouteSearchInput({ value, onChange }: RouteSearchInputProps) {
  return (
    <div className="relative w-full sm:w-64">
      <MagnifyingGlass
        size={14}
        weight="bold"
        className="pointer-events-none absolute top-1/2 left-0 -translate-y-1/2 text-ash"
        aria-hidden="true"
      />
      <Input
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Buscar por rota ou cidade"
        aria-label="Buscar viagens"
        className="h-9 pr-7 pl-6 text-sm placeholder:text-ash/70 [&::-webkit-search-cancel-button]:hidden"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label="Limpar campo de busca"
          className="absolute top-1/2 right-0 flex size-6 -translate-y-1/2 items-center justify-center text-ash transition-colors hover:text-ink"
        >
          <X size={13} weight="bold" aria-hidden="true" />
        </button>
      )}
    </div>
  )
}

import { Compass } from '@phosphor-icons/react'
import { Link } from 'react-router-dom'
import { Button } from '@/shared/ui/button'

export function NotFoundPage() {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col items-center justify-center px-4 py-24 text-center sm:px-6 lg:px-8">
      <span className="flex size-12 items-center justify-center rounded-full bg-accent text-brand">
        <Compass size={24} weight="bold" aria-hidden="true" />
      </span>
      <h1 className="mt-4 text-2xl font-semibold tracking-tight text-foreground">
        Página não encontrada
      </h1>
      <p className="mt-1.5 max-w-md text-sm leading-relaxed text-muted-foreground">
        O endereço que você abriu não existe no radar. Volte ao painel para ver as viagens
        monitoradas.
      </p>
      <Button asChild className="mt-6 h-9 rounded-full px-4 text-sm">
        <Link to="/">Voltar ao radar</Link>
      </Button>
    </div>
  )
}

import { Compass } from '@phosphor-icons/react'
import { Link } from 'react-router-dom'
import { Button } from '@/shared/ui/button'
import { Card } from '@/shared/ui/card'

export function NotFoundPage() {
  return (
    <div className="mx-auto flex w-full max-w-[1440px] px-4 py-16 sm:px-6 lg:px-8">
      <Card className="w-full [--card-spacing:0]">
        <div className="flex flex-col items-center justify-center px-6 py-20 text-center">
          <span className="flex size-11 items-center justify-center rounded-full bg-muted text-muted-foreground">
            <Compass size={22} weight="bold" aria-hidden="true" />
          </span>
          <h1 className="mt-4 text-xl font-semibold tracking-tight text-foreground">
            Página não encontrada
          </h1>
          <p className="mt-1.5 max-w-md text-sm leading-relaxed text-muted-foreground">
            O endereço que você abriu não existe no radar. Volte ao painel para ver as viagens
            monitoradas.
          </p>
          <Button asChild className="mt-6 h-9 rounded-lg px-4 text-sm">
            <Link to="/">Voltar ao radar</Link>
          </Button>
        </div>
      </Card>
    </div>
  )
}

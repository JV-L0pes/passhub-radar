import { Link } from 'react-router-dom'
import { Button } from '@/shared/ui/button'

export function NotFoundPage() {
  return (
    <div className="shell py-20 sm:py-28">
      <p className="label text-ash">404 — Fora do radar</p>
      <h1 className="display mt-6 max-w-[12ch] text-[clamp(2.8rem,6.5vw,5rem)] text-ink">
        Página não encontrada
      </h1>
      <p className="mt-5 max-w-[46ch] text-base leading-relaxed text-ash">
        O endereço que você abriu não existe no radar. Volte ao painel para ver as viagens
        monitoradas.
      </p>
      <Button asChild size="lg" className="mt-8">
        <Link to="/">Voltar ao radar</Link>
      </Button>
    </div>
  )
}

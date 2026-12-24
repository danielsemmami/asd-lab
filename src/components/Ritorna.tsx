import { ArrowLeft } from 'lucide-react'
import type { ComponentProps } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { portaDa, useDa } from '../lib/ritorno'

/** Collegamento che si ricorda da dove parte. */
export function LinkDa({ nome, qui, ...altro }: ComponentProps<typeof Link> & { nome: string; qui?: string }) {
  const loc = useLocation()
  return <Link {...altro} state={portaDa(qui ?? loc.pathname + loc.search, nome)} />
}

/** Il tasto per tornare, sempre in vista in cima alla pagina di arrivo. */
export function Ritorna() {
  const { da, torna } = useDa()
  if (!da) return null
  return (
    <div className="senza-stampa sticky top-[calc(66px+env(safe-area-inset-top))] z-20 mb-4 lg:top-3">
      <button type="button" onClick={torna} className="btn btn-ink sopra !py-2.5">
        <ArrowLeft size={18} aria-hidden /> Torna {da.nome}
      </button>
    </div>
  )
}

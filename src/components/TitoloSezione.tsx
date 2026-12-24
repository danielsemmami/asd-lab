import { ArrowRight } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'

/** Titolo di una sezione, con il collegamento alla pagina che la contiene tutta. */
export function TitoloSezione({ id, children, a, vedi = 'Vedi tutti', className = '' }: { id: string; children: ReactNode; a?: string; vedi?: string; className?: string }) {
  return (
    <div className={`flex items-baseline justify-between gap-5 ${className}`}>
      <h2 id={id} className="min-w-0 font-display text-[clamp(27px,4vw,40px)] font-semibold leading-[1.12]">
        {children}
      </h2>
      {a && (
        <Link to={a} className="tocco-largo group inline-flex shrink-0 items-center gap-1.5 text-[16px] font-semibold">
          {vedi} <ArrowRight size={18} className="transition-transform duration-200 group-hover:translate-x-1" aria-hidden />
        </Link>
      )}
    </div>
  )
}

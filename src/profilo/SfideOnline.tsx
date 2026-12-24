import { Swords } from 'lucide-react'
import { Link } from 'react-router-dom'
import { corso } from '../corsi/attivo'
import { useProgress } from '../lib/progress'
import { useMie } from '../sfide/stato'

/** Vittorie, pareggi e sconfitte nel corso aperto. */
export function SfideOnline() {
  const { dati } = useMie()
  const { p } = useProgress()
  const q = dati?.punti[corso.scheda.id]
  const perse = q ? q.giocate - q.vinte - q.pari : 0
  const parti = q ? [
    { n: q.vinte, nome: q.vinte === 1 ? 'vinta' : 'vinte', c: 'var(--color-pine)' },
    { n: q.pari, nome: 'pari', c: 'var(--color-yellow)' },
    { n: perse, nome: perse === 1 ? 'persa' : 'perse', c: 'var(--color-edge)' },
  ].filter((x) => x.n > 0) : []
  return (
    <section className="paper p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="font-display text-2xl font-semibold">Sfide online</h2>
        {q && q.giocate > 0 && <span className="font-semibold">{q.punti} punti</span>}
      </div>
      {q && q.giocate > 0 ? (
        <>
          <div className="mt-4 flex h-4 gap-[2px] overflow-hidden rounded-[4px]" aria-hidden>
            {parti.map((x) => <span key={x.nome} style={{ flexGrow: x.n, background: x.c }} />)}
          </div>
          <ul className="mt-2.5 flex flex-wrap gap-x-5 gap-y-1 text-[16px]">
            {parti.map((x) => (
              <li key={x.nome} className="flex items-center gap-2">
                <span className="h-3 w-3 rounded-[3px]" style={{ background: x.c }} aria-hidden /> <span><b>{x.n}</b> {x.nome}</span>
              </li>
            ))}
          </ul>
          {!!p.best.sfide && <p className="mt-2.5 text-[16px] text-ink-soft">Il tuo punteggio più alto in una sfida è {p.best.sfide}.</p>}
        </>
      ) : <p className="mt-2 text-[16.5px] leading-relaxed text-ink-soft">Le prime partite finite compariranno qui, con le vittorie e i punti.</p>}
      <Link to="/sfide" className="btn mt-4"><Swords size={17} aria-hidden /> Vai alle sfide</Link>
    </section>
  )
}

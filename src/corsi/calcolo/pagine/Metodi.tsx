import { Search } from 'lucide-react'
import { useState } from 'react'
import { Testata } from '../../../components/Testata'
import { chInk } from '../../../lib/palette'
import { algorithms } from '../algorithms'
import { SchedaMetodo } from '../componenti/SchedaMetodo'
import { aree, chapters } from '../content/capitoli'

const semplice = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')

export default function Metodi() {
  const [cerca, setCerca] = useState('')
  const q = semplice(cerca.trim())
  const lista = algorithms.filter((a) => semplice(`${a.name} ${a.blurb} ${chapters[a.chapter - 1].title}`).includes(q))
  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-5">
        <div className="min-w-0 flex-1 basis-[420px]">
          <Testata titolo="Metodi" oggetto="lente" frasi={['Prova a dire la mossa successiva prima che la faccia lui.', 'In Prova tu ogni passaggio lo fai tu, e i numeri si possono cambiare.', 'Le matrici dell’esame puoi scriverle nei campi e seguire il conto riga per riga.']}>
            Aprine uno per vederlo lavorare un passo alla volta. Puoi mettere i tuoi numeri e poi rifare i conti a mano, con la correzione a ogni mossa.
          </Testata>
        </div>
        <label className="relative w-full sm:w-72">
          <Search size={18} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-lead" aria-hidden />
          <input value={cerca} onChange={(e) => setCerca(e.target.value)} placeholder="Cerca un metodo" aria-label="Cerca un metodo" className="field w-full !pl-10" />
        </label>
      </div>
      {aree.map((area) => {
        const suoi = lista.filter((a) => area.ch.includes(a.chapter))
        if (!suoi.length) return null
        return (
          <section key={area.id} className="mt-10" aria-labelledby={`area-${area.id}`}>
            <h2 id={`area-${area.id}`} className="flex items-center gap-3 font-display text-[clamp(24px,3.4vw,32px)] font-semibold">
              <span className="h-6 w-2 rounded-sm" style={{ background: chInk(suoi[0].chapter) }} aria-hidden />
              {area.nome}
            </h2>
            <ul className="mt-4 grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 xl:grid-cols-4">
              {suoi.map((a) => (
                <li key={a.id}>
                  <SchedaMetodo a={a} />
                </li>
              ))}
            </ul>
          </section>
        )
      })}
      {!lista.length && <p className="mt-8 text-[17px]">Non c’è un metodo con questo nome. Prova con una parola più corta, oppure cerca nel formulario.</p>}
    </div>
  )
}

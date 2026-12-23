import { motion } from 'framer-motion'
import { Search } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { LabArt } from '../components/LabArt'
import { SchedaAlgo } from '../components/SchedaAlgo'
import { Testata } from '../../../components/Testata'
import { algorithms, chapters } from '../content/chapters'
import Banco from '../giocattoli/Banco'
import { giocoById, type GiocoId } from '../giocattoli/tipi'
import { chInk, medio } from '../../../lib/palette'

const LABORATORI = [
  { id: 'grafi', nome: 'Disegna un grafo', c: '#b1e0da' },
  { id: 'strutture', nome: 'Costruisci un albero', c: '#c2e3bd' },
  { id: 'gara', nome: 'Fai correre gli ordinamenti', c: '#f6d1ae' },
  { id: 'pivot', nome: 'Scegli il pivot', c: '#d6cff2' },
  { id: 'hash', nome: 'Riempi una tabella hash', c: '#f7dd95' },
]
const semplice = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')

export default function Algorithms() {
  const [params, setParams] = useSearchParams()
  const gioco = params.get('gioco') as GiocoId | null
  const [cap, setCap] = useState(0)
  const [cerca, setCerca] = useState('')
  const capitoli = useMemo(() => chapters.filter((c) => algorithms.some((a) => a.chapter === c.n)), [])
  const lista = algorithms.filter((a) => (!cap || a.chapter === cap) && semplice(`${a.name} ${a.blurb}`).includes(semplice(cerca.trim())))
  return (
    <div>
      <Testata titolo="Algoritmi" oggetto="lente" frasi={['Prima gioca, poi guarda come se la cava l’algoritmo. Di solito fa la tua stessa mossa, solo che non sbaglia mai.', 'Ogni disegno qui sotto si muove davvero. Passaci sopra e va più veloce.', 'Se uno ti piace aprilo, puoi cambiare i numeri e rifarlo a mano.']}>
        Qui si tocca tutto. Comincia da un giochino, oppure scendi e apri un algoritmo per vederlo lavorare e rifarlo a mano.
      </Testata>

      <section className="mt-7" aria-label="Giochini">
        <Banco scelto={gioco && giocoById[gioco] ? gioco : 'fila'} scegli={(id) => setParams({ gioco: id }, { replace: true })} titolo="h2" />
      </section>

      <section className="mt-16" aria-labelledby="tutti">
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
          <h2 id="tutti" className="font-display text-[clamp(28px,4vw,40px)] font-semibold">
            Guardali lavorare
          </h2>
          <label className="relative w-full sm:w-72">
            <Search size={18} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-lead" aria-hidden />
            <input value={cerca} onChange={(e) => setCerca(e.target.value)} placeholder="Cerca un algoritmo" aria-label="Cerca un algoritmo" className="field w-full !pl-10" />
          </label>
        </div>
        <div className="-mx-4 mt-4 flex gap-2 overflow-x-auto px-4 pb-2 sm:mx-0 sm:flex-wrap sm:px-0" style={{ scrollbarWidth: 'none' }} role="group" aria-label="Argomento">
          {[{ n: 0, short: 'Tutti' }, ...capitoli].map((c) => (
            <button key={c.n} type="button" onClick={() => setCap(c.n)} aria-pressed={cap === c.n} className={`min-h-10 shrink-0 rounded-full px-4 text-[15px] font-semibold transition hover:-translate-y-0.5 ${cap === c.n ? 'bg-ink text-white' : ''}`} style={cap === c.n ? undefined : { background: c.n ? medio(chInk(c.n)) : '#fff' }}>
              {c.short}
            </button>
          ))}
        </div>
        {lista.length ? (
          <ul className="mt-4 grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 xl:grid-cols-4">
            {lista.map((a) => (
              <li key={a.id}>
                <SchedaAlgo a={a} />
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-6 text-[17px] text-ink-soft">Non ne trovo nessuno con questo nome. Prova con una parola più corta.</p>
        )}
      </section>

      <section className="mt-16" aria-labelledby="costruisci">
        <h2 id="costruisci" className="font-display text-[clamp(28px,4vw,40px)] font-semibold">
          Costruiscili da te
        </h2>
        <p className="mt-2 max-w-[60ch] text-[17px] text-ink-soft">Disegni il tuo grafo o il tuo albero, poi gli fai girare sopra un algoritmo.</p>
        <ul className="mt-5 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-5">
          {LABORATORI.map((l, i) => (
            <motion.li key={l.id} initial="rest" animate="rest" whileHover="hover" whileFocus="hover" className={i === 4 ? 'max-lg:col-span-2' : ''}>
              <Link to={`/laboratorio/${l.id}`} className="salta flex h-full flex-col overflow-hidden rounded-[16px]" style={{ background: l.c }}>
                <span className={`relative block ${i === 4 ? 'aspect-[2/1] max-lg:aspect-[4/1]' : 'aspect-[2/1]'}`}>
                  <LabArt id={l.id} />
                </span>
                <span className="block flex-1 bg-white/55 px-4 py-3 font-display text-[17px] font-semibold leading-tight">{l.nome}</span>
              </Link>
            </motion.li>
          ))}
        </ul>
      </section>
    </div>
  )
}

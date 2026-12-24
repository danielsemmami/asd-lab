import { ChevronRight, Dumbbell, GraduationCap, Shuffle } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { Testata } from '../components/Testata'
import { chInk, chVars } from '../lib/palette'
import { useProgress, type Progress } from '../lib/progress'
import { makeRng } from '../lib/rng'
import { punti } from './correggi'
import { migliore, svolte } from './esiti'
import { pesca, uscite } from './genera'
import type { Famiglia, Scritto, Tipo } from './tipi'

/** Le prove dalla più vecchia alla più nuova, con l'anno di ognuna. */
const inOrdine = (s: Scritto) => [...s.prove].sort((a, b) => a.id.localeCompare(b.id))
const esce = (schema: string[], fam: Famiglia) => schema.some((x) => x.split(':')[0] === fam.id)

export function aChePunto(p: Progress, f: Famiglia) {
  const n = f.varianti.length
  if (n === 1) {
    const x = migliore(p, f, 0)
    return x === undefined ? 'da provare' : `${punti(x)} su 8`
  }
  return `${svolte(p, f)} di ${n} svolti`
}
export const volte = (n: number) => (n === 0 ? 'in nessuna prova finora' : n === 1 ? 'in una prova' : `in ${n} prove`)

/** Una casella per ogni prova, piena se l'argomento c'era. */
function Uscite({ s, fam, className = '' }: { s: Scritto; fam: Famiglia; className?: string }) {
  const prove = inOrdine(s)
  return (
    <span className={`grid gap-[3px] ${className}`} style={{ gridTemplateColumns: `repeat(${prove.length}, minmax(0, 1fr))` }} aria-hidden>
      {prove.map((x, i) => {
        const si = esce(x.schema, fam)
        const cambia = i > 0 && x.id.slice(0, 4) !== prove[i - 1].id.slice(0, 4)
        return (
          <span key={x.id} title={si ? x.nome : undefined} className={`relative grid h-5 place-items-center ${cambia ? 'before:absolute before:-left-[2px] before:top-0 before:h-full before:w-px before:bg-line' : ''}`}>
            <span className={si ? 'h-5 w-full max-w-3.5 rounded-[3px]' : 'h-[3px] w-[3px] rounded-full bg-edge/60'} style={si ? { background: 'var(--accent)' } : undefined} />
          </span>
        )
      })}
    </span>
  )
}
/** Gli anni sopra le colonne delle prove. */
function Anni({ s, className = '' }: { s: Scritto; className?: string }) {
  const prove = inOrdine(s)
  const anni = [...new Set(prove.map((x) => x.id.slice(0, 4)))]
  return (
    <span className={`grid gap-[3px] text-[14px] font-semibold text-ink-soft ${className}`} style={{ gridTemplateColumns: `repeat(${prove.length}, minmax(0, 1fr))` }} aria-hidden>
      {anni.map((a) => <span key={a} style={{ gridColumn: `span ${prove.filter((x) => x.id.startsWith(a)).length}` }}>{a}</span>)}
    </span>
  )
}

const GRIGLIA = 'md:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)_minmax(0,9.5rem)_1.5rem]'

export function IndiceScritto({ s }: { s: Scritto }) {
  const { p } = useProgress()
  const nav = useNavigate()
  const unoACaso = () => {
    const r = makeRng()
    nav(`/scritto/${pesca(s, r.pick([1, 2, 3, 4] as Tipo[]), r).id}`)
  }
  const tot = s.famiglie.reduce((t, f) => t + f.varianti.length, 0)
  const fatti = s.famiglie.reduce((t, f) => t + svolte(p, f), 0)
  return (
    <div>
      <Testata titolo="Esercizi d’esame">
        Il compito ha sempre quattro esercizi, uno per tipo e in quest’ordine. Qui trovi gli argomenti usciti nelle ultime {s.prove.length} prove. I dati cambiano ogni volta, e ti puoi correggere un passo dopo l’altro.
      </Testata>
      <div className="mt-6 flex flex-wrap gap-3">
        <button type="button" onClick={unoACaso} className="btn btn-ink"><Shuffle size={18} aria-hidden /> Uno a caso</button>
        <Link to="/esame" className="btn"><GraduationCap size={18} aria-hidden /> Prova d’esame intera</Link>
        <Link to="/esercizi?vista=brevi" className="btn"><Dumbbell size={18} aria-hidden /> Esercizi brevi per capitolo</Link>
      </div>
      {fatti > 0 && <p className="mt-4 text-[16.5px] font-medium">Ne hai svolti {fatti} su {tot}, con almeno 5 punti su 8.</p>}
      {s.tipi.map((t) => {
        const fam = s.famiglie.filter((f) => f.tipo === t.n).sort((a, b) => uscite(s, b.id) - uscite(s, a.id))
        return (
          <section key={t.n} className="mt-11" aria-labelledby={`tipo-${t.n}`}>
            <h2 id={`tipo-${t.n}`} className="font-display text-[clamp(25px,3.4vw,33px)] font-semibold">{t.n}. {t.nome}</h2>
            <p className="mt-1.5 max-w-[66ch] text-[17px] leading-relaxed text-ink-soft">{t.descrizione} All’esame conviene dedicargli circa {t.minuti} minuti.</p>
            <div className={`mt-4 hidden items-end gap-x-5 px-4 md:grid ${GRIGLIA}`}>
              <span />
              <Anni s={s} />
            </div>
            <ul className="mt-1.5 overflow-hidden rounded-(--radius-scheda) border border-line bg-white">
              {fam.map((f) => {
                const n = uscite(s, f.id)
                return (
                  <li key={f.id} className="border-b border-rule last:border-0" style={chVars(f.cap[0])}>
                    <Link to={`/scritto/${f.id}`} className={`group grid grid-cols-[minmax(0,1fr)_1.5rem] items-center gap-x-5 gap-y-2 px-4 py-3.5 transition-colors hover:bg-paper ${GRIGLIA}`}>
                      <span className="flex min-w-0 items-start gap-3">
                        <span className="mt-[5px] h-4 w-4 shrink-0 rounded-[5px]" style={{ background: chInk(f.cap[0]) }} aria-hidden />
                        <span className="min-w-0">
                          <span className="block text-[17.5px] font-semibold leading-snug group-hover:underline">{f.nome}</span>
                          <span className="mt-0.5 block text-[15px] text-ink-soft">{volte(n)}</span>
                        </span>
                      </span>
                      <Uscite s={s} fam={f} className="max-md:order-4 max-md:col-span-2" />
                      <span className="text-[15.5px] font-medium max-md:order-3 max-md:col-span-2 max-md:-mt-1.5 max-md:pl-7">{aChePunto(p, f)}</span>
                      <ChevronRight size={21} className="max-md:order-2" aria-hidden />
                    </Link>
                  </li>
                )
              })}
            </ul>
          </section>
        )
      })}
    </div>
  )
}

import { Eye, EyeOff, Printer, Search } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { inline } from '../../../components/Md'
import { Testata } from '../../../components/Testata'
import { M } from '../../../components/Tex'
import { chInk, chSoft, chVars } from '../../../lib/palette'
import { puoStampare } from '../../../lib/pwa'
import { chapters } from '../content/capitoli'
import { FORMULARIO } from '../content/formulario'

const semplice = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')

/** Le formule affiancate vanno a capo intere, non a metà. */
const pezzi = (f: string) => (f.includes('\\begin') ? [f] : f.split(/\\qquad|\\quad/).map((s) => s.trim()).filter(Boolean))

export default function Formulario() {
  const [cerca, setCerca] = useState('')
  const [cap, setCap] = useState(0)
  const [coperte, setCoperte] = useState(false)
  const [viste, setViste] = useState<Set<string>>(new Set())
  const q = semplice(cerca.trim())
  const gruppi = FORMULARIO.filter((g) => !cap || g.ch === cap)
    .map((g) => ({ ch: g.ch, voci: g.voci.filter((v) => !q || semplice(`${v.n} ${v.t} ${chapters[g.ch - 1].title}`).includes(q)) }))
    .filter((g) => g.voci.length)
  const tot = FORMULARIO.reduce((s, g) => s + g.voci.length, 0)
  const scopri = (k: string) => setViste((s) => new Set(s).add(k))
  return (
    <div className="formulario">
      <Testata titolo="Formulario" oggetto="lente" frasi={['Copri le formule e prova a dirle prima di scoprirle.', 'Se una non ti viene, apri il capitolo e guarda da dove arriva.', 'La sera prima dell’esame basta una passata qui.']}>
        Le {tot} formule del corso, ognuna con una frase che la spiega.
      </Testata>
      <div className="non-stampare sticky top-0 z-20 -mx-4 mt-6 bg-paper/95 px-4 py-3 sm:-mx-6 sm:px-6">
        <div className="flex flex-wrap items-center gap-2.5">
          <label className="relative min-w-0 flex-1 basis-56">
            <Search size={18} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-lead" aria-hidden />
            <input value={cerca} onChange={(e) => setCerca(e.target.value)} placeholder="Cerca una formula" aria-label="Cerca una formula" className="field w-full !pl-10" />
          </label>
          <button type="button" aria-pressed={coperte} onClick={() => { setCoperte(!coperte); setViste(new Set()) }} className={`btn ${coperte ? 'btn-pink' : ''}`}>
            {coperte ? <Eye size={18} /> : <EyeOff size={18} />} {coperte ? 'Mostra tutte' : 'Copri le formule'}
          </button>
          {puoStampare() && <button type="button" onClick={() => window.print()} className="btn max-sm:hidden"><Printer size={18} /> Stampa</button>}
        </div>
        <div className="-mx-4 mt-2.5 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0" style={{ scrollbarWidth: 'none' }} role="group" aria-label="Capitolo">
          {[{ n: 0, short: 'Tutte' }, ...chapters].map((c) => (
            <button key={c.n} type="button" onClick={() => setCap(c.n)} aria-pressed={cap === c.n} className={`min-h-10 shrink-0 rounded-full px-4 text-[15px] font-semibold ${cap === c.n ? 'bg-ink text-white' : ''}`} style={cap === c.n ? undefined : { background: c.n ? chSoft(c.n) : '#fff' }}>
              {c.short}
            </button>
          ))}
        </div>
      </div>
      {!gruppi.length && <p className="mt-8 text-[17px]">Nessuna formula con questo nome. Prova con una parola sola, per esempio norma o passo.</p>}
      {gruppi.map((g) => (
        <section key={g.ch} className="mt-9" style={chVars(g.ch)} aria-labelledby={`f${g.ch}`}>
          <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-b-[3px] pb-2" style={{ borderColor: chInk(g.ch) }}>
            <h2 id={`f${g.ch}`} className="font-display text-[clamp(22px,3.4vw,30px)] font-semibold">
              <span className="tabular-nums" style={{ color: chInk(g.ch) }}>{g.ch}</span> {chapters[g.ch - 1].title}
            </h2>
            <Link to={`/studia/${g.ch}`} className="link tocco non-stampare inline-flex items-center text-[15.5px]">Apri la lezione</Link>
          </div>
          <dl className="mt-1 grid gap-x-10 md:grid-cols-2">
            {g.voci.map((v) => {
              const k = `${g.ch}${v.n}`
              const nascosta = coperte && !viste.has(k)
              return (
                <div key={k} className="voce flex flex-col border-b border-line py-3.5">
                  <dt className="text-[16.5px] font-semibold">{v.n}</dt>
                  <dd className="flex flex-1 flex-col">
                    {nascosta ? (
                      <button type="button" onClick={() => scopri(k)} className="my-2 min-h-14 rounded-(--radius-scheda) border-[1.5px] border-dashed border-edge px-4 text-left text-[15.5px] font-medium text-ink-soft hover:bg-white">
                        Prova a dirla, poi tocca per scoprirla
                      </button>
                    ) : (
                      <span className="flex flex-wrap items-center gap-x-8 gap-y-2 overflow-x-auto overflow-y-hidden py-2 text-[18px]">
                        {pezzi(v.f).map((s, i) => <span key={i} className="whitespace-nowrap"><M>{`\\displaystyle ${s}`}</M></span>)}
                      </span>
                    )}
                    <span className="text-[15.5px] leading-snug text-ink-soft">{inline(v.t)}</span>
                  </dd>
                </div>
              )
            })}
          </dl>
        </section>
      ))}
    </div>
  )
}

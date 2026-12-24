import { ChevronRight, GraduationCap } from 'lucide-react'
import { useLayoutEffect, useRef } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { LinkDa } from '../components/Ritorna'
import { chInk, chVars } from '../lib/palette'
import { useProgress } from '../lib/progress'
import { makeRng } from '../lib/rng'
import { svolte } from './esiti'
import { pesca, uscite } from './genera'
import { aChePunto, volte } from './Indice'
import type { Scritto } from './tipi'

/** Il compito visto dalla pagina iniziale: quattro righe, una per esercizio. */
export function Foglio({ s }: { s: Scritto }) {
  const { p } = useProgress()
  const nav = useNavigate()
  return (
    <section className="mt-16" aria-labelledby="compito">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 id="compito" className="font-display text-[clamp(28px,4vw,40px)] font-semibold">Quattro esercizi, come al compito</h2>
          <p className="mt-1 max-w-[62ch] text-[17px] text-ink-soft">Tocca un tipo e ne arriva uno, scelto fra gli argomenti che escono più spesso.</p>
        </div>
        <span className="flex flex-wrap gap-2.5">
          <Link to="/esercizi" className="btn">Vedili tutti</Link>
          <Link to="/esame" className="btn btn-ink"><GraduationCap size={18} aria-hidden /> Prova intera</Link>
        </span>
      </div>
      <ol className="mt-5 overflow-hidden rounded-(--radius-scheda) border border-line bg-white">
        {s.tipi.map((t) => {
          const fam = s.famiglie.filter((f) => f.tipo === t.n)
          const tot = fam.reduce((x, f) => x + f.varianti.length, 0)
          const fatti = fam.reduce((x, f) => x + svolte(p, f), 0)
          return (
            <li key={t.n} className="border-b border-rule last:border-0">
              <button type="button" onClick={() => nav(`/scritto/${pesca(s, t.n, makeRng()).id}`)} className="group flex w-full items-center gap-4 px-4 py-4 text-left transition-colors hover:bg-paper sm:gap-6 sm:px-6">
                <span className="w-7 shrink-0 text-center font-display text-[40px] font-semibold leading-none sm:w-9 sm:text-[52px]" aria-hidden>{t.n}</span>
                <span className="min-w-0 flex-1">
                  <span className="block font-display text-[20px] font-semibold leading-tight group-hover:underline sm:text-[23px]">{t.nome}</span>
                  <span className="mt-1 block text-[15.5px] leading-snug text-ink-soft">{t.descrizione}</span>
                </span>
                <span className="hidden w-32 shrink-0 sm:block">
                  <span className="block text-[15px] font-medium">{fatti} di {tot} svolti</span>
                  <span className="mt-1.5 block h-2 overflow-hidden rounded-full bg-paper-deep"><span className="block h-full rounded-full bg-pine" style={{ width: `${(100 * fatti) / tot}%` }} /></span>
                </span>
                <ChevronRight size={22} className="shrink-0" aria-hidden />
              </button>
            </li>
          )
        })}
      </ol>
    </section>
  )
}

/** Gli esercizi da compito che usano un capitolo, nella sua pagina. */
export function DaCompito({ s, ch }: { s: Scritto; ch: number }) {
  const { p } = useProgress()
  const { hash } = useLocation()
  const qui = useRef<HTMLElement>(null)
  // dalla lezione si arriva direttamente qui
  useLayoutEffect(() => {
    if (hash !== '#compito') return
    const t = window.setTimeout(() => qui.current?.scrollIntoView({ block: 'start' }), 80)
    return () => window.clearTimeout(t)
  }, [hash])
  // prima quelli in cui questo è l'argomento principale
  const fam = s.famiglie.filter((f) => f.cap.includes(ch)).sort((a, b) => a.cap.indexOf(ch) - b.cap.indexOf(ch) || uscite(s, b.id) - uscite(s, a.id))
  if (!fam.length) return null
  return (
    <section ref={qui} className="mt-12 scroll-mt-24" aria-labelledby="compito">
      <h2 id="compito" className="font-display text-3xl font-semibold">Come al compito</h2>
      <p className="mt-1.5 max-w-[62ch] text-[17px] text-ink-soft">Esercizi interi, come quelli delle prove passate, in cui serve questo capitolo.</p>
      <ul className="mt-4 overflow-hidden rounded-(--radius-scheda) border border-line bg-white">
        {fam.map((f) => (
          <li key={f.id} className="border-b border-rule last:border-0" style={chVars(f.cap[0])}>
            <LinkDa nome="al capitolo" to={`/scritto/${f.id}`} className="group flex items-center gap-3.5 px-4 py-3.5 transition-colors hover:bg-paper sm:px-5">
              <span className="h-4 w-4 shrink-0 rounded-[5px]" style={{ background: chInk(f.cap[0]) }} aria-hidden />
              <span className="grid min-w-0 flex-1 gap-x-6 gap-y-0.5 sm:grid-cols-[minmax(0,1fr)_11rem_7rem] sm:items-center">
                <span className="text-[17.5px] font-semibold leading-snug group-hover:underline">{f.nome}</span>
                <span className="text-[15.5px] text-ink-soft">{volte(uscite(s, f.id))}</span>
                <span className="text-[15.5px] font-medium">{aChePunto(p, f)}</span>
              </span>
              <ChevronRight size={21} className="shrink-0" aria-hidden />
            </LinkDa>
          </li>
        ))}
      </ul>
    </section>
  )
}

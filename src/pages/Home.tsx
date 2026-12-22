import { AnimatePresence, motion } from 'framer-motion'
import { Check, Hand, MousePointerClick, Play, Sun } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { RelaxCanvas } from '../art/RelaxCanvas'
import type { RelaxHover } from '../art/relaxCore'
import { InstallStrip } from '../components/AppStrips'
import { Md } from '../components/Md'
import { Missions } from '../components/Missions'
import { PlanBand } from '../components/PlanToday'
import { Poster } from '../components/Poster'
import { ProgramMap } from '../components/ProgramMap'
import { algoById, algorithms, chapters } from '../content/chapters'
import { generators } from '../exercises'
import { FORMATS, dailyMystery, formatById, mysteryKey, type FormatId } from '../lib/arena'
import { DAILY_COUNT, dailyResults, hashStr, dailySet, dailyStreak } from '../lib/daily'
import { chInk, chOnInk } from '../lib/palette'
import { dayKey, useProgress } from '../lib/progress'
import { makeRng } from '../lib/rng'

function Hero() {
  const [hover, setHover] = useState<RelaxHover | null>(null)
  const [waves, setWaves] = useState(0)
  const { p, flag } = useProgress()
  const lastId = Object.keys(p.seen).at(-1)
  const last = lastId ? algoById[lastId] : undefined
  return (
    <section className="paper relative overflow-hidden" style={{ ['--shadow' as string]: '#ff3d9a' }}>
      <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="relative z-10 flex flex-col justify-center gap-5 border-b-2 border-ink p-6 sm:p-9 xl:border-b-0 xl:border-r-2">
          <h1 className="font-display text-[clamp(40px,7.4vw,74px)] font-black leading-[0.92] xl:text-[clamp(44px,4.3vw,72px)]" style={{ fontStretch: '118%' }}>
            <span className="overprint" data-text="Fai girare" style={{ ['--op-a' as string]: '#1d1b4b', ['--op-b' as string]: '#ff3d9a' }}>
              Fai girare
            </span>
            <br />
            <span className="overprint" data-text="gli algoritmi." style={{ ['--op-a' as string]: '#0a6fd6', ['--op-b' as string]: '#ffd60a', ['--op-x' as string]: '-4px' }}>
              gli algoritmi.
            </span>
          </h1>
          <p className="max-w-[46ch] text-[18px] leading-relaxed text-ink-soft">
            {algorithms.length} algoritmi animati sullo pseudocodice del corso. L’animazione si ferma e la mossa giusta la trovi tu. Poi {generators.length} tipi di esercizio con dati sempre nuovi, sfide ogni giorno e un libretto da riempire.
          </p>
          <div className="flex flex-wrap gap-3">
            {last ? (
              <Link to={`/algoritmo/${last.id}?vista=prova`} className="btn btn-pink !whitespace-normal text-[17px]">
                <Hand size={18} className="shrink-0" /> Riprendi {last.name}
              </Link>
            ) : (
              <Link to="/studia/1" className="btn btn-pink text-[17px]">
                <Play size={18} /> Inizia dal capitolo 1
              </Link>
            )}
            <Link to="/sfida" className="btn btn-yellow text-[17px]">
              <Sun size={18} /> Sfida del giorno
            </Link>
          </div>
        </div>
        <div className="relative min-h-[340px] xl:min-h-[560px]">
          <RelaxCanvas
            className="absolute inset-0 cursor-crosshair"
            onHover={setHover}
            onSpawn={(n) => {
              setWaves(n)
              if (n > 3) flag('art')
            }}
          />
          <AnimatePresence>
            {hover && (
              <motion.div key="tip" initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="pointer-events-none absolute z-10 whitespace-nowrap rounded-lg border-2 border-ink bg-white px-2 py-1 font-mono text-xs font-bold shadow-[2px_2px_0_#1d1b4b]" style={{ left: hover.x + 14, top: hover.y - 34 }}>
                <span className="mr-1 inline-block h-2.5 w-2.5 rounded-full align-middle" style={{ background: hover.ink }} />
                distanza {hover.d}, {hover.hops} archi
              </motion.div>
            )}
          </AnimatePresence>
          <div className="pointer-events-none absolute bottom-3 left-3 right-3 flex flex-wrap items-end justify-between gap-2">
            <p className="max-w-[300px] rounded-xl border-2 border-ink bg-white/95 px-3 py-2 text-[13px] font-semibold leading-snug shadow-[3px_3px_0_#1d1b4b]">
              <MousePointerClick size={15} className="mr-1 inline text-pink-deep" />
              Questa tavola è Dijkstra. Tocca per lanciare un’onda<span className="[@media(hover:none)]:hidden">, passa sopra un punto per vedere il suo cammino minimo</span>.
            </p>
            <Link to="/arte" className="pointer-events-auto rounded-full border-2 border-ink bg-yellow px-3 py-1 text-xs font-bold shadow-[2px_2px_0_#1d1b4b] hover:-translate-y-0.5">
              {waves > 3 ? `${waves} onde: apri la tavola` : 'Apri la tavola completa'}
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ oggi */
function Today() {
  const { p } = useProgress()
  const [day] = useState(dayKey)
  const [set] = useState(() => dailySet(day))
  const res = dailyResults(p, day)
  const done = res.length >= DAILY_COUNT
  const streak = dailyStreak(p)
  const mystery = dailyMystery(day)
  const solved = p.flags[mysteryKey(day)] ?? 0
  const date = new Date().toLocaleDateString('it-IT', { weekday: 'long', day: 'numeric', month: 'long' })
  return (
    <section className="mt-14" aria-labelledby="oggi">
      <h2 id="oggi" className="font-display text-[clamp(28px,4vw,40px)] font-black first-letter:uppercase" style={{ fontStretch: '125%' }}>
        {date}
      </h2>
      <div className="paper mt-5 grid grid-cols-1 overflow-hidden md:grid-cols-2 xl:grid-cols-[minmax(0,1.15fr)_minmax(0,1.15fr)_minmax(0,1fr)]" style={{ ['--shadow' as string]: '#ffd60a' }}>
        <Link to="/sfida" className="group flex flex-col bg-yellow p-5 transition-colors hover:bg-[#ffe14a] sm:p-6">
          <span className="font-display text-2xl font-black leading-tight">Sfida del giorno</span>
          <span className="mt-1 text-[15px] font-medium">{done ? `Fatta: ${res.filter(Boolean).length} giuste su ${DAILY_COUNT}.` : res.length ? `Te ne mancano ${DAILY_COUNT - res.length}.` : 'Sei esercizi da sei capitoli, gli stessi per tutti.'}</span>
          <span className="mt-5 grid grid-cols-3 gap-2" aria-hidden>
            {set.map((q, i) => (
              <span key={i} className="grid h-14 place-items-center rounded-xl border-2 border-ink px-1 text-center text-[13px] font-bold leading-tight transition-transform duration-200 group-hover:-translate-y-0.5" style={res[i] === 0 ? { background: '#fff' } : { background: chInk(q.gen.chapter), color: chOnInk(q.gen.chapter), transitionDelay: `${i * 25}ms` }}>
                {res[i] === 1 ? <Check size={20} strokeWidth={3.5} /> : chapters[q.gen.chapter - 1].short}
              </span>
            ))}
          </span>
          <span className="mt-auto flex flex-wrap items-center gap-3 pt-5">
            <span className="btn">{done ? 'Rivedi' : res.length ? 'Continua' : 'Inizia'}</span>
            {streak > 0 && <span className="text-[15px] font-bold">{streak === 1 ? 'Un giorno di fila' : `${streak} giorni di fila`}</span>}
          </span>
        </Link>
        <div className="border-ink p-5 max-xl:order-last max-xl:border-t-2 sm:p-6 md:max-xl:col-span-2 xl:border-l-2">
          <h3 className="font-display text-2xl font-black leading-tight">Missioni</h3>
          <Missions className="mt-2" />
        </div>
        <Link to="/arena/mistero" className="group flex flex-col border-ink bg-ink p-5 text-white max-md:border-t-2 sm:p-6 md:border-l-2">
          <span className="font-display text-2xl font-black leading-tight">Algoritmo misterioso</span>
          {solved ? (
            <span className="mt-4 text-[17px]">{solved > 1 ? `Era ${algoById[mystery.algo].name}, preso con ${7 - solved} ${7 - solved === 1 ? 'indizio' : 'indizi'}.` : `Era ${algoById[mystery.algo].name}. Domani ne arriva un altro.`}</span>
          ) : (
            <span className="mt-4 block text-[19px] font-medium leading-snug">
              <Md text={`«${mystery.clues[0]}»`} className="[&_code]:!bg-white/15 [&_code]:!text-white [&_p]:!m-0" />
            </span>
          )}
          <span className="mt-5 flex flex-col gap-2" aria-hidden>
            {[72, 88, 54].map((w, i) => (
              <span key={i} className="block h-3 rounded bg-white/20 transition-all duration-500 group-hover:bg-pink" style={{ width: `${w}%`, transitionDelay: `${i * 60}ms` }} />
            ))}
          </span>
          <span className="mt-auto pt-5">
            <span className="btn btn-pink">{solved ? 'Allenati con un altro' : 'Indovina chi è'}</span>
          </span>
        </Link>
      </div>
    </section>
  )
}

/* ---------------------------------------------------------------- formati */
function Formats() {
  const { p } = useProgress()
  // ogni giorno tre formati diversi
  const [pick] = useState<FormatId[]>(() => makeRng(hashStr(`formati-${dayKey()}`)).sample(FORMATS.filter((f) => f.id !== 'mistero'), 3).map((f) => f.id))
  return (
    <section className="mt-20" aria-labelledby="formati">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h2 id="formati" className="font-display text-[clamp(28px,4vw,40px)] font-black" style={{ fontStretch: '125%' }}>
          Se oggi non hai voglia di esercizi
        </h2>
        <Link to="/arena" className="btn">
          Tutta l’arena
        </Link>
      </div>
      <ul className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
        {pick.map((id) => (
          <li key={id} className="flex">
            <Poster f={formatById[id]} best={p.best[id]} className="w-full" />
          </li>
        ))}
      </ul>
    </section>
  )
}

/* ---------------------------------------------------------------- ripasso */
function Important() {
  const { p } = useProgress()
  const list = algorithms.filter((a) => a.important)
  const seen = list.filter((a) => (p.topics[`algo:${a.id}`]?.correct ?? 0) > 0).length
  return (
    <section className="mt-20" aria-labelledby="esame-top">
      <h2 id="esame-top" className="font-display text-[clamp(28px,4vw,40px)] font-black" style={{ fontStretch: '125%' }}>
        Quelli che tornano sempre all’esame
      </h2>
      <p className="mt-2 text-[17px] text-ink-soft">
        {seen} su {list.length} già provati. Un tocco e parti dalla prova guidata.
      </p>
      <ul className="mt-5 flex flex-wrap gap-2.5">
        {list.map((a) => {
          const ok = (p.topics[`algo:${a.id}`]?.correct ?? 0) > 0
          return (
            <li key={a.id}>
              <Link
                to={`/algoritmo/${a.id}?vista=prova`}
                className="exam-chip inline-flex items-center gap-2 rounded-xl border-2 border-ink px-3 py-1.5 text-[16px] font-bold"
                style={{ ['--c' as string]: chInk(a.chapter), ['--on' as string]: chOnInk(a.chapter), ...(ok ? { background: chInk(a.chapter), color: chOnInk(a.chapter) } : {}) }}
              >
                {ok ? <Check size={16} strokeWidth={3} aria-label="provato" /> : <span className="h-3 w-3 rounded-full border-2 border-ink" style={{ background: chInk(a.chapter) }} aria-hidden />}
                {a.name}
              </Link>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

export default function Home() {
  return (
    <div>
      <InstallStrip />
      <Hero />
      <PlanBand />
      <Today />
      <section className="mt-20" aria-labelledby="mappa">
        <h2 id="mappa" className="font-display text-[clamp(28px,4vw,40px)] font-black" style={{ fontStretch: '125%' }}>
          Il programma è un grafo
        </h2>
        <p className="mb-6 mt-2 max-w-[62ch] text-[17px] text-ink-soft">Ogni strada collega un capitolo a quelli che apre. Passa su un nodo per vedere cosa ti serve prima; l’anello scuro è la tua padronanza.</p>
        <ProgramMap />
      </section>
      <Formats />
      <Important />
      <footer className="mt-24 flex flex-wrap items-center justify-between gap-3 border-t-2 border-ink/15 pt-5 text-sm text-lead">
        <span>Basato sugli appunti del corso 37635 Algoritmi e Strutture Dati, Università di Bologna, A.A. 2025/2026. Progetto di studio non ufficiale.</span>
        <a href="./arte/rilassamento.html" className="font-bold text-ink underline decoration-pink decoration-2 underline-offset-4">
          Viewer autonomo della tavola generativa
        </a>
      </footer>
    </div>
  )
}

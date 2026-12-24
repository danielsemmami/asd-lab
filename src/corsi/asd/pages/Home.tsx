import { motion, useReducedMotion } from 'framer-motion'
import { Check, X } from 'lucide-react'
import { Suspense, lazy, useState } from 'react'
import { Link } from 'react-router-dom'
import { InstallStrip } from '../../../components/AppStrips'
import { GrafoVivo } from '../components/GrafoVivo'
import { Md } from '../../../components/Md'
import { Missions } from '../../../components/Missions'
import { PlanBand } from '../../../components/PlanToday'
import { Poster } from '../../../components/Poster'
import { ProgramMap } from '../components/ProgramMap'
import { SchedaAlgo } from '../components/SchedaAlgo'
import { UnaAlVolo } from '../../../components/UnaAlVolo'
import { algoById, algorithms, chapters } from '../content/chapters'
import { dailyMystery, mysteryKey } from '../../../lib/arena'
import { FORMATS } from '../content/formati'
import { DAILY_COUNT, dailyResults, hashStr, dailySet, dailyStreak } from '../../../lib/daily'
import { INK, chInk, chOnInk } from '../../../lib/palette'
import { dayKey, useProgress } from '../../../lib/progress'
import { makeRng } from '../../../lib/rng'
import { Richiamo } from '../../../sfide/Richiamo'
import { Foglio } from '../../../scritto/Foglio'
import { scritto } from '../scritto'

const Banco = lazy(() => import('../giocattoli/Banco'))

function Hero() {
  const { p } = useProgress()
  const lastId = Object.keys(p.seen).at(-1)
  const last = lastId ? algoById[lastId] : undefined
  return (
    <GrafoVivo>
      <h1 className="max-w-[12ch] font-display text-[clamp(38px,5vw,62px)] font-semibold leading-[1.05]">Gli algoritmi si imparano toccandoli</h1>
      <p className="mt-4 max-w-[40ch] text-[18px] leading-relaxed text-[#cdd7ec]">
        Guardali lavorare un passo alla volta, cambia i dati e poi prova tu a fare la mossa dopo. Questo grafo è già vivo, sposta un nodo.
      </p>
      <div className="relative z-10 mt-6 flex w-fit flex-wrap gap-3">
        {last ? (
          <Link to={`/algoritmo/${last.id}?vista=prova`} className="btn btn-pink !whitespace-normal text-[17px]">
            Riprendi da {last.name}
          </Link>
        ) : (
          <Link to="/studia/1" className="btn btn-pink text-[17px]">
            Comincia dal primo capitolo
          </Link>
        )}
        <button type="button" onClick={() => document.getElementById('mani')?.scrollIntoView({ behavior: 'smooth', block: 'start' })} className="btn btn-yellow text-[17px]">
          Gioca con un algoritmo
        </button>
      </div>
    </GrafoVivo>
  )
}

/* ------------------------------------------------------------------ oggi */
function Indovinello({ day }: { day: string }) {
  const { p } = useProgress()
  const mystery = dailyMystery(day)
  const solved = p.flags[mysteryKey(day)] ?? 0
  const [n, setN] = useState(1)
  const tutti = mystery.clues.length
  return (
    <div className="rounded-[16px] bg-[#d6cff2] p-5 sm:p-6">
      <h3 className="font-display text-2xl font-semibold leading-tight">Chi sono?</h3>
      {solved ? (
        <p className="mt-2 text-[17px]">{solved > 1 ? `Era ${algoById[mystery.algo].name}, e lo hai capito con ${7 - solved} ${7 - solved === 1 ? 'indizio' : 'indizi'}.` : `Era ${algoById[mystery.algo].name}. Domani ne arriva un altro.`}</p>
      ) : (
        <ul className="mt-2 flex flex-col gap-1.5" aria-live="polite">
          {mystery.clues.slice(0, n).map((c, i) => (
            <motion.li key={i} initial={i ? { opacity: 0, x: -18 } : false} animate={{ opacity: 1, x: 0 }} className="w-fit rounded-2xl rounded-tl-sm bg-white px-4 py-2.5 text-[17px] leading-snug">
              <Md text={c} className="[&_p]:!m-0" />
            </motion.li>
          ))}
        </ul>
      )}
      <div className="mt-4 flex flex-wrap gap-2.5">
        <Link to="/arena/mistero" className="btn btn-sm">
          {solved ? 'Provane un altro' : 'So chi è'}
        </Link>
        {!solved && n < Math.min(3, tutti) && (
          <button onClick={() => setN(n + 1)} className="btn btn-sm" style={{ ['--btn-bg' as string]: '#7550cf', ['--btn-fg' as string]: '#fff', ['--btn-line' as string]: '#7550cf' }}>
            Un altro indizio
          </button>
        )}
      </div>
    </div>
  )
}

function Today() {
  const { p } = useProgress()
  const fermo = useReducedMotion()
  const [day] = useState(dayKey)
  const [set] = useState(() => dailySet(day))
  const res = dailyResults(p, day)
  const done = res.length >= DAILY_COUNT
  const streak = dailyStreak(p)
  const date = new Date().toLocaleDateString('it-IT', { weekday: 'long', day: 'numeric', month: 'long' })
  return (
    <section className="mt-14" aria-labelledby="oggi">
      <h2 id="oggi" className="font-display text-[clamp(28px,4vw,40px)] font-semibold first-letter:uppercase">
        {date}
      </h2>
      <div className="mt-5 grid grid-cols-1 gap-x-10 gap-y-9 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <div className="self-start rounded-[16px] bg-[#f7dd95] p-5 sm:p-7">
          <h3 className="font-display text-2xl font-semibold leading-tight">Sei esercizi per oggi</h3>
          <p className="mt-1 text-[16.5px]">
            {done ? `Li hai finiti tutti, e ${res.filter(Boolean).length} su ${DAILY_COUNT} erano giusti.` : res.length ? `Ne hai fatti ${res.length}, te ne restano ${DAILY_COUNT - res.length}.` : 'Ognuno viene da un argomento diverso. Domani ne trovi altri sei.'}
          </p>
          <ul className="mt-5 grid grid-cols-3 gap-2.5 sm:gap-3" aria-hidden>
            {set.map((q, i) => {
              const fatto = res[i] !== undefined
              return (
                <motion.li key={i} animate={i === res.length && !fermo ? { y: [0, -7, 0] } : { y: 0 }} transition={i === res.length ? { duration: 1.5, repeat: Infinity, ease: 'easeInOut' } : undefined}>
                  <Link to="/sfida" tabIndex={-1} className="btn relative flex w-full !flex-col !gap-0.5 !whitespace-normal !px-1.5 !py-3 text-center" style={{ ['--btn-bg' as string]: fatto ? '#ffffff' : chInk(q.gen.chapter), ['--btn-fg' as string]: fatto ? INK.ink : chOnInk(q.gen.chapter), ['--btn-line' as string]: fatto ? '#dcb95a' : chInk(q.gen.chapter) }}>
                    <span className="grid h-8 place-items-center font-display text-[26px] font-semibold leading-none">{res[i] === 1 ? <Check size={26} strokeWidth={3.4} className="text-pine" /> : res[i] === 0 ? <X size={26} strokeWidth={3.4} className="text-red" /> : i + 1}</span>
                    <span className="text-[13.5px] font-semibold leading-tight">{chapters[q.gen.chapter - 1].short}</span>
                  </Link>
                </motion.li>
              )
            })}
          </ul>
          <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2">
            <Link to="/sfida" className="btn btn-pink">
              {done ? 'Rivedi le risposte' : res.length ? 'Continua' : 'Comincia'}
            </Link>
            {streak > 1 && <span className="text-[15px] text-ink-soft">Sei a {streak} giorni di fila</span>}
          </div>
        </div>
        <div className="flex flex-col gap-8">
          <div>
            <h3 className="font-display text-2xl font-semibold leading-tight">Piccoli obiettivi</h3>
            <Missions className="mt-2" />
          </div>
          <Indovinello day={day} />
        </div>
      </div>
    </section>
  )
}

/* ---------------------------------------------------------------- formati */
function Formats() {
  const { p } = useProgress()
  // ogni giorno tre formati diversi
  const [pick] = useState(() => makeRng(hashStr(`formati-${dayKey()}`)).sample(FORMATS.filter((f) => f.id !== 'mistero'), 3))
  return (
    <section className="mt-20" aria-labelledby="formati">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h2 id="formati" className="font-display text-[clamp(28px,4vw,40px)] font-semibold">
          Per imparare giocando
        </h2>
        <Link to="/arena" className="btn">
          Vedi tutti i giochi
        </Link>
      </div>
      <Richiamo className="mt-6" />
      <ul className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
        {pick.map((f) => (
          <li key={f.id} className="flex">
            <Poster f={f} best={p.best[f.id]} className="w-full" />
          </li>
        ))}
      </ul>
    </section>
  )
}

/* ------------------------------------------------------------- algoritmi */
const VETRINA = ['quick-sort', 'dijkstra', 'heapify', 'bst-insert', 'knapsack', 'kruskal', 'hanoi', 'bfs']
function Algoritmi() {
  return (
    <>
      <section className="mt-14" aria-labelledby="mani">
        <h2 id="mani" className="scroll-mt-20 font-display text-[clamp(28px,4vw,40px)] font-semibold">
          Prova con le tue mani
        </h2>
        <p className="mb-3 mt-1 max-w-[62ch] text-[17px] text-ink-soft">Dieci problemi da risolvere a mano, e dietro ognuno c’è un algoritmo famoso. Vedi se riesci a fare bene come lui.</p>
        <Suspense fallback={<div className="min-h-[640px]" />}>
          <Banco />
        </Suspense>
      </section>
      <section className="mt-16" aria-labelledby="lavorano">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 id="lavorano" className="font-display text-[clamp(28px,4vw,40px)] font-semibold">
            Guardali lavorare
          </h2>
          <Link to="/algoritmi" className="btn btn-pink">
            Aprili tutti e {algorithms.length}
          </Link>
        </div>
        <ul className="mt-5 grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-4">
          {VETRINA.map((id) => (
            <li key={id}>
              <SchedaAlgo a={algoById[id]} />
            </li>
          ))}
        </ul>
      </section>
    </>
  )
}

export default function Home() {
  return (
    <div>
      <InstallStrip />
      <Richiamo soloNovita className="mb-5" />
      <Hero />
      <Algoritmi />
      <Foglio s={scritto} />
      <Today />
      <div className="mt-16">
        <UnaAlVolo />
      </div>
      <PlanBand />
      <section className="mt-20" aria-labelledby="mappa">
        <h2 id="mappa" className="font-display text-[clamp(28px,4vw,40px)] font-semibold">
          Da dove si passa
        </h2>
        <p className="mb-6 mt-2 max-w-[62ch] text-[17px] text-ink-soft">Ogni strada porta da un argomento a quelli che si capiscono meglio dopo. Tocca un numero per vedere di cosa parla. L’anello intorno cresce man mano che lo impari.</p>
        <ProgramMap />
      </section>
      <Formats />
      <footer className="mt-20 flex flex-wrap items-center justify-between gap-3 text-[15px] text-ink-soft">
        <span>14 capitoli, {algorithms.length} algoritmi, esercizi sempre diversi.</span>
        <Link to="/arte" className="link !text-ink">
          Disegna con un algoritmo
        </Link>
      </footer>
    </div>
  )
}

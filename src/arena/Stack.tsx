import { AnimatePresence, motion } from 'framer-motion'
import { Flag, Layers } from 'lucide-react'
import { useCallback, useMemo, useRef, useState } from 'react'
import { ExerciseCard } from '../components/ExerciseCard'
import { FormatArt } from '../components/FormatArt'
import { GameOver, Intro } from '../components/GameKit'
import { generators } from '../exercises'
import { bus } from '../lib/bus'
import { chInk } from '../lib/palette'
import { useProgress } from '../lib/progress'
import { makeRng } from '../lib/rng'
import type { Q } from '../lib/arena'

const START = 3
const POP = 3
const SHOWN = 12
const VIOLET = '#7445e8'

interface Sheet {
  id: number
  color: string
  label: string
}

/** Più la pila è alta, più gli esercizi sono difficili. */
function drawFor(height: number, last: string[]): Q {
  const r = makeRng()
  const ok = (lv: number) => (height < 7 ? lv === 1 : height < 14 ? lv <= 2 : lv >= 2)
  const pool = generators.filter((g) => ok(g.level) && !last.includes(g.id))
  const gen = r.pick(pool)
  return { gen, ex: gen.gen(r) }
}

export function StackView({ sheets }: { sheets: Sheet[] }) {
  const top = sheets.slice(-SHOWN)
  const hidden = sheets.length - top.length
  const gap = 17
  return (
    <div className="relative h-[290px] overflow-hidden" role="img" aria-label={`Pila di ${sheets.length} fogli`}>
      <AnimatePresence>
        {top.map((s, i) => (
          <motion.svg key={s.id} viewBox="0 0 200 72" className="absolute bottom-3 left-1/2 w-[200px]" style={{ zIndex: i }} initial={{ y: -300, x: '-50%', rotate: -10, opacity: 0 }} animate={{ y: -i * gap, x: '-50%', rotate: (s.id % 5) - 2, opacity: 1 }} exit={{ x: '60%', y: -i * gap - 40, rotate: 35, opacity: 0, transition: { duration: 0.45 } }} transition={{ type: 'spring', stiffness: 240, damping: 20 }}>
            <path d="M8 36 L100 8 L192 36 L100 64 Z" fill={s.color} stroke="#1d1b4b" strokeWidth="2.5" strokeLinejoin="round" />
            {i === top.length - 1 && (
              <text x="100" y="41" textAnchor="middle" fontSize="15" fontWeight="900" fill="#1d1b4b" stroke="#fff" strokeWidth="4" paintOrder="stroke" style={{ fontFamily: "'Anybody Variable'", fontStretch: '125%' }}>
                {s.label}
              </text>
            )}
          </motion.svg>
        ))}
      </AnimatePresence>
      {hidden > 0 && <p className="absolute inset-x-0 bottom-0 text-center text-xs font-bold text-lead">e altri {hidden} sotto</p>}
    </div>
  )
}

export function StackGame() {
  const { record, p } = useProgress()
  const nextId = useRef(0)
  const [phase, setPhase] = useState<'intro' | 'play' | 'over'>('intro')
  const [sheets, setSheets] = useState<Sheet[]>([])
  const [peak, setPeak] = useState(START)
  const [q, setQ] = useState<Q | null>(null)
  const [recent, setRecent] = useState<string[]>([])
  const [answered, setAnswered] = useState(false)
  const [stats, setStats] = useState({ ok: 0, n: 0 })
  const [last, setLast] = useState<string>('')
  const [round, setRound] = useState(0)

  const start = useCallback(() => {
    nextId.current = START
    setSheets(Array.from({ length: START }, (_, i) => ({ id: i, color: '#ffffff', label: 'inizio' })))
    setPeak(START)
    setRecent([])
    setStats({ ok: 0, n: 0 })
    setAnswered(false)
    setLast('')
    setRound((x) => x + 1)
    setQ(drawFor(START, []))
    setPhase('play')
  }, [])

  const onResult = (ok: boolean) => {
    if (!q || answered) return
    setAnswered(true)
    record(q.gen.id, ok, 10 + q.gen.level * 4, q.gen.chapter)
    setStats((s) => ({ ok: s.ok + (ok ? 1 : 0), n: s.n + 1 }))
    const n = ok ? q.gen.level : 0
    // gli esercizi difficili valgono più fogli
    const add = Array.from({ length: n }, () => ({ id: nextId.current++, color: chInk(q.gen.chapter), label: `cap. ${q.gen.chapter}` }))
    const after = ok ? [...sheets, ...add] : sheets.slice(0, Math.max(0, sheets.length - POP))
    setSheets(after)
    setPeak((x) => Math.max(x, after.length))
    setLast(ok ? `push: ${n} ${n === 1 ? 'foglio' : 'fogli'} in cima` : `pop: ${Math.min(POP, sheets.length)} fogli in meno`)
    if (ok) window.setTimeout(() => bus.emit({ type: 'sound', kind: 'pop' }), 220)
  }
  const next = () => {
    if (!sheets.length) {
      setPhase('over')
      return
    }
    const r = [q!.gen.id, ...recent].slice(0, 8)
    setRecent(r)
    setAnswered(false)
    setRound((x) => x + 1)
    setQ(drawFor(sheets.length, r))
  }
  const best = p.best.pila ?? 0
  const mark = useMemo(() => [10, 20, 35, 50].find((x) => x > sheets.length) ?? 100, [sheets.length])

  if (phase === 'intro')
    return (
      <Intro title="La pila" ink={VIOLET} art={<FormatArt id="pila" play />} onStart={start} cta="Comincia a impilare">
        <p>
          Parti con {START} fogli. Una risposta giusta ne aggiunge da uno a tre, a seconda della difficoltà, e un errore ne toglie {POP}. La partita finisce quando la pila è vuota, e il punteggio è l’altezza massima che hai raggiunto.
        </p>
        <p className="mt-2">Man mano che sali gli esercizi diventano più difficili. Non c’è limite di tempo.</p>
      </Intro>
    )
  if (phase === 'over') return <GameOver game="pila" score={peak} unit={peak === 1 ? 'foglio' : 'fogli'} ink={VIOLET} onAgain={start} detail={`${stats.ok} risposte giuste su ${stats.n}.`} xp={peak} again="Ricomincia la pila" />

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_260px]">
      <h1 className="sr-only">La pila</h1>
      <div className="min-w-0">
        {q && <ExerciseCard key={round} ex={q.ex} gen={q.gen} onResult={onResult} onNext={answered ? next : undefined} />}
      </div>
      <aside className="paper h-fit p-4 max-lg:order-first lg:sticky lg:top-8" style={{ ['--shadow' as string]: VIOLET }}>
        <div className="flex items-end justify-between">
          <motion.span key={sheets.length} initial={{ scale: 1.4 }} animate={{ scale: 1 }} className="font-display text-6xl font-black leading-none" style={{ fontStretch: '130%' }}>
            {sheets.length}
          </motion.span>
          <span className="text-right text-sm font-bold text-ink-soft">
            prossima tacca {mark}
            <br />
            {best > 0 ? `record ${Math.max(best, peak)}` : `massimo ${peak}`}
          </span>
        </div>
        <p className="mt-1 h-5 text-sm font-bold text-ink-soft" aria-live="polite">
          {last}
        </p>
        <div className="max-lg:hidden">
          <StackView sheets={sheets} />
        </div>
        <div className="mt-2 flex h-4 gap-0.5 overflow-hidden rounded lg:hidden" aria-hidden>
          {sheets.map((s) => (
            <motion.span key={s.id} layout initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="min-w-1 flex-1 border-[1.5px] border-ink" style={{ background: s.color }} />
          ))}
        </div>
        <button onClick={() => setPhase('over')} className="btn btn-sm mt-3 w-full">
          {answered && !sheets.length ? <Layers size={15} /> : <Flag size={15} />} Fermati qui
        </button>
      </aside>
    </div>
  )
}

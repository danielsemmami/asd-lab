import { AnimatePresence, motion } from 'framer-motion'
import { Check, X } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { Navigate, useParams } from 'react-router-dom'
import { FormatArt } from '../components/FormatArt'
import { BackLink, GameOver, Hud, Intro, useCountdown } from '../../../components/GameKit'
import { T } from '../../../components/Tex'
import { algorithms } from '../content/chapters'
import { bus } from '../../../lib/bus'
import { chInk, chOnInk } from '../../../lib/palette'
import { makeRng } from '../../../lib/rng'
import { SORTS, collect, makeInput } from '../lib/sortSteps'
import { SortBars } from '../components/SortBars'

export default function Games() {
  const { id } = useParams()
  if (id === 'verofalso') return <Navigate to="/arena/verofalso" replace />
  if (id !== 'lampo' && id !== 'indovina') return <Navigate to="/arena" replace />
  return (
    <div className="mx-auto max-w-5xl">
      <BackLink />
      {id === 'lampo' ? <Lampo /> : <Indovina />}
    </div>
  )
}

/* ----------------------------------------------------- complessità lampo */
interface LampoQ {
  text: string
  sub: string
  options: string[]
  answer: number
  chapter: number
}
function makeLampo(r = makeRng()): LampoQ {
  const rows = algorithms.flatMap((a) => (a.costs ?? []).flatMap((c) => (['best', 'avg', 'worst'] as const).filter((k) => c[k]).map((k) => ({ a, c, k, v: c[k]! }))))
  const pool = [...new Set(rows.map((x) => x.v))]
  const q = r.pick(rows)
  const norm = (v: string) => v.replace(/[ΘOΩ]/g, '').replace(/\s+/g, '')
  const ok = (v: string) => v !== q.v && norm(v) !== norm(q.v)
  // prima i costi dello stesso capitolo (distrattori plausibili), poi gli altri
  const near = r.shuffle([...new Set(rows.filter((x) => x.a.chapter === q.a.chapter).map((x) => x.v))].filter(ok))
  const far = r.shuffle(pool.filter((v) => ok(v) && !near.includes(v)))
  const others: string[] = []
  for (const v of [...near, ...far]) if (others.length < 3 && !others.some((o) => norm(o) === norm(v))) others.push(v)
  const options = r.shuffle([q.v, ...others])
  const caso = q.k === 'best' ? 'caso ottimo' : q.k === 'avg' ? 'caso medio' : 'caso pessimo'
  return { text: q.c.op === q.a.name || (q.a.costs?.length ?? 0) === 1 ? q.a.name : `${q.a.name}, ${q.c.op}`, sub: caso, options, answer: options.indexOf(q.v), chapter: q.a.chapter }
}

function Lampo() {
  const ink = '#ee829c'
  const [phase, setPhase] = useState<'intro' | 'play' | 'over'>('intro')
  const [q, setQ] = useState<LampoQ>(() => makeLampo())
  const [score, setScore] = useState(0)
  const [combo, setCombo] = useState(0)
  const [stats, setStats] = useState({ ok: 0, n: 0 })
  const [flash, setFlash] = useState<{ i: number; ok: boolean } | null>(null)
  const left = useCountdown(60, phase === 'play', () => setPhase('over'))

  const start = useCallback(() => {
    setScore(0)
    setCombo(0)
    setStats({ ok: 0, n: 0 })
    setQ(makeLampo())
    setPhase('play')
  }, [])

  const answer = (i: number) => {
    if (flash) return
    const ok = i === q.answer
    setFlash({ i, ok })
    setStats((s) => ({ ok: s.ok + (ok ? 1 : 0), n: s.n + 1 }))
    if (ok) {
      setScore((s) => s + 100 + Math.min(combo, 10) * 20)
      setCombo((c) => c + 1)
      bus.emit({ type: 'sound', kind: 'ok' })
    } else {
      setCombo(0)
      bus.emit({ type: 'sound', kind: 'ko' })
    }
    window.setTimeout(
      () => {
        setFlash(null)
        setQ(makeLampo())
      },
      ok ? 280 : 900,
    )
  }

  useEffect(() => {
    if (phase !== 'play') return
    const h = (e: KeyboardEvent) => {
      const k = Number(e.key)
      if (k >= 1 && k <= 4) answer(k - 1)
    }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  })

  if (phase === 'intro')
    return (
      <Intro title="Complessità lampo" ink={ink} art={<FormatArt id="lampo" play />} onStart={start}>
        Compare il nome di un algoritmo, con il caso ottimo, medio o pessimo, e tu scegli quanto costa. Hai un minuto. Da tastiera puoi usare i tasti da 1 a 4, e se ne indovini tante di fila valgono di più.
      </Intro>
    )
  if (phase === 'over') return <GameOver game="lampo" unit="punti" score={score} onAgain={start} detail={`${stats.ok} giuste su ${stats.n}`} />
  return (
    <div>
      <Hud left={left} total={60} score={score} combo={combo} ink={ink} />
      <AnimatePresence mode="wait">
        <motion.div key={q.text + q.sub + q.options.join()} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.15 }} className="paper p-6">
          <div className="inline-block rounded-full border-[1.5px] border-line px-2.5 py-0.5 text-sm font-semibold" style={{ background: chInk(q.chapter), color: chOnInk(q.chapter) }}>
            {q.sub}
          </div>
          <h2 className="mt-3 font-display text-[clamp(24px,4vw,36px)] font-semibold leading-tight">{q.text}</h2>
          <div className="mt-5 grid grid-cols-2 gap-3">
            {q.options.map((o, i) => {
              const st = flash && (i === q.answer ? '!bg-green !text-ink' : flash.i === i ? '!bg-red !text-white' : 'opacity-50')
              return (
                <button key={i} onClick={() => answer(i)} className={`btn !justify-start !py-3 font-mono text-lg ${st || ''}`}>
                  <span className="kbd">{i + 1}</span> <span><T s={o} /></span>
                </button>
              )
            })}
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  )
}

/* --------------------------------------------------- indovina l'ordinamento */
const ROUNDS = 5
const Bars = SortBars

function Indovina() {
  const ink = '#f29c55'
  const [phase, setPhase] = useState<'intro' | 'play' | 'over'>('intro')
  const [round, setRound] = useState(0)
  const [score, setScore] = useState(0)
  const [combo, setCombo] = useState(0)
  const [log, setLog] = useState<{ name: string; ok: boolean; pts: number }[]>([])
  const [answered, setAnswered] = useState<number | null>(null)

  const setup = useMemo(() => {
    const r = makeRng()
    const sort = r.pick(SORTS)
    const shape = r.next() < 0.75 ? 'random' : 'reversed'
    const input = makeInput(24, shape, () => r.next())
    const steps = collect(sort.gen, input)
    const options = r.shuffle([sort, ...r.sample(SORTS.filter((s) => s.id !== sort.id), 3)])
    return { sort, steps, options, max: Math.max(...input) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [round, phase])

  // tick è legato alla manche: cambiando input riparte da 0 già nello stesso disegno
  const [tick, setTick] = useState({ setup, k: 0 })
  const k = tick.setup === setup ? tick.k : 0
  useEffect(() => {
    if (phase !== 'play') return
    const total = setup.steps.length
    const perTick = Math.max(1, Math.round(total / 420))
    const id = window.setInterval(() => setTick((t) => ({ setup, k: Math.min(total - 1, (t.setup === setup ? t.k : 0) + perTick) })), 24)
    return () => window.clearInterval(id)
  }, [setup, phase])

  const start = useCallback(() => {
    setScore(0)
    setCombo(0)
    setLog([])
    setRound(0)
    setAnswered(null)
    setPhase('play')
  }, [])

  const progress = k / Math.max(1, setup.steps.length - 1)
  const answer = (i: number) => {
    if (answered !== null) return
    setAnswered(i)
    const ok = setup.options[i].id === setup.sort.id
    const pts = ok ? Math.round(40 + 160 * (1 - progress)) + combo * 15 : 0
    setScore((s) => s + pts)
    setCombo((c) => (ok ? c + 1 : 0))
    setLog((l) => [...l, { name: setup.sort.name, ok, pts }])
    bus.emit({ type: 'sound', kind: ok ? 'ok' : 'ko' })
    setTick({ setup, k: setup.steps.length - 1 })
  }
  const next = () => {
    setAnswered(null)
    if (round + 1 >= ROUNDS) setPhase('over')
    else setRound((r) => r + 1)
  }

  if (phase === 'intro')
    return (
      <Intro title="Indovina l’ordinamento" ink={ink} art={<FormatArt id="indovina" play />} onStart={start}>
        Guarda le barre che si spostano e prova a capire chi le sta ordinando. Il giallo è un confronto, il rosa una scrittura, il verde un elemento già al suo posto e il viola il pivot. Un aiuto per cominciare. SelectionSort sistema un elemento alla volta da sinistra, HeapSort da destra e MergeSort lavora a blocchi.
      </Intro>
    )
  if (phase === 'over')
    return (
      <GameOver game="indovina" unit="punti" score={score} onAgain={start} detail={`${log.filter((x) => x.ok).length} riconosciuti su ${ROUNDS}`}>
        <ul className="mx-auto mt-5 flex max-w-sm flex-col gap-1 text-left text-sm">
          {log.map((l, i) => (
            <li key={i} className="flex items-center gap-2">
              {l.ok ? <Check size={16} className="text-green" /> : <X size={16} className="text-red" />} <span className="font-medium">{l.name}</span>
              <span className="ml-auto font-mono">+{l.pts}</span>
            </li>
          ))}
        </ul>
      </GameOver>
    )

  return (
    <div>
      <Hud score={score} combo={combo} ink={ink} />
      <div className="paper p-5">
        <div className="mb-2 flex items-center justify-between text-sm font-semibold">
          <span>
            Manche {round + 1} di {ROUNDS}
          </span>
          <span className="text-ink-soft">{answered === null ? `vale ancora ${Math.round(40 + 160 * (1 - progress)) + combo * 15} punti` : setup.sort.name}</span>
        </div>
        <div className="rounded-xl border-[1.5px] border-line bg-paper p-2">
          <Bars step={setup.steps[k]} max={setup.max} />
        </div>
        <div className="mt-2 h-2 overflow-hidden rounded-full bg-paper-deep">
          <div className="h-full bg-ink" style={{ width: `${progress * 100}%` }} />
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3">
          {setup.options.map((o, i) => {
            const right = o.id === setup.sort.id
            const st = answered !== null && (right ? '!bg-green !text-ink' : answered === i ? '!bg-red !text-white' : 'opacity-50')
            return (
              <button key={o.id} onClick={() => answer(i)} className={`btn !py-3 ${st || ''}`}>
                {o.name}
              </button>
            )
          })}
        </div>
        {answered !== null && (
          <button autoFocus onClick={next} className="btn btn-ink mt-4 w-full">
            {round + 1 >= ROUNDS ? 'Vedi il punteggio' : 'Prossima manche'}
          </button>
        )}
      </div>
    </div>
  )
}

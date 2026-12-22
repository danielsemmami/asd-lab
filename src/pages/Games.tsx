import { AnimatePresence, motion, useMotionValue, useTransform, type PanInfo } from 'framer-motion'
import { ArrowLeft, ArrowRight, Check, X } from 'lucide-react'
import { forwardRef, useCallback, useEffect, useMemo, useState } from 'react'
import { Navigate, useParams } from 'react-router-dom'
import { FormatArt } from '../components/FormatArt'
import { BackLink, GameOver, Hud, Intro, useCountdown } from '../components/GameKit'
import { T } from '../components/Tex'
import { algorithms } from '../content/chapters'
import { FACTS, type Fact } from '../content/facts'
import { bus } from '../lib/bus'
import { chInk, chOnInk } from '../lib/palette'
import { makeRng } from '../lib/rng'
import { SORTS, collect, makeInput } from '../lib/sortSteps'
import { SortBars } from '../components/SortBars'

export default function Games() {
  const { id } = useParams()
  if (id !== 'lampo' && id !== 'indovina' && id !== 'verofalso') return <Navigate to="/arena" replace />
  return (
    <div className="mx-auto max-w-5xl">
      <BackLink />
      {id === 'lampo' ? <Lampo /> : id === 'indovina' ? <Indovina /> : <VeroFalso />}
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
  return { text: q.c.op === q.a.name || (q.a.costs?.length ?? 0) === 1 ? q.a.name : `${q.a.name}: ${q.c.op}`, sub: caso, options, answer: options.indexOf(q.v), chapter: q.a.chapter }
}

function Lampo() {
  const ink = '#ff3d9a'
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
        Leggi il nome di un algoritmo e un caso, per esempio quello pessimo, e scegli il costo giusto. Da tastiera puoi usare i tasti da 1 a 4. Ogni risposta giusta di fila aggiunge 20 punti alla successiva.
      </Intro>
    )
  if (phase === 'over') return <GameOver game="lampo" unit="punti" score={score} ink={ink} onAgain={start} detail={`${stats.ok} giuste su ${stats.n}`} />
  return (
    <div>
      <Hud left={left} total={60} score={score} combo={combo} ink={ink} />
      <AnimatePresence mode="wait">
        <motion.div key={q.text + q.sub + q.options.join()} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.15 }} className="paper p-6" style={{ ['--shadow' as string]: chInk(q.chapter) }}>
          <div className="inline-block rounded-full border-2 border-ink px-2.5 py-0.5 text-sm font-black" style={{ background: chInk(q.chapter), color: chOnInk(q.chapter) }}>
            {q.sub}
          </div>
          <h2 className="mt-3 font-display text-[clamp(24px,4vw,36px)] font-black leading-tight">{q.text}</h2>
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
  const ink = '#ff6a2b'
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
        Si gioca in cinque manche. Il giallo indica un confronto, il rosa una scrittura, il verde un elemento già al suo posto e il viola il pivot. Per orientarti ricorda che SelectionSort sistema un elemento alla volta da sinistra, HeapSort da destra, e MergeSort lavora a blocchi.
      </Intro>
    )
  if (phase === 'over')
    return (
      <GameOver game="indovina" unit="punti" score={score} ink={ink} onAgain={start} detail={`${log.filter((x) => x.ok).length} riconosciuti su ${ROUNDS}`}>
        <ul className="mx-auto mt-5 flex max-w-sm flex-col gap-1 text-left text-sm">
          {log.map((l, i) => (
            <li key={i} className="flex items-center gap-2">
              {l.ok ? <Check size={16} className="text-green" /> : <X size={16} className="text-red" />} <span className="font-semibold">{l.name}</span>
              <span className="ml-auto font-mono">+{l.pts}</span>
            </li>
          ))}
        </ul>
      </GameOver>
    )

  return (
    <div>
      <Hud score={score} combo={combo} ink={ink} />
      <div className="paper p-5" style={{ ['--shadow' as string]: ink }}>
        <div className="mb-2 flex items-center justify-between text-sm font-bold">
          <span>
            Manche {round + 1} di {ROUNDS}
          </span>
          <span className="text-ink-soft">{answered === null ? `vale ancora ${Math.round(40 + 160 * (1 - progress)) + combo * 15} punti` : setup.sort.name}</span>
        </div>
        <div className="rounded-xl border-2 border-ink bg-paper p-2">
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

/* ------------------------------------------------------ vero o falso */
const SwipeCard = forwardRef<HTMLDivElement, { fact: Fact; onAnswer: (v: boolean) => void }>(function SwipeCard({ fact, onAnswer }, ref) {
  const x = useMotionValue(0)
  const rot = useTransform(x, [-200, 200], [-14, 14])
  const okOp = useTransform(x, [20, 120], [0, 1])
  const koOp = useTransform(x, [-120, -20], [1, 0])
  const end = (_: unknown, info: PanInfo) => {
    if (info.offset.x > 110) onAnswer(true)
    else if (info.offset.x < -110) onAnswer(false)
  }
  return (
    <motion.div ref={ref} drag="x" dragConstraints={{ left: 0, right: 0 }} dragElastic={0.9} onDragEnd={end} style={{ x, rotate: rot, ['--shadow' as string]: chInk(fact[0]) }} initial={{ scale: 0.8, opacity: 0, y: 30 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ opacity: 0, transition: { duration: 0.15 } }} className="paper relative cursor-grab touch-pan-y select-none p-7 active:cursor-grabbing">
      <motion.span style={{ opacity: okOp }} className="absolute right-4 top-4 rotate-12 rounded-lg border-[3px] border-green px-2 py-0.5 font-display text-xl font-black text-green">
        VERO
      </motion.span>
      <motion.span style={{ opacity: koOp }} className="absolute left-4 top-4 -rotate-12 rounded-lg border-[3px] border-red px-2 py-0.5 font-display text-xl font-black text-red">
        FALSO
      </motion.span>
      <div className="text-sm font-bold text-lead">capitolo {fact[0]}</div>
      <p className="mt-3 min-h-[4.5em] font-display text-[clamp(22px,3.6vw,30px)] font-black leading-snug"><T s={fact[1]} /></p>
    </motion.div>
  )
})

function VeroFalso() {
  const ink = '#00a35c'
  const [phase, setPhase] = useState<'intro' | 'play' | 'over'>('intro')
  const [deck, setDeck] = useState<Fact[]>([])
  const [i, setI] = useState(0)
  const [score, setScore] = useState(0)
  const [combo, setCombo] = useState(0)
  const [wrong, setWrong] = useState<Fact[]>([])
  const [okN, setOkN] = useState(0)
  const [fb, setFb] = useState<null | boolean>(null)
  const left = useCountdown(45, phase === 'play', () => setPhase('over'))

  const start = useCallback(() => {
    setDeck(makeRng().shuffle([...FACTS]))
    setI(0)
    setScore(0)
    setCombo(0)
    setWrong([])
    setOkN(0)
    setPhase('play')
  }, [])

  const answer = useCallback(
    (v: boolean) => {
      const f = deck[i]
      if (!f) return
      const ok = v === f[2]
      setFb(ok)
      window.setTimeout(() => setFb(null), 350)
      if (ok) {
        setScore((s) => s + 10 + Math.min(combo, 10) * 2)
        setCombo((c) => c + 1)
        setOkN((n) => n + 1)
      } else {
        setCombo(0)
        setWrong((w) => [...w, f])
      }
      bus.emit({ type: 'sound', kind: ok ? 'ok' : 'ko' })
      if (i + 1 >= deck.length) setPhase('over')
      else setI(i + 1)
    },
    [deck, i, combo],
  )

  useEffect(() => {
    if (phase !== 'play') return
    const h = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') answer(true)
      if (e.key === 'ArrowLeft') answer(false)
    }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [phase, answer])

  if (phase === 'intro')
    return (
      <Intro title="Vero o falso a raffica" ink={ink} art={<FormatArt id="verofalso" play />} onStart={start}>
        Trascina la carta a destra se la frase è vera, a sinistra se è falsa. Da tastiera ci sono le frecce ← e →. Alla fine trovi la spiegazione di ogni errore.
      </Intro>
    )
  if (phase === 'over')
    return (
      <GameOver game="verofalso" unit="punti" score={score} ink={ink} onAgain={start} detail={`${okN} giuste, ${wrong.length} sbagliate`}>
        {wrong.length > 0 && (
          <div className="mt-6 text-left">
            <h2 className="font-display text-xl font-black">Da ripassare</h2>
            <ul className="mt-2 flex flex-col gap-2">
              {wrong.map((f, k) => (
                <li key={k} className="rounded-xl border-2 border-ink bg-white p-3 text-sm">
                  <span className={`mr-2 rounded-md px-1.5 py-0.5 text-xs font-black text-white ${f[2] ? 'bg-green' : 'bg-red'}`}>{f[2] ? 'VERO' : 'FALSO'}</span>
                  <span className="font-bold"><T s={f[1]} /></span>
                  <p className="mt-1 text-ink-soft"><T s={f[3]} /></p>
                </li>
              ))}
            </ul>
          </div>
        )}
      </GameOver>
    )

  return (
    <div>
      <Hud left={left} total={45} score={score} combo={combo} ink={ink} />
      <div className="relative">
        <AnimatePresence mode="popLayout">{deck[i] && <SwipeCard key={i} fact={deck[i]} onAnswer={answer} />}</AnimatePresence>
        <AnimatePresence>
          {fb !== null && (
            <motion.div initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ opacity: 0 }} className={`pointer-events-none absolute -top-3 left-1/2 grid h-14 w-14 -translate-x-1/2 place-items-center rounded-full border-2 border-ink text-white ${fb ? 'bg-green' : 'bg-red'}`}>
              {fb ? <Check size={30} /> : <X size={30} />}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <div className="mt-5 grid grid-cols-2 gap-3">
        <button onClick={() => answer(false)} className="btn !py-3 !bg-red-soft text-lg">
          <X size={18} /> Falso <span className="kbd !py-0.5"><ArrowLeft size={14} strokeWidth={3} aria-hidden /></span>
        </button>
        <button onClick={() => answer(true)} className="btn !py-3 !bg-green-soft text-lg">
          Vero <Check size={18} /> <span className="kbd !py-0.5"><ArrowRight size={14} strokeWidth={3} aria-hidden /></span>
        </button>
      </div>
    </div>
  )
}

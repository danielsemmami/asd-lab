import { motion } from 'framer-motion'
import { ChevronLeft, ChevronRight, Clock, Flag, RotateCcw } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { ExerciseCard } from '../components/ExerciseCard'
import { chapters } from '../content/chapters'
import { generators } from '../exercises'
import type { Exercise, Generator } from '../exercises/types'
import { checkExercise } from '../exercises/types'
import { useProgress } from '../lib/progress'
import { chInk, chOnInk } from '../lib/palette'
import { makeRng } from '../lib/rng'

type Q = { ex: Exercise; gen: Generator }

function buildExam(count: number, chs: number[]): Q[] {
  const r = makeRng()
  const pool = generators.filter((g) => !chs.length || chs.includes(g.chapter))
  // copertura: un esercizio per capitolo a rotazione, privilegiando i livelli 2–3
  const byCh = new Map<number, Generator[]>()
  pool.forEach((g) => byCh.set(g.chapter, [...(byCh.get(g.chapter) ?? []), g]))
  const order = r.shuffle([...byCh.keys()])
  const out: Q[] = []
  const used = new Set<string>()
  let k = 0
  while (out.length < count && k < count * 10) {
    const ch = order[k % order.length]
    const opts = byCh.get(ch)!.filter((g) => !used.has(g.id))
    k++
    if (!opts.length) continue
    const weighted = opts.flatMap((g) => Array(g.level).fill(g))
    const gen = r.pick(weighted)
    used.add(gen.id)
    out.push({ gen, ex: gen.gen(r) })
  }
  return r.shuffle(out).sort((a, b) => a.gen.chapter - b.gen.chapter)
}

export default function Exam() {
  const { saveExam, p } = useProgress()
  const [phase, setPhase] = useState<'setup' | 'run' | 'done'>('setup')
  const [count, setCount] = useState(12)
  const [minutes, setMinutes] = useState(45)
  const [chs, setChs] = useState<number[]>([])
  const [qs, setQs] = useState<Q[]>([])
  const [ans, setAns] = useState<string[]>([])
  const [i, setI] = useState(0)
  const [left, setLeft] = useState(0)

  useEffect(() => {
    if (phase !== 'run') return
    const t = window.setInterval(() => setLeft((l) => l - 1), 1000)
    return () => window.clearInterval(t)
  }, [phase])
  useEffect(() => {
    if (phase === 'run' && left <= 0) finish()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [left, phase])

  const start = () => {
    const q = buildExam(count, chs)
    setQs(q)
    setAns(q.map(() => ''))
    setI(0)
    setLeft(minutes * 60)
    setPhase('run')
  }
  const score = useMemo(() => qs.reduce((s, q, k) => s + (ans[k] && checkExercise(q.ex, ans[k]) ? 1 : 0), 0), [qs, ans])
  const finish = () => {
    setPhase('done')
    saveExam(score, qs.length)
    window.scrollTo({ top: 0 })
  }
  const askFinish = () => {
    const empty = ans.filter((a) => !a.trim()).length
    if (empty && !window.confirm(`Hai ancora ${empty} ${empty === 1 ? 'esercizio' : 'esercizi'} senza risposta. Consegnare lo stesso?`)) return
    finish()
  }

  if (phase === 'setup') {
    const last = p.exams.slice(-6).reverse()
    return (
      <div className="mx-auto max-w-4xl">
        <header className="paper relative overflow-hidden p-6 sm:p-8" style={{ ['--shadow' as string]: '#ff6a2b' }}>
          <div className="hatch pointer-events-none absolute -right-10 top-0 h-full w-40 text-orange/25" aria-hidden />
          <h1 className="relative font-display text-[clamp(34px,5vw,56px)] font-black leading-none" style={{ fontStretch: '118%' }}>
            Simulazione d'esame
          </h1>
          <p className="relative mt-3 max-w-[60ch] text-[17px] text-ink-soft">Esercizi misti da tutti i capitoli, a tempo. La correzione arriva alla fine, insieme al voto e agli argomenti da ripassare. Conviene farla quando hai già studiato, per capire a che punto sei.</p>
        </header>
        <div className="paper-flat mt-6 flex flex-col gap-6 p-6">
          <fieldset>
            <legend className="mb-2 font-display text-lg font-black">Quanti esercizi</legend>
            <div className="flex flex-wrap gap-2">
              {[8, 12, 16, 20].map((n) => (
                <button key={n} onClick={() => setCount(n)} aria-pressed={count === n} className="chip !px-4 !py-1.5 font-mono text-base">{n}</button>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend className="mb-2 font-display text-lg font-black">Tempo a disposizione</legend>
            <div className="flex flex-wrap gap-2">
              {[20, 45, 60, 90].map((n) => (
                <button key={n} onClick={() => setMinutes(n)} aria-pressed={minutes === n} className="chip !px-4 !py-1.5 font-mono text-base">{n} min</button>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend className="mb-2 font-display text-lg font-black">Capitoli <span className="text-sm font-semibold text-lead">(se non ne scegli, ci sono tutti)</span></legend>
            <div className="flex flex-wrap gap-1.5">
              {chapters.map((c) => (
                <button key={c.n} onClick={() => setChs((s) => (s.includes(c.n) ? s.filter((x) => x !== c.n) : [...s, c.n]))} aria-pressed={chs.includes(c.n)} className="chip" style={{ ['--chip' as string]: chInk(c.n), ...(chs.includes(c.n) ? { color: chOnInk(c.n) } : {}) }}>
                  <span className="font-mono text-xs opacity-70">{c.n}</span> {c.short}
                </button>
              ))}
            </div>
          </fieldset>
          <button onClick={start} className="btn btn-orange self-start !px-6 !py-3 text-lg">
            <Clock size={20} /> Inizia la simulazione
          </button>
        </div>
        {last.length > 0 && (
          <section className="mt-8">
            <h2 className="font-display text-2xl font-black">Le ultime simulazioni</h2>
            <ul className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {last.map((e, k) => {
                const v = Math.round((e.score / e.total) * 30)
                return (
                  <li key={k} className="paper-flat flex items-center gap-3 px-4 py-2.5">
                    <span className={`grid h-11 w-11 place-items-center rounded-xl border-2 border-ink font-display text-lg font-black ${v >= 18 ? 'bg-green text-ink' : 'bg-red-soft'}`}>{v}</span>
                    <span>
                      <span className="block font-bold">{e.score}/{e.total} giuste</span>
                      <span className="block text-xs text-lead">{new Date(e.date).toLocaleDateString('it-IT', { day: 'numeric', month: 'long' })}</span>
                    </span>
                  </li>
                )
              })}
            </ul>
          </section>
        )}
      </div>
    )
  }

  if (phase === 'done') {
    const vote = Math.round((score / qs.length) * 30)
    const byCh = new Map<number, { ok: number; tot: number }>()
    qs.forEach((q, k) => {
      const c = byCh.get(q.gen.chapter) ?? { ok: 0, tot: 0 }
      c.tot++
      if (ans[k] && checkExercise(q.ex, ans[k])) c.ok++
      byCh.set(q.gen.chapter, c)
    })
    const rows = [...byCh.entries()].sort((a, b) => a[0] - b[0])
    return (
      <div className="mx-auto max-w-4xl">
        <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="paper grid grid-cols-1 gap-6 p-6 sm:grid-cols-[auto_1fr] sm:p-8" style={{ ['--shadow' as string]: vote >= 18 ? '#00a35c' : '#dc2434' }}>
          <div className="text-center">
            <div className="text-sm font-bold text-lead">Voto stimato</div>
            <motion.div initial={{ scale: 0.3, rotate: -15 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 200, damping: 12, delay: 0.2 }} className="font-display text-[110px] font-black leading-none" style={{ fontStretch: '140%' }}>
              <span className="overprint" data-text={vote} style={{ ['--op-a' as string]: vote >= 18 ? '#00a35c' : '#dc2434', ['--op-b' as string]: '#ffd60a' }}>{vote}</span>
            </motion.div>
            <div className="font-display text-xl font-black">su 30</div>
            <div className="mt-1 text-sm font-semibold text-ink-soft">{score} giuste su {qs.length}</div>
          </div>
          <div>
            <p className="text-[17px] font-medium">{vote >= 27 ? 'Molto bene. Ti restano da ripassare solo gli errori qui sotto.' : vote >= 18 ? 'Sufficiente. Guarda dove hai perso punti e allenati su quei capitoli.' : 'Per ora non basta. Riparti dai capitoli con più errori e rifai le loro animazioni con Prova tu.'}</p>
            <h2 className="mt-4 text-sm font-extrabold text-lead">Giuste per capitolo</h2>
            <div className="mt-2 flex flex-col gap-1.5" role="table" aria-label="Risultati per capitolo">
              {rows.map(([c, r]) => (
                <div key={c} role="row" className="grid grid-cols-[110px_1fr_44px] items-center gap-2 text-sm">
                  <span role="cell" className="truncate font-semibold">{c}. {chapters.find((x) => x.n === c)?.short}</span>
                  <span role="cell" className="flex h-5 overflow-hidden rounded-md border-2 border-ink bg-white">
                    {Array.from({ length: r.tot }, (_, i) => (
                      <span key={i} className={`flex-1 border-r-2 border-ink last:border-r-0 ${i < r.ok ? '' : 'hatch text-red/40'}`} style={i < r.ok ? { background: chInk(c) } : undefined} />
                    ))}
                  </span>
                  <span role="cell" className="text-right font-mono font-bold">{r.ok}/{r.tot}</span>
                </div>
              ))}
            </div>
            <button onClick={() => setPhase('setup')} className="btn mt-5"><RotateCcw size={16} /> Nuova simulazione</button>
          </div>
        </motion.div>
        <h2 className="mt-10 font-display text-3xl font-black">Correzione</h2>
        <div className="mt-4 flex flex-col gap-6">
          {qs.map((q, k) => (
            <div key={k}>
              {!ans[k] && <div className="mb-1 text-sm font-bold text-red">senza risposta</div>}
              <ExerciseCard ex={q.ex} gen={q.gen} examMode value={ans[k]} reveal index={k + 1} />
            </div>
          ))}
        </div>
      </div>
    )
  }

  const q = qs[i]
  const mm = Math.max(0, Math.floor(left / 60))
  const ss = Math.max(0, left % 60)
  const urgent = left < 120
  return (
    <div className="mx-auto max-w-4xl">
      <div className="sticky top-16 z-20 mb-5 flex flex-wrap items-center gap-3 rounded-2xl border-2 border-ink bg-white/95 px-3 py-2 shadow-[3px_3px_0_#1d1b4b] backdrop-blur lg:top-3">
        <motion.span animate={urgent ? { scale: [1, 1.08, 1] } : {}} transition={{ repeat: urgent ? Infinity : 0, duration: 1 }} className={`inline-flex items-center gap-1.5 rounded-xl px-2 py-1 font-mono text-lg font-black ${urgent ? 'bg-red text-white' : 'bg-paper'}`} aria-live="off">
          <Clock size={18} /> {mm}:{String(ss).padStart(2, '0')}
        </motion.span>
        <div className="flex flex-1 flex-wrap gap-1" role="tablist" aria-label="Esercizi">
          {qs.map((qq, k) => (
            <button key={k} role="tab" aria-selected={k === i} onClick={() => setI(k)} aria-label={`Esercizio ${k + 1}${ans[k] ? ', risposto' : ''}`} className={`h-8 w-8 rounded-lg border-2 font-mono text-xs font-bold transition ${k === i ? 'border-ink bg-ink text-white' : ans[k] ? 'border-ink text-white' : 'border-ink/30 bg-white'}`} style={k !== i && ans[k] ? { background: chInk(qq.gen.chapter) } : undefined}>{k + 1}</button>
          ))}
        </div>
        <button onClick={askFinish} className="btn btn-sm btn-pink"><Flag size={14} /> Consegna</button>
      </div>
      <ExerciseCard key={i} ex={q.ex} gen={q.gen} examMode value={ans[i]} index={i + 1} onChange={(v) => setAns((a) => a.map((x, k) => (k === i ? v : x)))} />
      <div className="mt-5 flex justify-between">
        <button disabled={i === 0} onClick={() => setI(i - 1)} className="btn"><ChevronLeft size={17} /> Precedente</button>
        {i < qs.length - 1 ? (
          <button onClick={() => setI(i + 1)} className="btn btn-ink">Successivo <ChevronRight size={17} /></button>
        ) : (
          <button onClick={askFinish} className="btn btn-pink"><Flag size={16} /> Consegna</button>
        )}
      </div>
    </div>
  )
}

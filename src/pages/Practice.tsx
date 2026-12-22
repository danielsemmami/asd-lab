import { AnimatePresence, motion } from 'framer-motion'
import { Flame, Shuffle, Target, X } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ExerciseCard } from '../components/ExerciseCard'
import { chapters } from '../content/chapters'
import { generators } from '../exercises'
import type { Exercise, Generator } from '../exercises/types'
import { chInk, chOnInk } from '../lib/palette'
import { mastery, useProgress } from '../lib/progress'
import { makeRng } from '../lib/rng'

function Ring({ pct, size = 86, color = '#00a35c', label }: { pct: number; size?: number; color?: string; label: string }) {
  const R = size / 2 - 7
  const C = 2 * Math.PI * R
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label={label}>
      <circle cx={size / 2} cy={size / 2} r={R} fill="none" stroke="#e8e4f7" strokeWidth={9} />
      <motion.circle cx={size / 2} cy={size / 2} r={R} fill="none" stroke={color} strokeWidth={9} strokeLinecap="round" transform={`rotate(-90 ${size / 2} ${size / 2})`} strokeDasharray={C} initial={false} animate={{ strokeDashoffset: C * (1 - pct) }} transition={{ type: 'spring', stiffness: 90, damping: 18 }} />
      <text x="50%" y="50%" dy="0.35em" textAnchor="middle" fontSize={size / 4.2} fontWeight={900} fill="#1d1b4b" style={{ fontFamily: "'Anybody Variable'" }}>
        {Math.round(pct * 100)}%
      </text>
    </svg>
  )
}

export default function Practice() {
  const [params, setParams] = useSearchParams()
  const { p, record, combo } = useProgress()
  const chParam = params.get('cap') ?? ''
  const genId = params.get('tipo')
  // l'URL è l'unica fonte di verità per i filtri (così i link "Esercizi su questo" funzionano sempre)
  const selCh = useMemo(() => (chParam ? chParam.split(',').map(Number).filter(Boolean) : []), [chParam])
  const setFilters = useCallback(
    (ch: number[], tipo: string | null) => {
      const q: Record<string, string> = {}
      if (ch.length) q.cap = ch.join(',')
      if (tipo) q.tipo = tipo
      setParams(q, { replace: true })
    },
    [setParams],
  )
  const setGenId = (id: string | null) => setFilters(selCh, id)
  const [weak, setWeak] = useState(false)
  const [current, setCurrent] = useState<{ ex: Exercise; gen: Generator; key: number } | null>(null)
  const [session, setSession] = useState({ ok: 0, total: 0, xp: 0 })

  const pool = useMemo(() => {
    if (genId) return generators.filter((g) => g.id === genId)
    return selCh.length ? generators.filter((g) => selCh.includes(g.chapter)) : generators
  }, [selCh, genId])

  const nextEx = useCallback(() => {
    let candidates = pool
    if (weak && !genId) {
      const scored = [...pool].sort((a, b) => mastery(p.topics[a.id]) - mastery(p.topics[b.id]))
      candidates = scored.slice(0, Math.max(3, Math.ceil(scored.length / 3)))
    }
    const r = makeRng()
    // evita di ripetere subito lo stesso tipo
    const pickFrom = candidates.length > 1 && current ? candidates.filter((g) => g.id !== current.gen.id) : candidates
    const gen = r.pick(pickFrom)
    let ex: Exercise
    try {
      ex = gen.gen(r)
    } catch {
      ex = gen.gen(makeRng(42))
    }
    setCurrent({ ex, gen, key: Date.now() })
  }, [pool, weak, genId, p.topics, current])

  useEffect(() => {
    nextEx()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pool, weak])

  const toggleCh = (n: number) => setFilters(selCh.includes(n) ? selCh.filter((x) => x !== n) : [...selCh, n], null)

  const onResult = (ok: boolean) => {
    if (!current) return
    const gained = record(current.gen.id, ok, 8 + current.gen.level * 4, current.gen.chapter)
    setSession((s) => ({ ok: s.ok + (ok ? 1 : 0), total: s.total + 1, xp: s.xp + (ok ? gained : 0) }))
  }

  const visibleGens = selCh.length ? generators.filter((g) => selCh.includes(g.chapter)) : generators
  const acc = session.total ? session.ok / session.total : 0

  return (
    <div className="grid grid-cols-1 gap-7 xl:grid-cols-[minmax(0,1fr)_330px]">
      <div className="min-w-0">
        <h1 className="font-display text-[clamp(34px,4.6vw,52px)] font-black leading-none" style={{ fontStretch: '118%' }}>
          Palestra
        </h1>
        <p className="mt-2 max-w-[62ch] text-[17px] text-ink-soft">Ogni volta i dati cambiano, quindi puoi rifare lo stesso tipo di esercizio finché ti viene. Se ti blocchi apri la soluzione, che è spiegata, e passa al prossimo.</p>

        <div className="mt-5 flex flex-wrap gap-1.5" role="group" aria-label="Filtra per capitolo">
          <button onClick={() => setFilters([], null)} aria-pressed={!selCh.length && !genId} className="chip">
            Tutti i capitoli
          </button>
          {chapters.map((c) => (
            <button key={c.n} onClick={() => toggleCh(c.n)} aria-pressed={selCh.includes(c.n)} className="chip" style={{ ['--chip' as string]: chInk(c.n), ...(selCh.includes(c.n) ? { color: chOnInk(c.n) } : {}) }} title={c.title}>
              <span className="font-mono text-xs opacity-70">{c.n}</span> {c.short}
            </button>
          ))}
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-3 text-sm font-semibold">
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border-2 border-ink bg-white px-3 py-1">
            <input type="checkbox" checked={weak} onChange={(e) => setWeak(e.target.checked)} />
            <Target size={15} className="text-pink" /> Insisti su quelli che sbaglio
          </label>
          {genId && (
            <button onClick={() => setGenId(null)} className="chip" aria-pressed>
              Solo: {generators.find((g) => g.id === genId)?.name} <X size={14} />
            </button>
          )}
          <button onClick={nextEx} className="btn btn-sm ml-auto">
            <Shuffle size={15} /> Cambia esercizio
          </button>
        </div>

        <div className="mt-5">
          <AnimatePresence mode="wait">
            {current && (
              <motion.div key={current.key} initial={{ opacity: 0, x: 40, rotate: 1 }} animate={{ opacity: 1, x: 0, rotate: 0 }} exit={{ opacity: 0, x: -40, rotate: -1 }} transition={{ type: 'spring', stiffness: 300, damping: 28 }}>
                <ExerciseCard ex={current.ex} gen={current.gen} onResult={onResult} onNext={nextEx} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <aside className="flex flex-col gap-5" aria-label="Sessione">
        <div className="paper p-4" style={{ ['--shadow' as string]: '#00a35c' }}>
          <div className="text-sm font-extrabold text-lead">Questa sessione</div>
          <div className="mt-2 flex items-center gap-4">
            <Ring pct={acc} label={`Precisione ${Math.round(acc * 100)} per cento`} />
            <div>
              <div className="font-display text-4xl font-black leading-none">
                {session.ok}
                <span className="text-xl text-lead">/{session.total}</span>
              </div>
              <div className="mt-1 text-sm font-bold text-ink-soft">+{session.xp} XP</div>
            </div>
          </div>
          <div className="mt-4">
            <div className="flex items-center justify-between text-xs font-bold">
              <span className="inline-flex items-center gap-1">
                <Flame size={14} className={combo >= 3 ? 'text-orange' : 'text-lead'} /> serie
              </span>
              <span>{combo >= 3 ? `bonus +${Math.min(100, Math.floor(combo / 3) * 10)}% XP` : 'tre di fila per il bonus'}</span>
            </div>
            <div className="mt-1.5 flex gap-1">
              {Array.from({ length: 10 }, (_, i) => (
                <motion.span key={i} animate={{ scale: i < combo ? [1, 1.25, 1] : 1 }} className={`h-3 flex-1 rounded-full border-[1.5px] border-ink ${i < combo ? (i < 3 ? 'bg-yellow' : i < 6 ? 'bg-orange' : 'bg-pink') : 'bg-white'}`} />
              ))}
            </div>
          </div>
        </div>
        <div className="paper-flat p-4">
          <div className="mb-2 text-sm font-extrabold text-lead">Tipi di esercizio ({visibleGens.length})</div>
          <ul className="flex max-h-[62vh] flex-col gap-1 overflow-y-auto pr-1">
            {visibleGens.map((g) => {
              const m = mastery(p.topics[g.id])
              return (
                <li key={g.id}>
                  <button onClick={() => setGenId(g.id)} aria-pressed={genId === g.id} className={`w-full rounded-xl px-2 py-1.5 text-left text-sm transition ${genId === g.id ? 'bg-yellow-soft shadow-[2px_2px_0_#1d1b4b]' : 'hover:bg-paper'}`}>
                    <div className="flex items-center justify-between gap-2 font-semibold">
                      <span>{g.name}</span>
                      <span className="grid h-5 min-w-5 place-items-center rounded-md px-1 font-mono text-[12px] font-black" style={{ background: chInk(g.chapter), color: chOnInk(g.chapter) }}>
                        {g.chapter}
                      </span>
                    </div>
                    <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-paper-deep">
                      <div className="h-full rounded-full" style={{ width: `${m}%`, background: chInk(g.chapter) }} />
                    </div>
                  </button>
                </li>
              )
            })}
          </ul>
        </div>
      </aside>
    </div>
  )
}

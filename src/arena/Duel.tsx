import { AnimatePresence, motion } from 'framer-motion'
import { Check, RotateCcw, Trophy, X } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useNavigate } from 'react-router-dom'
import { FormatArt } from '../components/FormatArt'
import { Intro } from '../components/GameKit'
import { inline } from '../components/Md'
import { M, T } from '../components/Tex'
import { COST_IDS, COST_OPS, COST_TEX } from '../content/costi'
import { FACTS } from '../content/facts'
import { bus, celebrate } from '../lib/bus'
import { useProgress } from '../lib/progress'
import { makeRng } from '../lib/rng'
import type { Rng } from '../lib/types'

const PINK = '#e79cae'
const BLUE = '#3a7396'
const TOPICS = [
  { name: 'Tutti i capitoli', ch: [1, 14] },
  { name: 'Costi e ordinamenti', ch: [1, 3] },
  { name: 'Strutture dati', ch: [4, 9] },
  { name: 'Tecniche e grafi', ch: [10, 14] },
] as const
const GOALS = [5, 7, 10]
const KEYS = [
  ['a', 's', 'd'],
  ['j', 'k', 'l'],
]

export interface DuelQ {
  id: string
  q: string
  math: boolean // il testo usa $…$
  opts: string[] // TeX se math, altrimenti testo
  ok: number
  why: string
}

export function duelQuestion(r: Rng, ch: readonly [number, number], used: Set<string>): DuelQ {
  const facts = FACTS.filter((f) => f[0] >= ch[0] && f[0] <= ch[1])
  const ops = COST_OPS.filter((o) => o.ch >= ch[0] && o.ch <= ch[1])
  const free = <X,>(l: X[], id: (x: X) => string) => {
    const f = l.filter((x) => !used.has(id(x)))
    return f.length ? f : l
  }
  if (r.next() < 0.5) {
    const [, t, v, why] = r.pick(free(facts, (f) => f[1]))
    return { id: t, q: t, math: false, opts: ['Vero', 'Falso'], ok: v ? 0 : 1, why }
  }
  const o = r.pick(free(ops, (x) => x.t))
  const others = r.sample(COST_IDS.filter((c) => c !== o.c && c !== 'nP' && c !== 'kar'), 2)
  const opts = r.shuffle([o.c, ...others])
  return { id: o.t, q: o.t, math: true, opts: opts.map((c) => COST_TEX[c]), ok: opts.indexOf(o.c), why: '' }
}

export function Duel() {
  const [topic, setTopic] = useState(0)
  const [goal, setGoal] = useState(5)
  const [on, setOn] = useState(false)
  return (
    <>
      <Intro title="Testa a testa" ink={PINK} art={<FormatArt id="duello" play />} onStart={() => setOn(true)} cta="Cominciate">
        <p className="lg:hidden">Mettete il telefono sul tavolo e sedetevi uno di fronte all’altro. La domanda è la stessa per tutti e due, e il punto va a chi tocca per primo la risposta giusta. Chi sbaglia resta fermo un turno.</p>
        <p className="max-lg:hidden">Si gioca in due sulla stessa tastiera. Il rosa usa i tasti A, S, D e il blu J, K, L. Prende il punto chi risponde giusto per primo, e chi sbaglia resta fermo un turno. Sul telefono lo schermo si divide a metà.</p>
        <div className="mt-4 flex flex-wrap items-center gap-2" role="group" aria-label="Argomenti">
          {TOPICS.map((t, i) => (
            <button key={t.name} aria-pressed={topic === i} onClick={() => setTopic(i)} className="chip !px-3.5 !py-1.5 text-[15px]">
              {t.name}
            </button>
          ))}
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2" role="group" aria-label="Punti per vincere">
          <span className="font-semibold text-ink">Si vince a</span>
          {GOALS.map((g) => (
            <button key={g} aria-pressed={goal === g} onClick={() => setGoal(g)} className="chip !px-3.5 !py-1.5 text-[15px]">
              {g} punti
            </button>
          ))}
        </div>
      </Intro>
      {on && <Match ch={TOPICS[topic].ch} goal={goal} onClose={() => setOn(false)} />}
    </>
  )
}

interface St {
  n: number
  q: DuelQ
  score: [number, number]
  locked: [number | null, number | null] // risposta sbagliata di ciascuno
  won: 0 | 1 | null // chi ha preso il punto
  done: boolean // domanda chiusa
}

function Match({ ch, goal, onClose }: { ch: readonly [number, number]; goal: number; onClose: () => void }) {
  const { played, setBest, p, addXp } = useProgress()
  const nav = useNavigate()
  const rng = useRef(makeRng())
  const used = useRef(new Set<string>())
  const ask = useCallback(() => {
    const q = duelQuestion(rng.current, ch, used.current)
    used.current.add(q.id)
    return q
  }, [ch])
  const fresh = useCallback((): St => ({ n: 1, q: ask(), score: [0, 0], locked: [null, null], won: null, done: false }), [ask])
  const [s, setS] = useState<St>(fresh)
  const cur = useRef(s)
  const put = (x: St) => {
    cur.current = x // due tocchi nello stesso istante: vale il primo
    setS(x)
  }
  const [count, setCount] = useState(3)
  const [desk] = useState(() => window.matchMedia('(min-width: 1024px) and (hover: hover)').matches)
  const winner = s.score[0] >= goal ? 0 : s.score[1] >= goal ? 1 : null
  const box = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (count <= 0) return
    const id = window.setTimeout(() => setCount((c) => c - 1), 700)
    return () => window.clearTimeout(id)
  }, [count])

  useEffect(() => {
    const o = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = o
    }
  }, [])

  const answer = (who: 0 | 1, i: number) => {
    const x = cur.current
    if (count > 0 || x.done || x.locked[who] !== null || i >= x.q.opts.length) return
    if (i === x.q.ok) {
      const score: [number, number] = [...x.score]
      score[who]++
      put({ ...x, score, won: who, done: true })
      bus.emit({ type: 'sound', kind: score[who] >= goal ? 'win' : 'ok' })
      if (score[who] >= goal) {
        played('duello')
        setBest('duello', (p.best.duello ?? 0) + 1)
        addXp(15)
        celebrate(box.current, 1.6)
      }
    } else {
      const locked: St['locked'] = [...x.locked]
      locked[who] = i
      put({ ...x, locked, done: locked[0] !== null && locked[1] !== null })
      bus.emit({ type: 'sound', kind: 'ko' })
    }
  }
  const ansRef = useRef(answer)
  ansRef.current = answer

  // dopo la risposta un attimo per leggere il perché, poi la prossima
  useEffect(() => {
    if (!s.done || winner !== null) return
    const id = window.setTimeout(() => {
      const x = cur.current
      put({ ...x, n: x.n + 1, q: ask(), locked: [null, null], won: null, done: false })
    }, s.q.why ? 2800 : 1700)
    return () => window.clearTimeout(id)
  }, [s.done, s.q.why, winner, ask])

  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if (e.key === 'Escape') return onClose()
      KEYS.forEach((ks, who) => {
        const i = ks.indexOf(e.key.toLowerCase())
        if (i >= 0 && !e.repeat) ansRef.current(who as 0 | 1, i)
      })
    }
    window.addEventListener('keydown', on)
    return () => window.removeEventListener('keydown', on)
  }, [onClose])

  const again = () => {
    put(fresh())
    setCount(3)
  }

  const half = (who: 0 | 1) => {
    const mine = s.locked[who]
    return (
      <section className={`relative flex min-h-0 flex-1 flex-col justify-between gap-3 p-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:p-6 ${!desk && who === 0 ? 'rotate-180' : ''}`} style={{ background: who === 0 ? PINK : BLUE, color: who === 0 ? '#21372f' : '#fff' }} aria-label={who === 0 ? 'Giocatore rosa' : 'Giocatore blu'}>
        {winner !== null ? (
          <div className="m-auto text-center">
            {winner === who ? (
              <>
                <Trophy size={54} className="mx-auto" />
                <p className="mt-2 font-display text-[clamp(34px,8vw,54px)] font-semibold leading-[1.12]">Hai vinto</p>
              </>
            ) : (
              <p className="font-display text-[clamp(26px,6vw,44px)] font-semibold leading-[1.12]">{s.score[who] === goal - 1 ? 'Per un soffio' : 'Alla prossima'}</p>
            )}
          </div>
        ) : count > 0 ? (
          <motion.p key={count} initial={{ scale: 2, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="m-auto font-display text-[110px] font-semibold leading-[1.12]">
            {count}
          </motion.p>
        ) : (
          <>
            <div className="flex min-h-0 flex-1 flex-col items-center justify-center overflow-hidden text-center">
              <p className="text-[clamp(18px,2.6dvh,30px)] font-semibold leading-snug [&_code]:!text-inherit" style={{ fontFamily: 'var(--font-read)' }}>
                {s.q.math ? inline(s.q.q, '', false) : <T s={s.q.q} />}
              </p>
              {s.done ? (
                <p className="mt-2 text-[15px] font-semibold leading-snug">
                  {s.won === who ? 'Punto tuo. ' : s.won !== null ? 'Punto all’altro. ' : 'Nessun punto. '}
                  <T s={s.q.why} />
                </p>
              ) : (
                mine !== null && <p className="mt-2 text-[15px] font-semibold">Non era questa, aspetta la prossima.</p>
              )}
            </div>
            <div className="grid gap-2.5" style={{ gridTemplateColumns: `repeat(${s.q.opts.length}, minmax(0,1fr))` }}>
              {s.q.opts.map((o, i) => {
                const right = s.done && i === s.q.ok
                const bad = mine === i
                return (
                  <button
                    key={`${s.n}-${i}`}
                    onPointerDown={(e) => {
                      e.preventDefault()
                      answer(who, i)
                    }}
                    onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && answer(who, i)}
                    disabled={s.done || mine !== null}
                    className={`relative grid min-h-[clamp(64px,11dvh,110px)] touch-none select-none place-items-center rounded-2xl border-[1.5px] border-line text-ink transition-transform active:scale-95 ${right ? 'bg-yellow' : bad ? 'shake bg-red-soft' : 'bg-white'} ${(mine !== null || s.done) && !right && !bad ? 'opacity-55' : ''}`}
                  >
                    {s.q.math ? <M className="text-[clamp(19px,2.6vw,27px)]">{o}</M> : <span className="font-display text-[clamp(20px,2.8vw,30px)] font-semibold">{o}</span>}
                    {right && <Check size={18} strokeWidth={4} className="absolute right-2 top-2" />}
                    {bad && <X size={18} strokeWidth={4} className="absolute right-2 top-2" />}
                    {desk && <span className="kbd absolute bottom-2 left-2 uppercase">{KEYS[who][i]}</span>}
                  </button>
                )
              })}
            </div>
          </>
        )}
      </section>
    )
  }

  const lead = (s.score[1] - s.score[0]) / goal // -1 rosa, +1 blu
  return createPortal(
    <div ref={box} role="dialog" aria-modal="true" aria-label="Testa a testa" className={`fixed inset-0 z-[90] flex bg-ink ${desk ? 'flex-row' : 'flex-col'}`}>
      {half(0)}
      <div className={`relative z-10 flex shrink-0 items-center gap-3 border-line bg-white ${desk ? 'w-20 flex-col border-x py-5' : 'h-14 border-y px-4'}`}>
        <span className={`font-display text-3xl font-semibold tabular-nums text-pink-deep ${desk ? '' : 'rotate-180'}`} aria-label={`Rosa ${s.score[0]}`}>
          {s.score[0]}
        </span>
        {/* tiro alla fune */}
        <div className={`relative flex-1 rounded-full border-[1.5px] border-line bg-paper-deep ${desk ? 'w-3' : 'h-3'}`} aria-hidden>
          <motion.span className="absolute grid h-8 w-8 place-items-center rounded-full border-[1.5px] border-line bg-yellow" initial={false} animate={desk ? { top: `${50 + lead * 44}%` } : { left: `${50 + lead * 44}%` }} style={desk ? { left: '50%', x: '-50%', y: '-50%' } : { top: '50%', x: '-50%', y: '-50%' }} transition={{ type: 'spring', stiffness: 300, damping: 18 }} />
        </div>
        <span className="font-display text-3xl font-semibold tabular-nums text-blue" aria-label={`Blu ${s.score[1]}`}>
          {s.score[1]}
        </span>
        <button onClick={onClose} aria-label="Esci dalla partita" className="grid h-9 w-9 place-items-center rounded-lg border-[1.5px] border-line bg-white hover:bg-paper">
          <X size={18} />
        </button>
      </div>
      {half(1)}
      <AnimatePresence>
        {winner !== null && (
          <motion.div initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 0.8 }} className="absolute inset-x-0 bottom-[max(1.5rem,env(safe-area-inset-bottom))] z-20 flex justify-center gap-3">
            <button onClick={again} className="btn btn-yellow">
              <RotateCcw size={17} /> Rivincita
            </button>
            <button onClick={() => nav('/arena')} className="btn">
              Torna ai giochi
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>,
    document.body,
  )
}

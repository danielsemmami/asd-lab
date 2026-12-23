import { medio } from '../../../lib/palette'
import { AnimatePresence, motion } from 'framer-motion'
import { Check, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { FormatArt } from '../components/FormatArt'
import { GameOver, Intro } from '../../../components/GameKit'
import { inline } from '../../../components/Md'
import { M } from '../../../components/Tex'
import { COST_TEX, type CostId, type CostOp } from '../content/costi'
import { bus, celebrate } from '../../../lib/bus'
import { makeRng } from '../../../lib/rng'
import { COLS, MAX_CALLS, PRIZES, draw, level, newCartella, stamp, type Cartella } from '../lib/tombola'

const INK = '#f7bf3c'
const PACES = [
  { s: 15, name: 'Tranquillo', k: 1 },
  { s: 8, name: 'Vivace', k: 1.5 },
]
type Owner = 'io' | 'banco' | null
interface G {
  me: Cartella
  rival: Cartella
  op: CostOp
  n: number // chiamate fatte, da 1
  prizes: Owner[]
  pts: number
  right: number
  misses: CostOp[]
  res: null | { ok: boolean; pick: CostId | 'no' | null; won: number[]; lost: number[] }
  over: boolean
}

export function Tombola() {
  const [phase, setPhase] = useState<'intro' | 'play'>('intro')
  const [pace, setPace] = useState(0)
  const [game, setGame] = useState(0)
  if (phase === 'intro')
    return (
      <Intro title="Tombola dei costi" ink={INK} art={<FormatArt id="tombola" play />} onStart={() => setPhase('play')} cta="Prendi la cartella">
        <p>Il banco chiama un’operazione e tu cerchi il suo costo sulla cartella. Se non c’è, tocca “Non ce l’ho”. Anche il banco ha la sua cartella, e i premi vanno a chi ci arriva prima.</p>
        <div className="mt-4 flex flex-wrap items-center gap-2" role="group" aria-label="Ritmo">
          <span className="font-semibold text-ink">Ritmo</span>
          {PACES.map((x, i) => (
            <button key={x.name} aria-pressed={pace === i} onClick={() => setPace(i)} className="chip !px-3.5 !py-1.5 text-[15px]">
              {x.name}, {x.s} secondi
            </button>
          ))}
        </div>
      </Intro>
    )
  return <Table key={game} pace={PACES[pace]} onAgain={() => setGame((g) => g + 1)} />
}

function Table({ pace, onAgain }: { pace: (typeof PACES)[number]; onAgain: () => void }) {
  const rng = useRef(makeRng())
  const used = useRef(new Set<string>())
  const [g, setG] = useState<G>(() => {
    const me = newCartella(rng.current)
    const rival = newCartella(rng.current)
    const op = draw(rng.current, [me, rival], used.current)
    return { me, rival, op, n: 1, prizes: [null, null, null, null], pts: 0, right: 0, misses: [], res: null, over: false }
  })
  const [left, setLeft] = useState(1)
  const card = useRef<HTMLDivElement>(null)
  const cur = useRef(g)
  cur.current = g

  const answer = (pick: CostId | 'no' | null) => {
    const x = cur.current
    if (x.res || x.over) return
    const has = x.me.cells.includes(x.op.c)
    const ok = pick === 'no' ? !has : pick === x.op.c
    const me = ok && has ? stamp(x.me, x.op.c) : x.me
    const rival = rng.current.next() < 0.8 ? stamp(x.rival, x.op.c) : x.rival
    const [lm, lr] = [level(me), level(rival)]
    const prizes = [...x.prizes]
    const won: number[] = []
    const lost: number[] = []
    prizes.forEach((o, i) => {
      if (o) return
      if (lm > i) {
        prizes[i] = 'io'
        won.push(i)
      } else if (lr > i) {
        prizes[i] = 'banco'
        lost.push(i)
      }
    })
    const pts = x.pts + Math.round(((ok ? 10 : 0) + won.reduce((s, i) => s + PRIZES[i].pts, 0)) * pace.k)
    setG({ ...x, me, rival, prizes, pts, right: x.right + (ok ? 1 : 0), misses: ok ? x.misses : [...x.misses, x.op], res: { ok, pick, won, lost } })
    bus.emit({ type: 'sound', kind: won.length ? 'win' : ok ? 'ok' : 'ko' })
    if (won.length) celebrate(card.current, 0.7 + won[won.length - 1] * 0.4)
  }
  const answerRef = useRef(answer)
  answerRef.current = answer

  // tempo per rispondere, poi pausa e chiamata successiva
  useEffect(() => {
    if (g.res) return
    const t0 = performance.now()
    setLeft(1)
    const id = window.setInterval(() => {
      const k = 1 - (performance.now() - t0) / (pace.s * 1000)
      setLeft(Math.max(0, k))
      if (k <= 0) {
        window.clearInterval(id)
        answerRef.current(null)
      }
    }, 100)
    return () => window.clearInterval(id)
  }, [g.n, g.res, pace.s])

  const next = () => {
    const x = cur.current
    if (!x.res) return
    if (x.prizes[3] || x.n >= MAX_CALLS) return setG({ ...x, over: true })
    used.current.add(x.op.t)
    setG({ ...x, op: draw(rng.current, [x.me, x.rival], used.current), n: x.n + 1, res: null })
  }
  const nextRef = useRef(next)
  nextRef.current = next
  useEffect(() => {
    if (!g.res || g.over) return
    const id = window.setTimeout(() => nextRef.current(), g.res.won.length ? 1900 : g.res.ok ? 900 : 3200)
    return () => window.clearTimeout(id)
  }, [g.res, g.over])

  if (g.over) {
    const mine = g.prizes.filter((o) => o === 'io').length
    return (
      <GameOver game="tombola" score={g.pts} unit="punti" onAgain={onAgain} title={g.prizes[3] === 'io' ? 'Tombola!' : g.prizes[3] === 'banco' ? 'Tombola del banco' : 'Le chiamate sono finite'} detail={`${g.right} costi giusti su ${g.n}, ${mine === 1 ? 'un premio' : `${mine} premi`} su 4.`} xp={Math.round(g.pts / 12)}>
        {g.misses.length > 0 && (
          <div className="mx-auto mt-7 max-w-lg text-left">
            <h2 className="font-display text-xl font-semibold">Da rivedere</h2>
            <ul className="mt-2 border-t border-line">
              {[...new Map(g.misses.map((o) => [o.t, o])).values()].map((o) => (
                <li key={o.t} className="flex items-baseline justify-between gap-4 border-b border-rule py-2 text-[16px]">
                  <span>{inline(o.t, '', false)}</span>
                  <M className="shrink-0 text-[17px]">{`\\Theta(${COST_TEX[o.c]})`}</M>
                </li>
              ))}
            </ul>
          </div>
        )}
      </GameOver>
    )
  }

  const has = g.me.cells.includes(g.op.c)
  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_260px]">
      <div ref={card}>
        <div className="relative overflow-hidden rounded-2xl border-[1.5px] border-line bg-white px-5 pb-6 pt-4 sm:px-7">
          <div className="flex items-center justify-between text-[15px] font-medium">
            <span>
              Chiamata {g.n} di {MAX_CALLS}
            </span>
            <span className="tabular-nums">{g.pts} punti</span>
          </div>
          <div className="mt-3 flex min-h-[84px] items-center" aria-live="polite">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.p key={g.n} initial={{ y: 40, opacity: 0, }} animate={{ y: 0, opacity: 1 }} exit={{ y: -30, opacity: 0 }} transition={{ type: 'spring', stiffness: 380, damping: 28 }} className="text-[clamp(21px,3.4vw,30px)] font-medium leading-snug " style={{ fontFamily: 'var(--font-read)' }}>
                {inline(g.op.t, '', false)}
              </motion.p>
            </AnimatePresence>
          </div>
          <div className="absolute inset-x-0 bottom-0 h-2 bg-paper-deep">
            <div className="h-full" style={{ width: `${(g.res ? 0 : left) * 100}%`, background: left < 0.3 ? '#f29c55' : INK }} />
          </div>
        </div>

        <div className="mt-4 rounded-2xl border-[1.5px] border-line p-2.5 sm:p-3.5" style={{ background: medio(INK) }}>
          <div className="grid gap-2 sm:gap-2.5" style={{ gridTemplateColumns: `repeat(${COLS}, minmax(0, 1fr))` }}>
            {g.me.cells.map((c, i) => {
              const right = g.res && c === g.op.c
              const bad = g.res && !g.res.ok && g.res.pick === c
              return (
                <button key={c} onClick={() => answer(c)} aria-label={`Costo ${COST_TEX[c]}${g.me.on[i] ? ', segnato' : ''}`} className={`relative grid aspect-[5/4] place-items-center overflow-hidden rounded-xl border-[1.5px] border-line transition active:scale-95 ${bad ? 'shake bg-red-soft' : right ? 'bg-green-soft' : 'bg-white hover:bg-paper'}`}>
                  <M className="relative z-[1] text-[clamp(15px,2.6vw,23px)]">{COST_TEX[c]}</M>
                  {g.me.on[i] && <Bean seed={i} />}
                </button>
              )
            })}
          </div>
          <button onClick={() => answer('no')} className={`btn mt-3 w-full ${g.res && g.res.pick === 'no' && !g.res.ok ? 'shake' : ''}`} disabled={!!g.res}>
            Non ce l’ho
          </button>
        </div>
        <div className="mt-3 min-h-[64px]" role="status">
          {g.res && (
            <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="flex items-center gap-3 text-[16.5px] font-medium">
              <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full border-[1.5px] border-line ${g.res.ok ? 'bg-green' : 'bg-red text-white'}`}>{g.res.ok ? <Check size={18} strokeWidth={3} /> : <X size={18} strokeWidth={3} />}</span>
              <span>
                {g.res.won.length > 0 ? (
                  <b className="font-display text-xl">{PRIZES[g.res.won[g.res.won.length - 1]].name}!</b>
                ) : g.res.ok ? (
                  has ? 'Segnato.' : 'Giusto, non era sulla cartella.'
                ) : (
                  <>
                    {g.res.pick === null ? 'Non hai fatto in tempo. ' : ''}Il costo è <M>{`\\Theta(${COST_TEX[g.op.c]})`}</M>
                    {!has && ', che non hai'}.
                  </>
                )}
                {g.res.lost.length > 0 && ` Il banco si prende ${PRIZES[g.res.lost[g.res.lost.length - 1]].name.toLowerCase()}.`}
              </span>
              {!g.res.ok && (
                <button onClick={next} className="btn btn-sm ml-auto">
                  Avanti
                </button>
              )}
            </motion.div>
          )}
        </div>
      </div>

      <aside className="flex flex-col gap-6 max-lg:order-last sm:max-lg:flex-row">
        <div className="flex-1">
          <h2 className="font-display text-xl font-semibold">Premi</h2>
          <ul className="mt-2 border-t border-line">
            {PRIZES.map((z, i) => {
              const o = g.prizes[i]
              return (
                <li key={z.id} className={`flex items-center justify-between gap-2 border-b border-rule py-2 ${o === 'banco' ? 'text-lead' : ''}`}>
                  <span>
                    <b className={o === 'banco' ? 'line-through' : ''}>{z.name}</b>
                    <span className="block text-[13.5px] text-ink-soft">{z.how}</span>
                  </span>
                  {o ? (
                    <motion.span initial={{ scale: 2, rotate: -20 }} animate={{ scale: 1, rotate: -5 }} className={`rounded-md border-[1.5px] px-1.5 text-[14px] font-bold ${o === 'io' ? 'border-pink text-pink-deep' : 'border-lead'}`}>
                      {o === 'io' ? 'tuo' : 'banco'}
                    </motion.span>
                  ) : (
                    <span className="text-[14px] font-semibold">{Math.round(z.pts * pace.k)}</span>
                  )}
                </li>
              )
            })}
          </ul>
        </div>
        <div className="flex-1">
          <h2 className="font-display text-xl font-semibold">Cartella del banco</h2>
          <div className="mt-2 grid grid-cols-4 gap-1.5 rounded-xl border-[1.5px] border-line bg-white p-2">
            {g.rival.cells.map((c, i) => (
              <span key={c} className="relative grid h-9 place-items-center overflow-hidden rounded-md bg-paper-deep text-[11.5px]">
                <M>{COST_TEX[c]}</M>
                {g.rival.on[i] && <Bean seed={i + 5} />}
              </span>
            ))}
          </div>
        </div>
      </aside>
    </div>
  )
}

/** I costi si segnano con i fagioli, come si fa a casa. */
function Bean({ seed }: { seed: number }) {
  const rot = ((seed * 47) % 80) - 40
  return (
    <motion.svg viewBox="0 0 60 48" className="absolute inset-0 m-auto h-[82%] w-[82%]" initial={{ y: -60, rotate: rot + 90 }} animate={{ y: 0, rotate: rot }} transition={{ type: 'spring', stiffness: 420, damping: 20 }} style={{ mixBlendMode: 'multiply' }} aria-hidden>
      <path d="M12 12 C22 2 46 4 52 18 C57 32 46 44 36 41 C28 39 32 31 24 30 C12 30 3 22 12 12 Z" fill="#ee829c" fillOpacity="0.82" />
      <path d="M18 13 C24 8 34 8 40 12" stroke="#fff" strokeWidth="3" fill="none" strokeLinecap="round" opacity="0.75" />
    </motion.svg>
  )
}

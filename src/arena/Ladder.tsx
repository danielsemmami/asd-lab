import { AnimatePresence, motion } from 'framer-motion'
import { Check, Plus, X } from 'lucide-react'
import { useRef, useState } from 'react'
import { FormatArt } from '../components/FormatArt'
import { GameOver, Intro, Lives } from '../components/GameKit'
import { inline } from '../components/Md'
import { M } from '../components/Tex'
import { FNS, type Fn } from '../content/crescita'
import { bus } from '../lib/bus'
import { makeRng } from '../lib/rng'

const INK = '#00a35c'
const LIVES = 3
interface Rung {
  rank: number
  items: Fn[]
}
interface S {
  rungs: Rung[] // dal più lento al più veloce
  queue: Fn[] // la prima è quella in mano
  lives: number
  score: number
  last: null | { ok: boolean; text: string; tex: string }
  wrong: Fn[]
}

function setup(): S {
  const r = makeRng()
  const mid = FNS.find((f) => f.tex === 'n')!
  const other = r.pick(FNS.filter((f) => f.rank === 2 || f.rank === 8 || f.rank === 12))
  const start = [mid, other].sort((a, b) => a.rank - b.rank)
  return { rungs: start.map((f) => ({ rank: f.rank, items: [f] })), queue: r.shuffle(FNS.filter((f) => !start.includes(f))), lives: LIVES, score: 0, last: null, wrong: [] }
}

export function Ladder() {
  const [phase, setPhase] = useState<'intro' | 'play'>('intro')
  const [s, setS] = useState<S>(setup)
  const top = useRef<HTMLDivElement>(null)

  if (phase === 'intro')
    return (
      <Intro title="Scala di crescita" ink={INK} on="#1d1b4b" art={<FormatArt id="scala" play />} onStart={() => setPhase('play')} cta="Comincia a salire">
        <p>Le funzioni arrivano una alla volta. Metti ognuna tra una che cresce più piano e una che cresce più in fretta, come fa InsertionSort con i numeri. Se ha lo stesso ordine di una che c’è già, mettila sullo stesso gradino. Hai tre vite.</p>
      </Intro>
    )

  const cur = s.queue[0]
  if (!cur || s.lives === 0)
    return (
      <GameOver
        game="scala"
        score={s.score}
        unit={s.score === 1 ? 'funzione a posto' : 'funzioni a posto'}
        ink={INK}
        title={cur ? undefined : 'Scala completa'}
        detail={cur ? `La scala ha ${s.rungs.length} gradini.` : 'Le hai messe tutte.'}
        xp={s.score * 4}
        onAgain={() => setS(setup())}
      >
        {s.wrong.length > 0 && (
          <div className="mx-auto mt-7 max-w-lg text-left">
            <h2 className="font-display text-xl font-black">Queste andavano altrove</h2>
            <ul className="mt-2 border-t-2 border-ink">
              {s.wrong.map((f) => (
                <li key={f.tex} className="border-b border-rule py-2.5">
                  <M className="text-[19px]">{f.tex}</M>
                  {f.why && <span className="block text-[15.5px] text-ink-soft">{inline(f.why, '', false)}</span>}
                </li>
              ))}
            </ul>
          </div>
        )}
      </GameOver>
    )

  const place = (kind: 'gap' | 'rung', i: number) => {
    const same = s.rungs.findIndex((x) => x.rank === cur.rank)
    const pos = s.rungs.filter((x) => x.rank < cur.rank).length
    const ok = kind === 'rung' ? same === i : same < 0 && pos === i
    const rungs = same >= 0 ? s.rungs.map((x, j) => (j === same ? { ...x, items: [...x.items, cur] } : x)) : [...s.rungs.slice(0, pos), { rank: cur.rank, items: [cur] }, ...s.rungs.slice(pos)]
    let text = cur.why ?? ''
    if (!ok) {
      const lo = s.rungs[pos - 1]
      const hi = s.rungs[pos]
      text = `${same >= 0 ? `Ha lo stesso ordine di $${s.rungs[same].items[0].tex}$.` : lo && hi ? `Sta tra $${lo.items[0].tex}$ e $${hi.items[0].tex}$.` : lo ? `Cresce più di $${lo.items[0].tex}$.` : `Cresce meno di $${hi.items[0].tex}$.`} ${text}`
    }
    setS({ rungs, queue: s.queue.slice(1), lives: s.lives - (ok ? 0 : 1), score: s.score + (ok ? 1 : 0), last: { ok, text, tex: cur.tex }, wrong: ok ? s.wrong : [...s.wrong, cur] })
    bus.emit({ type: 'sound', kind: ok ? 'ok' : 'ko' })
  }

  const n = s.rungs.length
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[320px_minmax(0,1fr)]">
      <div ref={top} className="sticky top-[64px] z-20 self-start lg:top-6">
        <div className="rounded-2xl border-2 border-ink bg-ink p-4 text-white shadow-[0_10px_24px_-14px_#1d1b4b] sm:p-5">
          <div className="flex items-center justify-between">
            <span className="rounded-lg bg-white px-2 py-1 text-ink">
              <Lives left={s.lives} total={LIVES} />
            </span>
            <span className="font-display text-2xl font-black tabular-nums" aria-label={`${s.score} giuste`}>
              {s.score}
            </span>
          </div>
          <div className="grid min-h-[78px] place-items-center lg:min-h-[150px]" aria-live="polite">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.div key={cur.tex} initial={{ y: -26, opacity: 0, scale: 0.8 }} animate={{ y: 0, opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.7 }} transition={{ type: 'spring', stiffness: 420, damping: 26 }}>
                <M className="text-[clamp(27px,5vw,42px)]">{cur.tex}</M>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
        <div className="mt-2 min-h-[52px] rounded-xl bg-paper/95 px-1 py-1.5 text-[15.5px] leading-snug" role="status">
          {s.last ? (
            <p className="flex items-start gap-2">
              <span className={`mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full border-2 border-ink ${s.last.ok ? 'bg-green' : 'bg-red text-white'}`}>{s.last.ok ? <Check size={14} strokeWidth={3.5} /> : <X size={14} strokeWidth={3.5} />}</span>
              <span>
                <M>{s.last.tex}</M>
                {s.last.text ? <>: {inline(s.last.text, '', false)}</> : ': giusto.'}
              </span>
            </p>
          ) : (
            <p className="text-ink-soft">Tocca lo spazio giusto. In alto sta quella che cresce di più.</p>
          )}
        </div>
      </div>

      <ol className="flex flex-col-reverse" aria-label="Scala, dalla più lenta alla più veloce">
        <Gap i={0} n={n} onPlace={place} />
        {s.rungs.map((g, i) => (
          <motion.li key={g.rank} layout="position" transition={{ type: 'spring', stiffness: 500, damping: 40 }} className="contents">
            <motion.div layout="position" className="flex flex-col-reverse">
              <button
                onClick={() => place('rung', i)}
                aria-label={`Stesso ordine del gradino ${i + 1}`}
                className="flex min-h-[54px] w-full flex-wrap items-center gap-x-5 gap-y-1 rounded-xl border-2 border-ink px-4 py-2 text-left transition hover:-translate-y-0.5 hover:shadow-[4px_4px_0_#1d1b4b]"
                style={{ background: `linear-gradient(90deg, color-mix(in srgb, ${INK} 34%, white) ${((i + 1) / n) * 100}%, #fff 0)` }}
              >
                {g.items.map((f, j) => (
                  <motion.span key={f.tex} initial={s.last && s.last.tex === f.tex ? { scale: 1.7, color: s.last.ok ? '#007a45' : '#dc2434' } : false} animate={{ scale: 1, color: '#1d1b4b' }} transition={{ duration: 0.6 }} className="inline-flex items-center gap-5">
                    {j > 0 && <span className="text-[15px] font-bold text-ink-soft">=</span>}
                    <M className="text-[19px]">{f.tex}</M>
                  </motion.span>
                ))}
              </button>
              <ul className="contents">
                <Gap i={i + 1} n={n} onPlace={place} />
              </ul>
            </motion.div>
          </motion.li>
        ))}
      </ol>
    </div>
  )
}

function Gap({ i, n, onPlace }: { i: number; n: number; onPlace: (kind: 'gap', i: number) => void }) {
  return (
    <li>
      <button onClick={() => onPlace('gap', i)} aria-label={i === n ? 'Mettila in cima, la più veloce' : i === 0 ? 'Mettila in fondo, la più lenta' : `Mettila tra il gradino ${i} e il gradino ${i + 1}`} className="group flex h-9 w-full items-center gap-2 rounded-lg px-2 text-lead transition hover:bg-yellow hover:text-ink active:bg-yellow">
        <span className="h-0.5 flex-1 rounded bg-rule group-hover:bg-ink" />
        <Plus size={17} strokeWidth={3} />
        <span className="h-0.5 flex-1 rounded bg-rule group-hover:bg-ink" />
      </button>
    </li>
  )
}

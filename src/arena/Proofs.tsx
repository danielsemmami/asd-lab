import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, BookOpen, Check, RotateCcw, Shuffle, X } from 'lucide-react'
import { useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { FormatArt } from '../components/FormatArt'
import { Md, inline } from '../components/Md'
import { chapters } from '../content/chapters'
import { PROOFS, nextSteps, proofById, type Proof } from '../content/proofs'
import { bus, celebrate } from '../lib/bus'
import { chVars } from '../lib/palette'
import { useProgress } from '../lib/progress'
import { makeRng } from '../lib/rng'

export const proofKey = (id: string) => `dimostra:${id}`

export function Proofs() {
  const [sp, setSp] = useSearchParams()
  const { p } = useProgress()
  const cur = proofById[sp.get('teorema') ?? '']
  const done = (id: string) => (p.flags[proofKey(id)] ?? 0) > 0
  const open = (id: string) => setSp({ teorema: id })
  const solved = PROOFS.filter((x) => done(x.id)).length
  if (cur) {
    const rest = PROOFS.filter((x) => x.id !== cur.id && !done(x.id))
    const next = rest.find((x) => x.ch >= cur.ch) ?? rest[0] ?? PROOFS[(PROOFS.indexOf(cur) + 1) % PROOFS.length]
    return <Board key={cur.id} proof={cur} next={next} onOpen={open} />
  }
  const byCh = chapters.map((c) => ({ c, list: PROOFS.filter((x) => x.ch === c.n) })).filter((x) => x.list.length)
  return (
    <div>
      <header className="paper grid grid-cols-1 overflow-hidden lg:grid-cols-2" style={{ ['--shadow' as string]: '#ff6a2b' }}>
        <div className="relative aspect-[9/5] overflow-hidden border-ink bg-orange max-lg:border-b-2 lg:order-last lg:aspect-auto lg:min-h-72 lg:border-l-2" aria-hidden>
          <FormatArt id="dimostra" play />
        </div>
        <div className="flex flex-col items-start justify-center gap-6 p-6 sm:p-8">
          <div>
            <h1 className="font-display text-[clamp(26px,7vw,44px)] font-black leading-none" style={{ fontStretch: '115%' }}>
              Dimostrazioni a pezzi
            </h1>
            <p className="mt-3 max-w-[56ch] text-[16.5px] text-ink-soft">
              Tocca i passi nell’ordine giusto, fino al quadratino nero che chiude la dimostrazione. Alcuni passi sembrano veri ma sono falsi, perché contengono un errore che si fa spesso. Ne hai chiuse {solved} su {PROOFS.length}.
            </p>
          </div>
          <button onClick={() => open(makeRng().pick(solved < PROOFS.length ? PROOFS.filter((x) => !done(x.id)) : PROOFS).id)} className="btn btn-ink">
            <Shuffle size={17} /> Scegli per me
          </button>
        </div>
      </header>
      <div className="mt-9 border-t-2 border-ink">
        {byCh.map(({ c, list }) => (
          <section key={c.n} className="grid grid-cols-1 gap-x-8 gap-y-3 border-b-2 border-ink py-5 md:grid-cols-[220px_minmax(0,1fr)]" style={chVars(c.n)}>
            <h2 className="grid grid-cols-[32px_minmax(0,1fr)] items-start gap-2.5 self-start font-display text-xl font-black leading-[1.6rem]">
              <span className="grid h-8 w-8 place-items-center rounded-lg border-2 border-ink text-[15px]" style={{ background: 'var(--accent)', color: 'var(--on-accent)' }}>
                {c.n}
              </span>
              <span className="pt-0.5">{c.short}</span>
            </h2>
            <ul className="flex flex-wrap gap-2.5">
              {list.map((x) => (
                <li key={x.id} className="max-w-full">
                  <button onClick={() => open(x.id)} className="btn max-w-full !whitespace-normal text-left" style={done(x.id) ? { ['--btn-bg' as string]: 'var(--accent)', ['--btn-fg' as string]: 'var(--on-accent)' } : undefined}>
                    {done(x.id) && <Check size={17} strokeWidth={3} aria-label="chiusa" />}
                    {x.title}
                  </button>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  )
}

interface Card {
  id: string
  text: string
  step: number // -1 = passo falso
  why?: string
}

function Board({ proof, next, onOpen }: { proof: Proof; next: Proof; onOpen: (id: string) => void }) {
  const { record, flag, setBest, played, p } = useProgress()
  const [round, setRound] = useState(0)
  const cards = useMemo<Card[]>(() => {
    void round
    return makeRng().shuffle([...proof.steps.map((text, step) => ({ id: `s${step}`, text, step })), ...proof.fakes.map(([text, why], i) => ({ id: `f${i}`, text, step: -1, why }))])
  }, [proof, round])
  const [placed, setPlaced] = useState<number[]>([])
  const [burnt, setBurnt] = useState<string[]>([]) // passi falsi smascherati
  const [slips, setSlips] = useState(0)
  const [bad, setBad] = useState<{ id: string; n: number; msg: string } | null>(null)
  const top = useRef<HTMLDivElement>(null)
  const over = placed.length === proof.steps.length

  const tap = (c: Card) => {
    if (over || (c.step >= 0 && placed.includes(c.step)) || burnt.includes(c.id)) return
    if (c.step >= 0 && nextSteps(proof, placed).includes(c.step)) {
      const now = [...placed, c.step]
      setPlaced(now)
      setBad(null)
      if (now.length < proof.steps.length) return bus.emit({ type: 'sound', kind: 'ok' })
      const first = !(p.flags[proofKey(proof.id)] ?? 0)
      record(proofKey(proof.id), slips === 0, Math.max(10, 12 * proof.steps.length - 6 * slips), proof.ch)
      flag(proofKey(proof.id))
      played('dimostra')
      setBest('dimostra', PROOFS.filter((x) => (p.flags[proofKey(x.id)] ?? 0) > 0).length + (first ? 1 : 0))
      celebrate(top.current, slips ? 0.8 : 1.5)
      bus.emit({ type: 'sound', kind: 'win' })
      return
    }
    setSlips((n) => n + 1)
    if (c.step < 0) setBurnt((b) => [...b, c.id])
    setBad({ id: c.id, n: (bad?.n ?? 0) + 1, msg: c.step < 0 ? `Passo falso. ${c.why}` : placed.length ? 'È un passo giusto, ma prima ne serve un altro.' : 'È un passo giusto, ma la dimostrazione non comincia da qui.' })
    bus.emit({ type: 'sound', kind: 'ko' })
  }
  const restart = () => {
    setRound((x) => x + 1)
    setPlaced([])
    setBurnt([])
    setSlips(0)
    setBad(null)
  }
  const pool = cards.filter((c) => !(c.step >= 0 && placed.includes(c.step)))

  return (
    <div style={chVars(proof.ch)} className="grid grid-cols-1 gap-x-8 gap-y-6 lg:grid-cols-2">
      <section ref={top} className="theorem !mt-5 self-start lg:sticky lg:top-6">
        <h1 className="theorem-name">
          Teorema<span className="font-semibold">: {proof.title}</span>
        </h1>
        <div className="px-5 pb-5 pt-3 sm:px-6">
          <Md text={proof.t} auto={false} className="lettura !text-[1.12rem]" />
          <ol className="proof !mt-4">
            {proof.steps.map((_, i) =>
              i < placed.length ? (
                <motion.li key={i} layoutId={`passo-${round}-${placed[i]}`} transition={{ type: 'spring', stiffness: 420, damping: 36 }}>
                  <Md text={`${proof.steps[placed[i]]}${i === proof.steps.length - 1 ? ' $\\blacksquare$' : ''}`} auto={false} className="lettura !text-[1.03rem]" />
                </motion.li>
              ) : (
                <li key={i} className={`h-9 rounded-lg border-2 border-dashed ${i === placed.length ? 'border-ink' : 'border-rule'}`} aria-label={`Passo ${i + 1}, vuoto`} style={i === placed.length ? { background: 'var(--accent-soft)' } : undefined} />
              ),
            )}
          </ol>
          {over && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-5">
              <p className="font-display text-2xl font-black">{slips === 0 ? 'Dimostrato, senza un errore' : slips === 1 ? 'Dimostrato, con un errore' : `Dimostrato, con ${slips} errori`}</p>
              <div className="mt-3 flex flex-wrap gap-2.5">
                <button autoFocus onClick={() => onOpen(next.id)} className="btn btn-ink max-w-full !whitespace-normal text-left">
                  {next.title} <ArrowRight size={17} className="shrink-0" />
                </button>
                {slips > 0 && (
                  <button onClick={restart} className="btn">
                    <RotateCcw size={16} /> Rifalla pulita
                  </button>
                )}
                <Link to={`/studia/${proof.ch}`} className="btn">
                  <BookOpen size={16} /> Lezione
                </Link>
              </div>
            </motion.div>
          )}
        </div>
      </section>

      {!over && (
        <section aria-label="Passi da mettere in ordine" className="lg:pt-5">
          <div className="mb-3 min-h-[30px]" role="status">
            <AnimatePresence mode="wait">
              {bad ? (
                <motion.p key={bad.n} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} className="flex items-start gap-2 text-[16px] font-semibold leading-snug">
                  <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full border-2 border-ink bg-red text-white">
                    <X size={14} strokeWidth={3.5} />
                  </span>
                  <span>{inline(bad.msg, '', false)}</span>
                </motion.p>
              ) : (
                <p className="text-[16px] font-semibold text-ink-soft">{placed.length ? 'Che cosa segue?' : 'Da dove si comincia?'}</p>
              )}
            </AnimatePresence>
          </div>
          <ul className="flex flex-col gap-3">
            {pool.map((c) => {
              const out = burnt.includes(c.id)
              return (
                <motion.li key={`${round}-${c.id}`} layout layoutId={c.step >= 0 ? `passo-${round}-${c.step}` : undefined} transition={{ type: 'spring', stiffness: 420, damping: 36 }}>
                  <button key={bad?.id === c.id ? bad.n : 0} onClick={() => tap(c)} disabled={out} className={`w-full rounded-2xl border-2 px-4 py-3 text-left transition ${bad?.id === c.id ? 'shake' : ''} ${out ? 'border-red bg-red-soft line-through decoration-red/60 decoration-2' : 'border-ink bg-white hover:-translate-y-0.5 hover:shadow-[4px_4px_0_var(--accent)] active:translate-y-0'}`}>
                    <Md text={c.text} auto={false} className="lettura !text-[1.03rem] !leading-[1.6] [&_strong]:!bg-none" />
                  </button>
                </motion.li>
              )
            })}
          </ul>
        </section>
      )}
    </div>
  )
}

import { COL_MOUSE } from '../lib/tastiera'
import { motion } from 'framer-motion'
import { ArrowRight, RotateCcw } from 'lucide-react'
import { useCallback, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ExerciseCard, type Ripresa } from '../components/ExerciseCard'
import { FormatArt } from '../components/DalCorso'
import { Intro, mmss } from '../components/GameKit'
import { corso } from '../corsi/attivo'
import { drawSet, type Q } from '../lib/arena'
import { bus, celebrate } from '../lib/bus'
import { useProgress } from '../lib/progress'
import { makeRng } from '../lib/rng'
import { useClock } from '../lib/useClock'

const N = 8
const PENALTY = 15
const TEAL = 'var(--color-teal)'
/** Prima corsa: un passo tranquillo, 45 secondi a esercizio. */
const PACER = Array.from({ length: N }, (_, i) => (i + 1) * 45)
const SHAPE = 'M-13 13 V-3 a13 13 0 0 1 26 0 V13 l-4.5 -4.5 l-4.3 4.5 l-4.2 -4.5 l-4.2 4.5 l-4.3 -4.5 z'

/** Quanti esercizi ha completato il fantasma al tempo t (con la parte frazionaria). */
export function ghostAt(splits: number[], t: number): number {
  let prev = 0
  for (let i = 0; i < splits.length; i++) {
    if (t < splits[i]) return i + (t - prev) / Math.max(0.001, splits[i] - prev)
    prev = splits[i]
  }
  return splits.length
}

function Track({ me, ghost, hasGhost }: { me: number; ghost: number; hasGhost: boolean }) {
  const X = (v: number) => 26 + (v / N) * 548
  const eyes = (
    <>
      <circle cx="2" cy="-3" r="2" fill="var(--color-ink)" />
      <circle cx="8" cy="-3" r="2" fill="var(--color-ink)" />
    </>
  )
  return (
    <svg viewBox="0 0 620 104" className="block w-full" role="img" aria-label={`Tu sei a ${me} esercizi su ${N}, ${hasGhost ? 'il fantasma' : 'il battistrada'} a ${Math.floor(ghost)}.`}>
      {[44, 92].map((y) => (
        <g key={y}>
          <path d={`M10 ${y} H610`} stroke="var(--color-ink)" strokeWidth="2.5" />
          {Array.from({ length: N + 1 }, (_, i) => (
            <path key={i} d={`M${X(i)} ${y} v6`} stroke="var(--color-ink)" strokeWidth="2" />
          ))}
        </g>
      ))}
      <path d={`M${X(N)} 8 V92`} stroke="var(--color-ink)" strokeWidth="7" strokeDasharray="7 7" />
      <g transform={`translate(${X(ghost)} 29)`}>
        <path d={SHAPE} fill="#fff" stroke="var(--color-ink)" strokeWidth="2" strokeDasharray="4 3" />
        {eyes}
      </g>
      <motion.g initial={false} animate={{ x: X(me), y: 77 }} transition={{ type: 'spring', stiffness: 120, damping: 15 }}>
        <path d={SHAPE} fill="var(--color-yellow)" stroke="var(--color-ink)" strokeWidth="2" />
        {eyes}
      </motion.g>
    </svg>
  )
}

export function GhostRace() {
  const { p, record, patch, setBest, played, addXp, flag } = useProgress()
  const [phase, setPhase] = useState<'intro' | 'play' | 'over'>('intro')
  const [run, setRun] = useState(0)
  const [qs, setQs] = useState<Q[]>([])
  const [i, setI] = useState(0)
  const [answered, setAnswered] = useState(false)
  const [finito, setFinito] = useState(false) // risposta giusta, oppure soluzione aperta
  const [penalty, setPenalty] = useState(0)
  const [splits, setSplits] = useState<number[]>([])
  const [flash, setFlash] = useState(0)
  const [rival, setRival] = useState<number[]>(PACER) // fissato alla partenza
  const [hadGhost, setHadGhost] = useState(false)
  const endRef = useRef<HTMLDivElement>(null)
  // il tempo e il fantasma non aspettano: si fermano solo al traguardo, con l'ultima risposta
  const arrivato = splits.length === N
  const clock = useClock(phase === 'play' && !arrivato, run)
  const t = arrivato ? splits[N - 1] : clock.t + penalty
  const segna = useCallback((r: Ripresa) => setFinito(r.stato === 'ok' || r.stato === 'shown'), [])

  const start = useCallback(() => {
    const has = p.ghost.length === N
    setHadGhost(has)
    setRival(has ? p.ghost : PACER)
    const quick = corso.generators.filter((g) => g.level <= 2)
    setQs(drawSet(makeRng(), quick, N))
    setI(0)
    setAnswered(false)
    setPenalty(0)
    setSplits([])
    setRun((x) => x + 1)
    setPhase('play')
  }, [p.ghost])

  const onResult = (ok: boolean) => {
    if (answered) return
    setAnswered(true)
    const q = qs[i]
    record(q.gen.id, ok, 10 + q.gen.level * 4, q.gen.chapter)
    const pen = penalty + (ok ? 0 : PENALTY)
    if (!ok) {
      setPenalty(pen)
      setFlash((f) => f + 1)
    }
    setSplits((s) => [...s, clock.now() + pen])
  }
  const next = () => {
    if (i + 1 < N) {
      setI(i + 1)
      setAnswered(false)
      return
    }
    const total = splits[N - 1]
    const win = total < rival[N - 1]
    if (win || !hadGhost) patch(() => ({ ghost: splits }))
    if (win) {
      setBest('fantasma', (p.best.fantasma ?? 0) + 1)
      addXp(30)
      if (hadGhost) flag('fantasma')
      window.setTimeout(() => {
        celebrate(endRef.current, 1.8)
        bus.emit({ type: 'sound', kind: 'win' })
      }, 200)
    }
    played('fantasma')
    setPhase('over')
  }

  if (phase === 'intro')
    return (
      <Intro title="Contro il fantasma" ink={TEAL} art={<FormatArt id="fantasma" play />} onStart={start} cta="Parti">
        <p>
          Otto esercizi contro il tuo tempo migliore. {p.ghost.length === N ? <>Da battere c’è <strong>{mmss(p.ghost[N - 1])}</strong>.</> : 'La prima volta l’avversario ci mette 45 secondi a esercizio.'}
        </p>
        <p className="mt-2">Un errore costa {PENALTY} secondi. Il tempo scorre sempre, anche mentre leggi le spiegazioni.</p>
      </Intro>
    )

  if (phase === 'over') {
    const total = splits[N - 1]
    const diff = rival[N - 1] - total
    const win = diff > 0
    const max = Math.max(total, rival[N - 1])
    return (
      <div ref={endRef} className="paper p-6 sm:p-8">
        <h1 className="font-display text-[clamp(32px,7vw,52px)] font-semibold leading-[1.12]">
          {hadGhost ? (win ? 'Fantasma battuto' : 'Ha vinto il fantasma') : win ? 'Battistrada battuto' : 'Ha vinto il battistrada'}
        </h1>
        <p className="mt-3 text-lg text-ink-soft">
          Hai chiuso in <strong className="text-ink">{mmss(total)}</strong>, {mmss(Math.abs(diff))} {win ? 'meno' : 'più'} {hadGhost ? 'della tua corsa migliore' : 'del battistrada'}.{win || !hadGhost ? ' Da adesso il fantasma corre con questo tempo.' : ''}
        </p>
        <h2 className="mt-6 font-display text-lg font-semibold">Tempo a ogni esercizio</h2>
        <table className="mt-2 w-full border-collapse text-sm">
          <thead>
            <tr className="text-left text-ink-soft">
              <th className="py-1 pr-2 font-semibold">Esercizio</th>
              <th className="w-1/2 py-1 font-semibold max-sm:hidden">Tu (pieno), {hadGhost ? 'fantasma' : 'battistrada'} (tratteggiato)</th>
              <th className="py-1 text-right font-semibold">Tu</th>
              <th className="py-1 pl-3 text-right font-semibold">{hadGhost ? 'Fantasma' : 'Battistrada'}</th>
            </tr>
          </thead>
          <tbody>
            {splits.map((s, k) => (
              <tr key={k} className="border-t border-rule">
                <td className="py-1.5 pr-2 font-semibold">{qs[k].gen.name}</td>
                <td className="py-1.5 max-sm:hidden">
                  <span className="relative block h-4">
                    <span className="absolute inset-y-0 left-0 rounded-r border-[1.5px] border-dashed border-ink/50" style={{ width: `${(rival[k] / max) * 100}%` }} />
                    <motion.span className="absolute inset-y-1 left-0 rounded-r bg-teal" initial={{ width: 0 }} animate={{ width: `${(s / max) * 100}%` }} transition={{ delay: 0.2 + k * 0.05, duration: 0.5 }} />
                  </span>
                </td>
                <td className="py-1.5 text-right font-semibold tabular-nums">{mmss(s)}</td>
                <td className="py-1.5 pl-3 text-right tabular-nums text-ink-soft">{mmss(rival[k])}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="mt-6 flex flex-wrap gap-3">
          <button autoFocus={COL_MOUSE} onClick={start} className="btn btn-ink">
            <RotateCcw size={16} /> Corri ancora
          </button>
          <Link to="/arena" className="btn">
            Torna ai giochi
          </Link>
        </div>
      </div>
    )
  }

  const g = ghostAt(rival, t)
  const me = i + (answered ? 1 : 0)
  return (
    <div>
      <h1 className="sr-only">Contro il fantasma</h1>
      <div className="paper mb-5 p-4">
        <div className="mb-1 flex items-baseline justify-between gap-3">
          <span className="font-semibold">{me > g ? 'Sei davanti' : `${hadGhost ? 'Il fantasma' : 'Il battistrada'} è davanti`}</span>
          <span className="flex items-baseline gap-2">
            {flash > 0 && (
              <motion.span key={flash} initial={{ opacity: 1, y: 0, scale: 1.3 }} animate={{ opacity: 0, y: -14, scale: 1 }} transition={{ duration: 1.4 }} className="font-display text-lg font-semibold text-red">
                +{PENALTY} s
              </motion.span>
            )}
            <span className="font-display text-3xl font-semibold tabular-nums" role="timer">
              {mmss(t)}
            </span>
          </span>
        </div>
        <Track me={me} ghost={g} hasGhost={hadGhost} />
      </div>
      {qs[i] && <ExerciseCard key={`${run}-${i}`} ex={qs[i].ex} gen={qs[i].gen} index={i + 1} onResult={onResult} onStato={segna} />}
      {/* col tempo che corre, andare avanti dev'essere sempre a portata: resta in vista anche se la spiegazione è lunga */}
      {answered && finito && (
        <div className="pointer-events-none sticky bottom-[calc(5.25rem+env(safe-area-inset-bottom))] z-[75] mt-4 flex lg:bottom-5">
          <button autoFocus={COL_MOUSE} onClick={next} className="btn btn-ink pointer-events-auto">
            {i + 1 < N ? 'Prossimo esercizio' : 'Vedi il risultato'} <ArrowRight size={17} />
          </button>
        </div>
      )}
    </div>
  )
}

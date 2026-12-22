import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, Flame, Heart, HeartCrack, Play, RotateCcw, Timer } from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { bus, celebrate } from '../lib/bus'
import { useProgress } from '../lib/progress'

/* Pezzi condivisi da minigiochi, formati dell'arena e prove. */

export function useCountdown(seconds: number, running: boolean, onEnd: () => void) {
  const [left, setLeft] = useState(seconds)
  const end = useRef(onEnd)
  end.current = onEnd
  useEffect(() => {
    if (!running) return
    setLeft(seconds)
    const t0 = performance.now()
    const id = window.setInterval(() => {
      const l = Math.max(0, seconds - (performance.now() - t0) / 1000)
      setLeft(l)
      if (l <= 0) {
        window.clearInterval(id)
        end.current()
      }
    }, 100)
    return () => window.clearInterval(id)
  }, [running, seconds])
  return left
}

export const mmss = (s: number) => {
  const t = Math.max(0, Math.round(s))
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`
}

export function BackLink({ to = '/arena', children = 'Arena' }: { to?: string; children?: ReactNode }) {
  return (
    <Link to={to} className="mb-4 inline-flex items-center gap-1 rounded-lg py-1 text-sm font-bold text-ink-soft hover:text-ink">
      <ArrowLeft size={16} /> {children}
    </Link>
  )
}

export function TimeBar({ left, total, ink }: { left: number; total: number; ink: string }) {
  const low = left < Math.min(10, total * 0.2)
  return (
    <div className="flex min-w-40 flex-1 items-center gap-2" role="timer" aria-label={`Tempo rimasto: ${mmss(left)}`}>
      <Timer size={18} className={low ? 'text-red' : ''} aria-hidden />
      <div className="h-4 flex-1 overflow-hidden rounded-full border-2 border-ink bg-white">
        <div className="h-full transition-[width] duration-100" style={{ width: `${(left / total) * 100}%`, background: low ? '#dc2434' : ink }} />
      </div>
      <span className="min-w-8 text-right font-display text-lg font-black tabular-nums">{total > 90 ? mmss(left) : Math.ceil(left)}</span>
    </div>
  )
}

export function Lives({ left, total }: { left: number; total: number }) {
  return (
    <span className="inline-flex items-center gap-1" role="img" aria-label={`${left} ${left === 1 ? 'vita' : 'vite'} su ${total}`}>
      {Array.from({ length: total }, (_, i) => (
        <motion.span key={`${i}-${i < left}`} initial={{ scale: i < left ? 1 : 1.7, rotate: i < left ? 0 : -20 }} animate={{ scale: 1, rotate: 0 }}>
          {i < left ? <Heart size={22} className="fill-red text-ink" /> : <HeartCrack size={22} className="text-ink/30" />}
        </motion.span>
      ))}
    </span>
  )
}

export function Hud({ left, total, score, combo, ink }: { left?: number; total?: number; score: number; combo: number; ink: string }) {
  return (
    <div className="mb-4 flex flex-wrap items-center gap-3">
      {left !== undefined && total !== undefined && <TimeBar left={left} total={total} ink={ink} />}
      <motion.span key={score} initial={{ scale: 1.3 }} animate={{ scale: 1 }} className="rounded-xl border-2 border-ink bg-white px-3 py-1 font-display text-xl font-black" aria-label={`Punti: ${score}`}>
        {score}
      </motion.span>
      <span className={`inline-flex items-center gap-1 rounded-xl border-2 border-ink px-2 py-1 text-sm font-black ${combo >= 3 ? 'bg-orange text-ink' : 'bg-white'}`} aria-label={`Serie: ${combo}`}>
        <Flame size={15} /> ×{combo}
      </span>
    </div>
  )
}

export function Intro({ title, ink, on = '#fff', art, children, onStart, cta = 'Via!' }: { title: string; ink: string; on?: string; art?: ReactNode; children: ReactNode; onStart: () => void; cta?: string }) {
  return (
    <div className={`paper grid grid-cols-1 overflow-hidden ${art ? 'lg:grid-cols-2' : ''}`} style={{ ['--shadow' as string]: ink }}>
      {art && (
        <div className="relative aspect-[9/5] overflow-hidden border-ink max-lg:border-b-2 lg:order-last lg:aspect-auto lg:min-h-[360px] lg:border-l-2" style={{ background: ink, color: on }} aria-hidden>
          {art}
        </div>
      )}
      <div className="flex flex-col items-start justify-center p-6 sm:p-8">
        <h1 className="font-display text-[clamp(26px,7.4vw,44px)] font-black leading-[1]" style={{ fontStretch: '120%' }}>
          {title}
        </h1>
        <div className="mt-3 max-w-[58ch] text-[16.5px] leading-relaxed text-ink-soft">{children}</div>
        <button autoFocus onClick={onStart} className="btn btn-ink mt-6 !px-7 !py-3 text-lg">
          <Play size={18} /> {cta}
        </button>
      </div>
    </div>
  )
}

/** Numero che sale fino al valore finale. */
export function CountUp({ to, className }: { to: number; className?: string }) {
  const [v, setV] = useState(0)
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setV(to)
      return
    }
    const t0 = performance.now()
    // setInterval e non rAF: funziona anche se la scheda è in secondo piano
    const id = window.setInterval(() => {
      const k = Math.min(1, (performance.now() - t0) / 700)
      setV(Math.round(to * (1 - Math.pow(1 - k, 3))))
      if (k >= 1) window.clearInterval(id)
    }, 30)
    return () => window.clearInterval(id)
  }, [to])
  return <span className={className}>{v}</span>
}

export function GameOver({ game, score, detail, onAgain, ink, unit, again = 'Gioca ancora', xp, title, children }: { game: string; score: number; detail: string; onAgain?: () => void; ink: string; unit?: string; again?: string; xp?: number; title?: string; children?: ReactNode }) {
  const { setBest, addXp, flag, played, p } = useProgress()
  const prev = useRef(p.best[game] ?? 0)
  const [rec, setRec] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const once = useRef(false)
  useEffect(() => {
    if (once.current) return // StrictMode monta due volte
    once.current = true
    const r = setBest(game, score)
    setRec(r && score > 0)
    const gain = xp ?? Math.round(score / 10)
    if (gain > 0) addXp(gain)
    flag(`game:${game}`)
    played(game)
    if (r && score > 0) {
      celebrate(ref.current, 1.6)
      bus.emit({ type: 'sound', kind: 'win' })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  return (
    <motion.div ref={ref} initial={{ scale: 0.85, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="paper p-6 text-center sm:p-8" style={{ ['--shadow' as string]: ink }}>
      {title && <h1 className="font-display text-3xl font-black">{title}</h1>}
      <div className="font-display text-[clamp(72px,20vw,112px)] font-black leading-none" style={{ fontStretch: '140%' }}>
        <span className="overprint" data-text={score} style={{ ['--op-a' as string]: ink, ['--op-b' as string]: '#ffd60a' }}>
          <CountUp to={score} />
        </span>
      </div>
      {unit && <div className="font-display text-xl font-black">{unit}</div>}
      <AnimatePresence>
        {rec ? (
          <motion.div initial={{ scale: 2.2, opacity: 0, rotate: -18 }} animate={{ scale: 1, opacity: 1, rotate: -4 }} transition={{ delay: 0.5, type: 'spring', stiffness: 320, damping: 16 }} className="mx-auto mt-3 w-fit rounded-lg border-[3px] border-pink px-3 py-0.5 font-display text-lg font-black text-pink-deep">
            Nuovo record
          </motion.div>
        ) : (
          prev.current > 0 && <div className="mt-2 text-sm font-bold text-lead">Il tuo record è {Math.max(prev.current, score)}</div>
        )}
      </AnimatePresence>
      <p className="mt-3 font-semibold text-ink-soft">{detail}</p>
      <div className="mt-5 flex flex-wrap justify-center gap-3">
        {onAgain && (
          <button autoFocus onClick={onAgain} className="btn btn-ink">
            <RotateCcw size={16} /> {again}
          </button>
        )}
        <Link to="/arena" className="btn">
          Torna all’arena
        </Link>
      </div>
      {children}
    </motion.div>
  )
}

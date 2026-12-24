import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { bus, type FxEvent } from '../lib/bus'
import { INK } from '../lib/palette'
import { useProgress } from '../lib/progress'
import { AchIcon } from './AchIcon'

/* ------------------------------------------------------------------ suoni */
let actx: AudioContext | null = null
/** Su iPhone l'audio nasce fermo, e si ferma di nuovo quando il telefono si blocca. */
function audio() {
  actx ??= new AudioContext()
  if (actx.state !== 'running') void actx.resume().catch(() => {})
  return actx
}
function blip(kind: 'ok' | 'ko' | 'tick' | 'win' | 'pop' | 'qua') {
  try {
    const ctx = audio()
    const seq: Record<typeof kind, [number, number][]> = {
      ok: [
        [660, 0],
        [990, 0.07],
      ],
      ko: [
        [220, 0],
        [165, 0.09],
      ],
      tick: [[880, 0]],
      pop: [[520, 0]],
      qua: [
        [430, 0],
        [350, 0.12],
      ],
      win: [
        [523, 0],
        [659, 0.09],
        [784, 0.18],
        [1047, 0.27],
      ],
    }
    for (const [f, t] of seq[kind]) {
      const o = ctx.createOscillator()
      const g = ctx.createGain()
      o.type = kind === 'ko' || kind === 'qua' ? 'sawtooth' : 'triangle'
      o.frequency.value = f
      const t0 = ctx.currentTime + t
      if (kind === 'qua') o.frequency.exponentialRampToValueAtTime(f * 0.66, t0 + 0.13)
      g.gain.setValueAtTime(0.0001, t0)
      g.gain.exponentialRampToValueAtTime(kind === 'ko' ? 0.05 : kind === 'qua' ? 0.035 : 0.09, t0 + 0.01)
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.16)
      o.connect(g).connect(ctx.destination)
      o.start(t0)
      o.stop(t0 + 0.18)
    }
  } catch {
    /* audio non disponibile */
  }
}

/** Una nota sola, più acuta se il numero è più grande. */
function nota(f: number) {
  try {
    const actx = audio()
    const o = actx.createOscillator()
    const g = actx.createGain()
    const t = actx.currentTime
    o.type = 'triangle'
    o.frequency.value = f
    g.gain.setValueAtTime(0.0001, t)
    g.gain.exponentialRampToValueAtTime(0.07, t + 0.01)
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.15)
    o.connect(g).connect(actx.destination)
    o.start(t)
    o.stop(t + 0.17)
  } catch {
    /* audio non disponibile */
  }
}

// vibrazioni brevi: una per il giusto, due colpi per l'errore
const BUZZ = { ok: 14, ko: [26, 50, 26], tick: 6, pop: 9, win: [14, 50, 14, 50, 45], qua: 10 }

/* ------------------------------------------------- foglie e petali che cadono */
const FOGLIE = [INK.green, '#57b857', INK.yellow, INK.pink, INK.orange, INK.teal, '#c9b6f7']
interface Bit {
  x: number
  y: number
  vx: number
  vy: number
  r: number
  w: number
  h: number
  vr: number
  c: string
  life: number
}

function Confetti() {
  const ref = useRef<HTMLCanvasElement>(null)
  const bits = useRef<Bit[]>([])
  const raf = useRef<number | null>(null)

  useEffect(() => {
    const cv = ref.current!
    const ctx = cv.getContext('2d')!
    const resize = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1)
      cv.width = window.innerWidth * dpr
      cv.height = window.innerHeight * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()
    window.addEventListener('resize', resize)
    const loop = () => {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight)
      bits.current = bits.current.filter((b) => b.life > 0 && b.y < window.innerHeight + 40)
      for (const b of bits.current) {
        b.vy += 0.1
        b.vx = b.vx * 0.97 + Math.sin(b.life / 14 + b.w) * 0.09
        b.vy *= 0.97
        b.x += b.vx
        b.y += b.vy
        b.r += b.vr
        b.life -= 1
        ctx.save()
        ctx.translate(b.x, b.y)
        ctx.rotate(b.r)
        ctx.globalAlpha = Math.min(1, b.life / 30)
        ctx.fillStyle = b.c
        ctx.beginPath()
        ctx.moveTo(0, -b.h)
        ctx.quadraticCurveTo(b.w, -b.h * 0.1, 0, b.h)
        ctx.quadraticCurveTo(-b.w, -b.h * 0.1, 0, -b.h)
        ctx.fill()
        ctx.restore()
      }
      raf.current = bits.current.length ? requestAnimationFrame(loop) : null
    }
    const off = bus.on((e: FxEvent) => {
      if (e.type !== 'confetti') return
      if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
      const x = e.x ?? window.innerWidth / 2
      const y = e.y ?? window.innerHeight / 3
      const n = Math.round(28 * (e.power ?? 1))
      for (let i = 0; i < n; i++) {
        const a = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.1
        const sp = 3 + Math.random() * 5 * (e.power ?? 1)
        bits.current.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.08, w: 5 + Math.random() * 3, h: 7 + Math.random() * 4, c: FOGLIE[i % FOGLIE.length], life: 130 + Math.random() * 60 })
      }
      if (!raf.current) raf.current = requestAnimationFrame(loop)
    })
    return () => {
      off()
      window.removeEventListener('resize', resize)
      if (raf.current) cancelAnimationFrame(raf.current)
    }
  }, [])
  return <canvas ref={ref} className="pointer-events-none fixed inset-0 z-[90] h-full w-full" aria-hidden />
}

/* ----------------------------------------------------------------- strato */
interface Float {
  id: number
  amount: number
  combo?: number
}
interface Toast {
  id: number
  title: string
  desc: string
  icon: string
}

export function FxLayer() {
  const { p } = useProgress()
  const soundOn = useRef(p.sound)
  soundOn.current = p.sound
  const buzzOn = useRef(p.vibra)
  buzzOn.current = p.vibra
  const [floats, setFloats] = useState<Float[]>([])
  const [toasts, setToasts] = useState<Toast[]>([])
  const [level, setLevel] = useState<{ n: number; name: string } | null>(null)
  const [live, setLive] = useState('')
  const levelTimer = useRef<number>()

  useEffect(() => {
    let id = 0
    return bus.on((e) => {
      if (e.type === 'sound') {
        if (soundOn.current) blip(e.kind)
        if (buzzOn.current && navigator.maxTouchPoints > 0) navigator.vibrate?.(BUZZ[e.kind])
      } else if (e.type === 'nota') {
        if (soundOn.current) nota(e.f)
      } else if (e.type === 'xp') {
        const f = { id: ++id, amount: e.amount, combo: e.combo }
        setFloats((a) => [...a.slice(-4), f])
        window.setTimeout(() => setFloats((a) => a.filter((x) => x.id !== f.id)), 1400)
      } else if (e.type === 'achievement') {
        const t = { id: ++id, title: e.title, desc: e.desc, icon: e.icon }
        setToasts((a) => [...a, t])
        setLive(`Nuovo traguardo, ${e.title}. ${e.desc}`)
        if (soundOn.current) blip('win')
        bus.emit({ type: 'confetti', x: window.innerWidth - 160, y: window.innerHeight - 90, power: 0.7 })
        window.setTimeout(() => setToasts((a) => a.filter((x) => x.id !== t.id)), 4200)
      } else if (e.type === 'level') {
        setLevel({ n: e.n, name: e.name })
        setLive(`Sei al livello ${e.n}, ${e.name}`)
        if (soundOn.current) blip('win')
        bus.emit({ type: 'confetti', y: 90, power: 1.4 })
        window.clearTimeout(levelTimer.current)
        levelTimer.current = window.setTimeout(() => setLevel(null), 3800)
      }
    })
  }, [])

  return (
    <>
      <Confetti />
      <div className="sr-only" aria-live="polite">
        {live}
      </div>
      {/* XP che volano */}
      <div className="pointer-events-none fixed bottom-[calc(9.75rem+env(safe-area-inset-bottom))] right-6 z-[95] lg:bottom-24 flex flex-col items-end gap-1" aria-hidden>
        <AnimatePresence>
          {floats.map((f) => (
            <motion.div key={f.id} initial={{ y: 14, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -20, opacity: 0 }} transition={{ duration: 0.22 }} className="flex items-center gap-2">
              {f.combo && f.combo >= 3 && <span className="rounded-full border-[1.5px] border-line bg-orange px-2 py-0.5 text-xs font-bold text-ink">serie ×{f.combo}</span>}
              <span className="rounded-full border-[1.5px] border-line bg-yellow px-3 py-1 font-display text-lg font-semibold">+{f.amount} XP</span>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
      {/* traguardi: si guardano soltanto, i tocchi passano a quello che sta sotto */}
      <div className="pointer-events-none fixed bottom-[calc(9.25rem+env(safe-area-inset-bottom))] right-5 z-[96] lg:bottom-5 flex w-[min(340px,calc(100vw-2.5rem))] flex-col gap-2">
        <AnimatePresence>
          {toasts.map((t) => {
            return (
              <motion.div key={t.id} layout initial={{ x: 380 }} animate={{ x: 0 }} exit={{ x: 380, opacity: 0 }} transition={{ type: 'spring', stiffness: 260, damping: 30 }} className="paper sopra flex items-center gap-3 p-3" role="status">
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-green-soft text-pine">
                  <AchIcon name={t.icon} size={24} />
                </span>
                <span className="min-w-0">
                  <span className="block text-xs font-semibold text-lead">Nuovo traguardo</span>
                  <span className="block font-display text-lg font-semibold leading-tight">{t.title}</span>
                  <span className="block text-sm text-ink-soft">{t.desc}</span>
                </span>
              </motion.div>
            )
          })}
        </AnimatePresence>
      </div>
      {/* nuovo livello: scende dall'alto e se ne va da solo, senza fermare chi sta giocando a tempo */}
      <div className="pointer-events-none fixed inset-x-0 top-0 z-[97] flex justify-center px-4 pt-[max(1rem,env(safe-area-inset-top))]" aria-hidden>
        <AnimatePresence>
          {level && (
            <motion.div key={level.n} initial={{ y: -170 }} animate={{ y: 0 }} exit={{ y: -170 }} transition={{ type: 'spring', stiffness: 220, damping: 28 }} className="paper sopra relative flex items-stretch overflow-hidden">
              <span className="relative grid min-w-24 place-items-center border-r border-line bg-green-soft px-5 py-2 font-display text-[52px] font-semibold leading-none">
                <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.22 }}>
                  {level.n}
                </motion.span>
              </span>
              <span className="flex flex-col justify-center py-3 pl-5 pr-7">
                <span className="text-[15px] font-semibold text-ink-soft">Sei salito di livello</span>
                <span className="font-display text-[28px] font-semibold leading-none">{level.name}</span>
              </span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </>
  )
}

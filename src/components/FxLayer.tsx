import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { bus, type FxEvent } from '../lib/bus'
import { INK } from '../lib/palette'
import { useProgress } from '../lib/progress'
import { AchIcon } from './AchIcon'

/* ------------------------------------------------------------------ suoni */
let actx: AudioContext | null = null
function blip(kind: 'ok' | 'ko' | 'tick' | 'win' | 'pop') {
  try {
    actx ??= new AudioContext()
    const ctx = actx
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
      o.type = kind === 'ko' ? 'sawtooth' : 'triangle'
      o.frequency.value = f
      const t0 = ctx.currentTime + t
      g.gain.setValueAtTime(0.0001, t0)
      g.gain.exponentialRampToValueAtTime(kind === 'ko' ? 0.05 : 0.09, t0 + 0.01)
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.16)
      o.connect(g).connect(ctx.destination)
      o.start(t0)
      o.stop(t0 + 0.18)
    }
  } catch {
    /* audio non disponibile */
  }
}

// vibrazioni brevi: una per il giusto, due colpi per l'errore
const BUZZ = { ok: 14, ko: [26, 50, 26], tick: 6, pop: 9, win: [14, 50, 14, 50, 45] }

/* ------------------------------------------------------------- coriandoli */
const CONFETTI_INKS = [INK.pink, INK.blue, INK.yellow, INK.green, INK.orange, INK.violet, INK.teal]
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
  shape: number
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
      ctx.globalCompositeOperation = 'multiply'
      bits.current = bits.current.filter((b) => b.life > 0 && b.y < window.innerHeight + 40)
      for (const b of bits.current) {
        b.vy += 0.32
        b.vx *= 0.985
        b.vy *= 0.985
        b.x += b.vx
        b.y += b.vy
        b.r += b.vr
        b.life -= 1
        ctx.save()
        ctx.translate(b.x, b.y)
        ctx.rotate(b.r)
        ctx.globalAlpha = Math.min(1, b.life / 30)
        ctx.fillStyle = b.c
        if (b.shape === 0) ctx.fillRect(-b.w / 2, -b.h / 2, b.w, b.h)
        else if (b.shape === 1) {
          ctx.beginPath()
          ctx.arc(0, 0, b.w / 2, 0, Math.PI * 2)
          ctx.fill()
        } else {
          ctx.beginPath()
          ctx.moveTo(0, -b.w / 2)
          ctx.lineTo(b.w / 2, b.w / 2)
          ctx.lineTo(-b.w / 2, b.w / 2)
          ctx.fill()
        }
        ctx.restore()
      }
      raf.current = bits.current.length ? requestAnimationFrame(loop) : null
    }
    const off = bus.on((e: FxEvent) => {
      if (e.type !== 'confetti') return
      if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
      const x = e.x ?? window.innerWidth / 2
      const y = e.y ?? window.innerHeight / 3
      const n = Math.round(46 * (e.power ?? 1))
      for (let i = 0; i < n; i++) {
        const a = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.1
        const sp = 6 + Math.random() * 9 * (e.power ?? 1)
        bits.current.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.4, w: 7 + Math.random() * 7, h: 4 + Math.random() * 5, c: CONFETTI_INKS[i % CONFETTI_INKS.length], life: 90 + Math.random() * 50, shape: i % 3 })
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
      } else if (e.type === 'xp') {
        const f = { id: ++id, amount: e.amount, combo: e.combo }
        setFloats((a) => [...a.slice(-4), f])
        window.setTimeout(() => setFloats((a) => a.filter((x) => x.id !== f.id)), 1400)
      } else if (e.type === 'achievement') {
        const t = { id: ++id, title: e.title, desc: e.desc, icon: e.icon }
        setToasts((a) => [...a, t])
        setLive(`Traguardo sbloccato: ${e.title}. ${e.desc}`)
        if (soundOn.current) blip('win')
        bus.emit({ type: 'confetti', x: window.innerWidth - 160, y: window.innerHeight - 90, power: 0.7 })
        window.setTimeout(() => setToasts((a) => a.filter((x) => x.id !== t.id)), 4200)
      } else if (e.type === 'level') {
        setLevel({ n: e.n, name: e.name })
        setLive(`Livello ${e.n} raggiunto: ${e.name}`)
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
      <div className="pointer-events-none fixed bottom-[calc(6rem+env(safe-area-inset-bottom))] right-6 z-[95] flex flex-col items-end gap-1" aria-hidden>
        <AnimatePresence>
          {floats.map((f) => (
            <motion.div key={f.id} initial={{ y: 20, opacity: 0, scale: 0.6, rotate: -8 }} animate={{ y: 0, opacity: 1, scale: 1, rotate: 0 }} exit={{ y: -40, opacity: 0 }} transition={{ type: 'spring', stiffness: 500, damping: 22 }} className="flex items-center gap-2">
              {f.combo && f.combo >= 3 && <span className="rounded-full border-2 border-ink bg-orange px-2 py-0.5 text-xs font-extrabold text-ink">serie ×{f.combo}</span>}
              <span className="rounded-full border-2 border-ink bg-yellow px-3 py-1 font-display text-lg font-black shadow-[3px_3px_0_#1d1b4b]">+{f.amount} XP</span>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
      {/* traguardi */}
      <div className="fixed bottom-[calc(5.5rem+env(safe-area-inset-bottom))] right-5 z-[96] lg:bottom-5 flex w-[min(340px,calc(100vw-2.5rem))] flex-col gap-2">
        <AnimatePresence>
          {toasts.map((t) => {
            return (
              <motion.div key={t.id} layout initial={{ x: 380, rotate: 6 }} animate={{ x: 0, rotate: 0 }} exit={{ x: 380, opacity: 0 }} transition={{ type: 'spring', stiffness: 380, damping: 26 }} className="paper flex items-center gap-3 p-3" style={{ ['--shadow' as string]: INK.yellow }} role="status">
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl border-2 border-ink bg-violet text-white">
                  <AchIcon name={t.icon} size={24} />
                </span>
                <span className="min-w-0">
                  <span className="block text-xs font-bold text-lead">Traguardo sbloccato</span>
                  <span className="block font-display text-lg font-black leading-tight">{t.title}</span>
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
            <motion.div key={level.n} initial={{ y: -170, rotate: -5 }} animate={{ y: 0, rotate: 0 }} exit={{ y: -170, rotate: 3 }} transition={{ type: 'spring', stiffness: 260, damping: 19 }} className="paper relative flex items-stretch overflow-hidden" style={{ ['--shadow' as string]: INK.pink }}>
              <span className="relative grid min-w-28 place-items-center border-r-2 border-ink bg-yellow px-5 py-2 font-display text-[72px] font-black leading-none" style={{ fontStretch: '140%' }}>
                <motion.span initial={{ scale: 2.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 0.22, type: 'spring', stiffness: 380, damping: 16 }}>
                  {level.n}
                </motion.span>
              </span>
              <span className="flex flex-col justify-center py-3 pl-5 pr-7">
                <span className="text-[15px] font-bold text-ink-soft">Sei salito di livello</span>
                <span className="font-display text-[28px] font-black leading-none">{level.name}</span>
              </span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </>
  )
}

import { AnimatePresence, motion, useMotionValue, useTransform, type PanInfo } from 'framer-motion'
import { ArrowLeft, ArrowRight, Check, X } from 'lucide-react'
import { forwardRef, useCallback, useEffect, useState } from 'react'
import { FormatArt } from '../components/DalCorso'
import { GameOver, Hud, Intro, useCountdown } from '../components/GameKit'
import { T } from '../components/Tex'
import { capitolo, corso } from '../corsi/attivo'
import type { Fact } from '../corsi/tipi'
import { bus } from '../lib/bus'
import { makeRng } from '../lib/rng'

const SwipeCard = forwardRef<HTMLDivElement, { fact: Fact; onAnswer: (v: boolean) => void }>(function SwipeCard({ fact, onAnswer }, ref) {
  const x = useMotionValue(0)
  const rot = useTransform(x, [-200, 200], [-14, 14])
  const okOp = useTransform(x, [20, 120], [0, 1])
  const koOp = useTransform(x, [-120, -20], [1, 0])
  const end = (_: unknown, info: PanInfo) => {
    if (info.offset.x > 110) onAnswer(true)
    else if (info.offset.x < -110) onAnswer(false)
  }
  return (
    <motion.div ref={ref} drag="x" dragConstraints={{ left: 0, right: 0 }} dragElastic={0.9} onDragEnd={end} style={{ x, rotate: rot }} initial={{ scale: 0.8, opacity: 0, y: 30 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ opacity: 0, transition: { duration: 0.15 } }} className="paper relative cursor-grab touch-pan-y select-none p-7 active:cursor-grabbing">
      <motion.span style={{ opacity: okOp }} className="absolute right-4 top-4 rotate-12 rounded-lg border-[3px] border-green px-2 py-0.5 font-display text-xl font-semibold text-green">
        VERO
      </motion.span>
      <motion.span style={{ opacity: koOp }} className="absolute left-4 top-4 -rotate-12 rounded-lg border-[3px] border-red px-2 py-0.5 font-display text-xl font-semibold text-red">
        FALSO
      </motion.span>
      <div className="text-[14.5px] font-semibold text-lead">{capitolo(fact[0]).short}</div>
      <p className="mt-3 min-h-[4.5em] font-display text-[clamp(22px,3.6vw,30px)] font-semibold leading-snug"><T s={fact[1]} /></p>
    </motion.div>
  )
})

export function VeroFalso() {
  const ink = 'var(--color-green)'
  const [phase, setPhase] = useState<'intro' | 'play' | 'over'>('intro')
  const [deck, setDeck] = useState<Fact[]>([])
  const [i, setI] = useState(0)
  const [score, setScore] = useState(0)
  const [combo, setCombo] = useState(0)
  const [wrong, setWrong] = useState<Fact[]>([])
  const [okN, setOkN] = useState(0)
  const [fb, setFb] = useState<null | boolean>(null)
  const left = useCountdown(45, phase === 'play', () => setPhase('over'))

  const start = useCallback(() => {
    setDeck(makeRng().shuffle([...corso.facts]))
    setI(0)
    setScore(0)
    setCombo(0)
    setWrong([])
    setOkN(0)
    setPhase('play')
  }, [])

  const answer = useCallback(
    (v: boolean) => {
      const f = deck[i]
      if (!f) return
      const ok = v === f[2]
      setFb(ok)
      window.setTimeout(() => setFb(null), 350)
      if (ok) {
        setScore((s) => s + 10 + Math.min(combo, 10) * 2)
        setCombo((c) => c + 1)
        setOkN((n) => n + 1)
      } else {
        setCombo(0)
        setWrong((w) => [...w, f])
      }
      bus.emit({ type: 'sound', kind: ok ? 'ok' : 'ko' })
      if (i + 1 >= deck.length) setPhase('over')
      else setI(i + 1)
    },
    [deck, i, combo],
  )

  useEffect(() => {
    if (phase !== 'play') return
    const h = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') answer(true)
      if (e.key === 'ArrowLeft') answer(false)
    }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [phase, answer])

  if (phase === 'intro')
    return (
      <Intro title="Vero o falso" ink={ink} art={<FormatArt id="verofalso" play />} onStart={start}>
        Leggi la frase sulla carta e trascinala a destra se è vera, a sinistra se è falsa. Da tastiera usa le frecce ← e →. Hai 45 secondi, e alla fine trovi la spiegazione di quelle sbagliate.
      </Intro>
    )
  if (phase === 'over')
    return (
      <GameOver game="verofalso" unit="punti" score={score} onAgain={start} detail={`${okN} giuste, ${wrong.length} sbagliate`}>
        {wrong.length > 0 && (
          <div className="mt-6 text-left">
            <h2 className="font-display text-xl font-semibold">Da ripassare</h2>
            <ul className="mt-2 flex flex-col gap-2">
              {wrong.map((f, k) => (
                <li key={k} className="rounded-xl border-[1.5px] border-line bg-white p-3 text-sm">
                  <span className={`mr-2 rounded-md px-1.5 py-0.5 text-xs font-black text-white ${f[2] ? 'bg-green' : 'bg-red'}`}>{f[2] ? 'VERO' : 'FALSO'}</span>
                  <span className="font-semibold"><T s={f[1]} /></span>
                  <p className="mt-1 text-ink-soft"><T s={f[3]} /></p>
                </li>
              ))}
            </ul>
          </div>
        )}
      </GameOver>
    )

  return (
    <div>
      <Hud left={left} total={45} score={score} combo={combo} ink={ink} />
      <div className="relative">
        <AnimatePresence mode="popLayout">{deck[i] && <SwipeCard key={i} fact={deck[i]} onAnswer={answer} />}</AnimatePresence>
        <AnimatePresence>
          {fb !== null && (
            <motion.div initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ opacity: 0 }} className={`pointer-events-none absolute -top-3 left-1/2 grid h-14 w-14 -translate-x-1/2 place-items-center rounded-full border-[1.5px] border-line text-white ${fb ? 'bg-green' : 'bg-red'}`}>
              {fb ? <Check size={30} /> : <X size={30} />}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <div className="mt-5 grid grid-cols-2 gap-3">
        <button onClick={() => answer(false)} className="btn !py-3 !bg-red-soft text-lg">
          <X size={18} /> Falso <span className="kbd !py-0.5"><ArrowLeft size={14} strokeWidth={3} aria-hidden /></span>
        </button>
        <button onClick={() => answer(true)} className="btn !py-3 !bg-green-soft text-lg">
          Vero <Check size={18} /> <span className="kbd !py-0.5"><ArrowRight size={14} strokeWidth={3} aria-hidden /></span>
        </button>
      </div>
    </div>
  )
}

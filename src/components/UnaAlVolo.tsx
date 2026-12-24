import { COL_MOUSE } from '../lib/tastiera'
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useTransform } from 'framer-motion'
import { Check, X } from 'lucide-react'
import { forwardRef, useState } from 'react'
import { capitolo, corso } from '../corsi/attivo'
import type { Fact } from '../corsi/tipi'
import { bus, celebrate } from '../lib/bus'
import { medio, chInk } from '../lib/palette'
import { useProgress } from '../lib/progress'
import { makeRng } from '../lib/rng'
import { T as Testo } from './Tex'

type CartaProps = { fatto: Fact; detto: boolean | null; fermo: boolean | null; onDetto: (v: boolean, el: Element) => void }

/** Ogni carta ha la sua posizione. Con una sola in comune, quella che esce trascina via anche quella che entra. */
const Carta = forwardRef<HTMLDivElement, CartaProps>(function Carta({ fatto: [cap, frase, vera, perche], detto, fermo, onDetto }, ref) {
  const x = useMotionValue(0)
  const gira = useTransform(x, [-220, 220], [-13, 13])
  const siVero = useTransform(x, [20, 110], [0, 1])
  const siFalso = useTransform(x, [-110, -20], [1, 0])
  const ok = detto === null ? null : detto === vera
  return (
    <motion.div
      ref={ref}
      drag={detto === null ? 'x' : false}
      dragSnapToOrigin
      dragElastic={0.7}
      onDragEnd={(e, g) => Math.abs(g.offset.x) > 90 && onDetto(g.offset.x > 0, e.target as Element)}
      initial={fermo ? false : { y: 46, opacity: 0, scale: 0.94 }}
      animate={{ y: 0, opacity: 1, scale: 1 }}
      exit={fermo ? { opacity: 0 } : { x: detto ? 420 : -420, opacity: 0 }}
      transition={{ type: 'spring', stiffness: 300, damping: 26 }}
      style={{ x, rotate: gira }}
      className={`relative flex min-h-[250px] touch-pan-y flex-col justify-center rounded-3xl bg-white px-6 py-7 text-center sm:px-12 ${detto === null ? 'cursor-grab active:cursor-grabbing' : ''}`}
    >
      <motion.span style={{ opacity: siVero }} className="absolute right-5 top-5 rotate-6 rounded-lg bg-green px-3 py-1 font-semibold" aria-hidden>vero</motion.span>
      <motion.span style={{ opacity: siFalso }} className="absolute left-5 top-5 -rotate-6 rounded-lg bg-pink px-3 py-1 font-semibold" aria-hidden>falso</motion.span>
      <p className="text-[14.5px] font-semibold text-ink-soft">{capitolo(cap).short}</p>
      <p className="mx-auto mt-2 max-w-[34ch] select-none font-display text-[clamp(22px,3.4vw,32px)] font-semibold leading-snug">
        <Testo s={frase} />
      </p>
      <div aria-live="polite">
        {ok !== null && (
          <motion.p initial={fermo ? false : { scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className={`mx-auto mt-4 w-fit max-w-[56ch] rounded-2xl px-4 py-2.5 text-[16.5px] leading-snug ${ok ? 'bg-green-soft' : 'bg-yellow-soft'}`}>
            <b>{ok ? 'Giusto, è ' : 'Invece è '}{vera ? 'vera' : 'falsa'}.</b> <Testo s={perche} />
          </motion.p>
        )}
      </div>
    </motion.div>
  )
})

/** Una frase da giudicare subito, senza tempo e senza punteggio finale. */
export function UnaAlVolo() {
  const { addXp } = useProgress()
  const fermo = useReducedMotion()
  const [mazzo] = useState(() => makeRng().shuffle([...corso.facts]))
  const [i, setI] = useState(0)
  const [detto, setDetto] = useState<boolean | null>(null)
  const [fila, setFila] = useState(0)
  const fatto = mazzo[i % mazzo.length]
  const [cap, , vera] = fatto

  const rispondi = (v: boolean, el?: Element | null) => {
    if (detto !== null) return
    const giusto = v === vera
    setDetto(v)
    setFila(giusto ? fila + 1 : 0)
    bus.emit({ type: 'sound', kind: giusto ? 'ok' : 'ko' })
    if (giusto) {
      addXp(2)
      celebrate(el, 0.7)
    }
  }
  const avanti = () => {
    setDetto(null)
    setI(i + 1)
  }

  return (
    <section className="rounded-(--radius-scheda) p-5 transition-colors duration-500 sm:p-8" style={{ background: medio(chInk(cap)) }} aria-labelledby="al-volo">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4">
          <h2 id="al-volo" className="font-display text-[clamp(28px,4vw,40px)] font-semibold">
            Una al volo
          </h2>
          <p className="text-[17px] font-medium">{fila > 1 ? `${fila} giuste di fila` : 'Vero o falso?'}</p>
      </div>
      <div className="relative mt-5 min-h-[250px]">
        {/* le carte sotto */}
        <div className="absolute inset-x-6 bottom-[-9px] top-6 rotate-[1.6deg] rounded-3xl bg-white/55" aria-hidden />
        <AnimatePresence mode="popLayout" initial={false}>
          <Carta key={i} fatto={fatto} detto={detto} fermo={fermo} onDetto={rispondi} />
        </AnimatePresence>
      </div>
      <div className="mt-6 flex justify-center gap-3">
        {detto === null ? (
          <>
            <button onClick={(e) => rispondi(false, e.currentTarget)} className="btn min-w-32 !py-3 text-lg" style={{ ['--btn-bg' as string]: 'var(--color-pink)', ['--btn-line' as string]: 'color-mix(in srgb, var(--color-pink) 84%, var(--color-ink))' }}>
              <X size={20} strokeWidth={3} /> Falso
            </button>
            <button onClick={(e) => rispondi(true, e.currentTarget)} className="btn min-w-32 !py-3 text-lg" style={{ ['--btn-bg' as string]: 'var(--color-green)', ['--btn-line' as string]: 'color-mix(in srgb, var(--color-green) 84%, var(--color-ink))' }}>
              <Check size={20} strokeWidth={3} /> Vero
            </button>
          </>
        ) : (
          <button autoFocus={COL_MOUSE} onClick={avanti} className="btn btn-ink !px-8 !py-3 text-lg">
            Un’altra
          </button>
        )}
      </div>
    </section>
  )
}

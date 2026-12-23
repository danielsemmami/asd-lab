import { AnimatePresence, motion, useAnimationControls, useReducedMotion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { bus } from '../../../lib/bus'
import { makeRng } from '../../../lib/rng'
import { minimoMonete, monetaGrande, nuovoResto } from './logica'
import type { Partita } from './tipi'

const BANCONOTE: Record<number, string> = { 5: '#b9c4bf', 10: '#ff9d8a', 20: '#8fb8f4', 50: '#ffb765' }
const METALLI: [string, string][] = [['#f0b13a', '#c98a1c'], ['#d5dcd9', '#9aa9a2'], ['#e59a64', '#b56a35'], ['#ffd75e', '#d19c1b']]

function Soldo({ v, strana, grande }: { v: number; strana: boolean; grande?: boolean }) {
  const k = grande ? 1.2 : 1
  if (!strana && BANCONOTE[v])
    return (
      <span className="relative grid place-items-center overflow-hidden rounded-lg font-display font-semibold" style={{ width: (74 + v * 0.36) * k, height: (42 + v * 0.12) * k, background: BANCONOTE[v], fontSize: 21 * k, boxShadow: 'inset 0 -3px 0 rgb(21 33 58 / 0.14)' }}>
        <span className="absolute -left-2 top-1/2 h-[70%] w-[34%] -translate-y-1/2 rounded-full bg-white/35" />
        <span className="absolute inset-1 rounded-md border-[1.5px] border-white/60" />
        <span className="relative">{v}</span>
      </span>
    )
  const [chiaro, scuro] = METALLI[strana ? v % 4 : v === 1 ? 0 : 1]
  return (
    <span className="grid place-items-center rounded-full font-display font-semibold" style={{ width: (50 + v * (strana ? 1.5 : 4)) * k, height: (50 + v * (strana ? 1.5 : 4)) * k, background: chiaro, border: `${5 * k}px solid ${scuro}`, fontSize: 21 * k }}>
      {v}
    </span>
  )
}

export default function Resto({ seme, aiuto, dici, vinto, finito }: Partita) {
  const fermo = useReducedMotion()
  const strana = seme % 2 === 1
  const [r] = useState(() => nuovoResto(makeRng(seme), strana))
  const [dati, setDati] = useState<{ k: number; v: number }[]>([])
  const [fatto, setFatto] = useState(false)
  const scossa = useAnimationControls()
  const migliore = minimoMonete(r.monete, r.somma)
  const manca = r.somma - dati.reduce((s, x) => s + x.v, 0)

  const metti = (v: number) => {
    if (fatto || !manca) return
    if (v > manca) {
      bus.emit({ type: 'sound', kind: 'ko' })
      if (!fermo) void scossa.start({ x: [0, -7, 7, -4, 0], transition: { duration: 0.35 } })
      dici(`Così dai troppo, manca${manca === 1 ? '' : 'no'} solo ${manca} euro.`, 'triste')
      return
    }
    const nuovi = [...dati, { k: (dati.at(-1)?.k ?? 0) + 1, v }]
    setDati(nuovi)
    bus.emit({ type: 'sound', kind: 'pop' })
    if (v < manca) return dici(`Mancano ancora ${manca - v} euro.`)
    const n = nuovi.length
    if (n > migliore.length) {
      finito(`Resto giusto con ${n} pezzi, ma ne bastavano ${migliore.length}. Tocca quelli sul piattino per riprenderli.`)
      return
    }
    setFatto(true)
    vinto(strana ? `Resto giusto con ${n} pezzi. Prendendo sempre il più grande ne servivano ${monetaGrande(r.monete, r.somma).length}, con questi tagli bisogna ragionare di più.` : `Resto giusto con ${n} pezzi, meno non si può. Con gli euro basta prendere sempre il più grande che ci sta.`)
  }
  const riprendi = (k: number) => {
    if (fatto) return
    const x = dati.find((d) => d.k === k)!
    setDati(dati.filter((d) => d.k !== k))
    bus.emit({ type: 'sound', kind: 'tick' })
    dici(`Hai ripreso ${x.v} euro, ne mancano ${manca + x.v}.`)
  }
  useEffect(() => {
    if (!aiuto || fatto) return
    if (!strana) dici(`Mancano ${manca} euro. Prova con il pezzo più grande che ci sta.`)
    else dici(`Qui il più grande non sempre conviene. Una soluzione da ${migliore.length} pezzi parte da ${migliore.at(-1)}.`)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [aiuto])

  return (
    <div className="mx-auto flex w-full max-w-[860px] flex-col items-center gap-5 px-4 pt-5">
      <div className="flex flex-wrap items-center justify-center gap-3 text-[17px]">
        <span className="rounded-2xl bg-white px-5 py-2">
          Resto da dare <b className="ml-1 font-display text-[28px] leading-none">{r.somma} €</b>
        </span>
        {dati.length > 0 && !!manca && (
          <motion.span key={manca} initial={{ scale: 1.2 }} animate={{ scale: 1 }} className="rounded-2xl bg-yellow px-4 py-2 font-semibold">
            manca{manca === 1 ? '' : 'no'} {manca} €
          </motion.span>
        )}
      </div>
      <motion.div animate={scossa} className="relative flex min-h-[132px] w-full max-w-[620px] flex-wrap items-center justify-center gap-2 rounded-[50%/42%] bg-white px-[13%] py-6" style={{ boxShadow: 'inset 0 0 0 9px #e4f6f2, 0 8px 0 rgb(21 33 58 / 0.1)' }}>
        {!dati.length && <span className="text-ink-soft">Tocca i soldi qui sotto</span>}
        <AnimatePresence mode="popLayout">
          {dati.map((d) => (
            <motion.button key={d.k} layout type="button" onClick={() => riprendi(d.k)} initial={fermo ? false : { y: 90, scale: 0.7, opacity: 0 }} animate={{ y: 0, scale: 1, opacity: 1, rotate: ((d.k * 37) % 17) - 8 }} exit={{ y: 70, opacity: 0 }} transition={{ type: 'spring', stiffness: 380, damping: 24 }} aria-label={`Riprendi ${d.v} euro`}>
              <Soldo v={d.v} strana={strana} />
            </motion.button>
          ))}
        </AnimatePresence>
      </motion.div>
      <div className="flex flex-wrap items-center justify-center gap-x-3.5 gap-y-3 sm:gap-x-5">
        {r.monete.map((v) => (
          <motion.button key={v} type="button" onClick={() => metti(v)} whileHover={{ y: -7, rotate: -4 }} whileTap={{ scale: 0.92 }} className={v > manca && manca ? 'opacity-45' : ''} aria-label={`Dai ${v} euro`}>
            <Soldo v={v} strana={strana} grande />
          </motion.button>
        ))}
      </div>
    </div>
  )
}

import { motion } from 'framer-motion'
import { useEffect, useState } from 'react'
import { T } from '../../../components/disegno'
import { bus } from '../../../lib/bus'
import { makeRng } from '../../../lib/rng'
import { nuovePorte, rimaste, tentativi } from './logica'
import type { Partita } from './tipi'

const TINTE = [T.mela, T.blu, T.pino, T.viola, '#d9822b']

function Porta({ n, aperta, giusta, tinta, spenta }: { n: number; aperta: boolean; giusta: boolean; tinta: string; spenta: boolean }) {
  return (
    <span className={`relative block aspect-[5/8] w-full transition-opacity duration-300 ${spenta ? 'opacity-35' : ''}`} style={{ perspective: 420 }}>
      <span className="absolute inset-0 rounded-t-[42%] bg-[#fff6e3]" />
      <span className={`absolute inset-x-[9%] bottom-0 top-[6%] grid place-items-center rounded-t-[40%] ${giusta ? 'bg-yellow' : 'bg-ink/85 text-white'}`}>
        {aperta && <span className="font-display text-[clamp(19px,2.2vw,27px)] font-semibold">{n}</span>}
      </span>
      <motion.span className="absolute inset-x-[9%] bottom-0 top-[6%] origin-left rounded-t-[40%]" style={{ background: tinta, backfaceVisibility: 'hidden' }} initial={false} animate={{ rotateY: aperta ? -112 : 0 }} transition={{ type: 'spring', stiffness: 130, damping: 15 }}>
        <span className="absolute inset-x-[16%] top-[14%] h-[26%] rounded-t-[45%] bg-white/25" />
        <span className="absolute inset-x-[16%] bottom-[9%] h-[34%] rounded-sm bg-white/15" />
        <span className="absolute right-[12%] top-[50%] h-[7%] w-[11%] rounded-full bg-yellow" />
      </motion.span>
    </span>
  )
}

export default function Porte({ seme, aiuto, dici, vinto, finito }: Partita) {
  const [p] = useState(() => nuovePorte(makeRng(seme)))
  const [aperte, setAperte] = useState<number[]>([])
  const [consiglio, setConsiglio] = useState(-1)
  const [da, a] = rimaste(p, aperte)
  const trovata = aperte.some((i) => p.numeri[i] === p.cercato)
  const max = tentativi(p.numeri.length)

  const apri = (i: number) => {
    if (trovata || aperte.includes(i)) return
    if (i < da || i > a) {
      dici(`Lì non può esserci il ${p.cercato}. Restano le porte ancora accese.`, 'triste')
      return
    }
    setConsiglio(-1)
    const nuove = [...aperte, i]
    setAperte(nuove)
    const x = p.numeri[i]
    bus.emit({ type: 'sound', kind: x === p.cercato ? 'ok' : 'pop' })
    if (x === p.cercato) {
      const k = nuove.length
      if (k <= max) vinto(k === 1 ? 'Trovato al primo colpo. Questa è fortuna vera.' : `Trovato aprendo ${k} porte. Se apri sempre quella in mezzo, con ${p.numeri.length} porte ne bastano ${max}.`)
      else finito(`Trovato aprendo ${k} porte. Se apri sempre quella in mezzo ne bastano ${max}, anche quando va male.`)
      return
    }
    const [d, b] = rimaste(p, nuove)
    const resta = b - d + 1
    dici(`Qui c’è il ${x}, che è troppo ${x < p.cercato ? 'piccolo' : 'grande'}. ${resta === 1 ? 'Resta una porta sola.' : `Restano ${resta} porte.`}`)
  }
  useEffect(() => {
    if (!aiuto || trovata) return
    const m = (da + a) >> 1
    setConsiglio(m)
    dici('Apri quella che sta in mezzo a quelle accese. Comunque vada, ne elimini metà.')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [aiuto])

  return (
    <div className="w-full px-4 pt-6 sm:px-6">
      <p className="mx-auto mb-6 w-fit rounded-2xl bg-white px-5 py-2 text-center text-[17px]">
        Cerca il <b className="ml-1 font-display text-[30px] leading-none">{p.cercato}</b>
      </p>
      <ul className="mx-auto grid max-w-[1000px] grid-cols-5 gap-x-2.5 gap-y-3 sm:grid-cols-8 lg:grid-cols-[repeat(15,minmax(0,1fr))]">
        {p.numeri.map((n, i) => {
          const aperta = aperte.includes(i)
          const spenta = !aperta && (i < da || i > a)
          return (
            <motion.li key={i} animate={consiglio === i ? { y: [0, -10, 0, -6, 0] } : { y: 0 }} transition={{ duration: 0.8 }} className="border-b-4 border-[#a8622f]/50">
              <button type="button" onClick={() => apri(i)} className={`block w-full transition-transform duration-200 ${aperta || spenta ? '' : 'hover:-translate-y-1.5'}`} aria-label={aperta ? `Porta ${i + 1}, dietro c’è il ${n}` : `Porta ${i + 1}${spenta ? ', esclusa' : ''}`}>
                <Porta n={n} aperta={aperta} giusta={n === p.cercato} tinta={TINTE[i % 5]} spenta={spenta} />
              </button>
            </motion.li>
          )
        })}
      </ul>
    </div>
  )
}

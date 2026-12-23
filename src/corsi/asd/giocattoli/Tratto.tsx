import { motion } from 'framer-motion'
import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { bus } from '../../../lib/bus'
import { makeRng } from '../../../lib/rng'
import { migliorTratto, nuovoTratto } from './logica'
import type { Partita } from './tipi'

const conSegno = (x: number) => (x > 0 ? `+${x}` : `${x}`.replace('-', '−'))

export default function Tratto({ seme, aiuto, dici, vinto }: Partita) {
  const [v] = useState(() => nuovoTratto(makeRng(seme)))
  const [scelta, setScelta] = useState<[number, number] | null>(null)
  const [appoggio, setAppoggio] = useState<number | null>(null) // primo estremo, da tastiera
  const [porta, setPorta] = useState(false)
  const [prove, setProve] = useState(0)
  const [vinta, setVinta] = useState(false)
  const riga = useRef<HTMLDivElement>(null)
  const tira = useRef<number | null>(null)
  const m = migliorTratto(v)
  const [da, a] = scelta ? [Math.min(...scelta), Math.max(...scelta)] : [-1, -2]
  const somma = v.slice(Math.max(0, da), a + 1).reduce((s, x) => s + x, 0)

  const giudica = (x: number, y: number) => {
    const [i, j] = [Math.min(x, y), Math.max(x, y)]
    const s = v.slice(i, j + 1).reduce((t, q) => t + q, 0)
    const k = prove + 1
    setProve(k)
    if (s === m.somma) {
      setVinta(true)
      vinto(`Questo tratto vale ${s} e nessun altro vale di più.${k === 1 ? ' L’hai visto al primo sguardo.' : ''}`)
      return
    }
    bus.emit({ type: 'sound', kind: 'tick' })
    if (v[i] < 0 || v[j] < 0) dici(`Vale ${conSegno(s)}. A un’estremità c’è un numero sotto zero, senza quello varrebbe di più.`)
    else if (i <= m.da && j >= m.a) dici(`Vale ${conSegno(s)}. Il tratto migliore è qui dentro, ma hai preso troppo.`)
    else dici(`Vale ${conSegno(s)}. C’è di meglio, a volte conviene attraversare una buca per arrivare a una collina.`)
  }
  const dove = (e: PointerEvent) => {
    const r = riga.current!.getBoundingClientRect()
    return Math.max(0, Math.min(v.length - 1, Math.floor(((e.clientX - r.left) / r.width) * v.length)))
  }
  const tasto = (i: number) => {
    if (vinta) return
    if (appoggio === null) {
      setAppoggio(i)
      setScelta([i, i])
      dici('Adesso scegli dove finisce il tratto.')
    } else {
      setAppoggio(null)
      setScelta([appoggio, i])
      giudica(appoggio, i)
    }
  }
  useEffect(() => {
    if (!aiuto) return
    setPorta(true)
    dici('In basso c’è quanto ti conviene portarti dietro arrivando a ogni numero. Appena va sotto zero riparti da capo. Il numero più alto è la fine del tratto.')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [aiuto])
  let s = 0
  const somme = v.map((x) => (s = Math.max(s, 0) + x))

  return (
    <div className="w-full px-3 pt-4 sm:px-8">
      <div className="mx-auto max-w-[860px]">
        <div className="relative mb-2 h-12">
          {scelta && (
            <motion.div initial={false} animate={{ left: `${((da + a + 1) / 2 / v.length) * 100}%` }} transition={{ type: 'spring', stiffness: 500, damping: 34 }} className="absolute w-0">
              <span className={`absolute left-0 top-0 -translate-x-1/2 whitespace-nowrap rounded-2xl px-4 py-1.5 font-display text-[24px] font-semibold leading-tight ${vinta ? 'bg-pine text-white' : 'bg-white'}`}>{conSegno(somma)}</span>
            </motion.div>
          )}
        </div>
        <div
          ref={riga}
          className="relative flex h-[230px] cursor-pointer touch-pan-y select-none sm:h-[250px]"
          onPointerDown={(e) => {
            if (vinta || e.button) return
            e.currentTarget.setPointerCapture(e.pointerId)
            const i = dove(e)
            tira.current = i
            setAppoggio(null)
            setScelta([i, i])
          }}
          onPointerMove={(e) => tira.current !== null && setScelta([tira.current, dove(e)])}
          onPointerUp={(e) => {
            if (tira.current === null) return
            const i = tira.current
            tira.current = null
            giudica(i, dove(e))
          }}
          onPointerCancel={() => (tira.current = null)}
        >
          <span className="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 rounded-full bg-ink/25" aria-hidden />
          {scelta && <motion.span layout transition={{ type: 'spring', stiffness: 600, damping: 40 }} className="absolute inset-y-0 rounded-2xl bg-white/65" style={{ left: `${(da / v.length) * 100}%`, width: `${((a - da + 1) / v.length) * 100}%` }} aria-hidden />}
          {v.map((x, i) => {
            const dentro = i >= da && i <= a
            return (
              <button
                key={i}
                type="button"
                onKeyDown={(e) => {
                  if (e.key !== 'Enter' && e.key !== ' ') return
                  e.preventDefault()
                  tasto(i)
                }}
                className="relative h-full min-w-0 flex-1"
                aria-label={`Posto ${i + 1}, ${conSegno(x)}`}
                aria-pressed={dentro}
              >
                <motion.span
                  className="absolute inset-x-[13%] grid place-items-center"
                  initial={false}
                  animate={{ height: `${10 + Math.abs(x) * 3.9}%`, scaleX: dentro ? 1.1 : 1 }}
                  style={{ [x > 0 ? 'bottom' : 'top']: '50%', background: x > 0 ? (dentro ? '#0f7a55' : '#57b857') : dentro ? '#d03a28' : '#ff9d8a', borderRadius: x > 0 ? '14px 14px 0 0' : '0 0 14px 14px' }}
                />
                <span className={`absolute inset-x-0 text-center text-[clamp(14px,2.4vw,19px)] font-bold ${x > 0 ? 'top-[calc(50%+7px)]' : 'bottom-[calc(50%+7px)]'}`}>{conSegno(x)}</span>
              </button>
            )
          })}
        </div>
        <div className={`mt-2 flex ${porta ? '' : 'invisible'}`} aria-hidden={!porta}>
          {somme.map((x, i) => (
            <span key={i} className="min-w-0 flex-1 px-[1px]">
              <span className={`block rounded-lg py-1 text-center font-mono text-[clamp(12px,2vw,15px)] font-bold ${x === m.somma ? 'bg-yellow ring-2 ring-ink/40' : x > 0 ? 'bg-white' : 'bg-white/45'}`}>{x}</span>
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Lightbulb, RotateCcw } from 'lucide-react'
import { useEffect, useRef, useState, type ComponentType, type KeyboardEvent } from 'react'
import { Link } from 'react-router-dom'
import { DisegnoPapera, type Umore } from '../components/Paperella'
import { algoById } from '../content/chapters'
import { bus, celebrate } from '../lib/bus'
import { useProgress } from '../lib/progress'
import Albero from './Albero'
import Dischi from './Dischi'
import Gocce from './Gocce'
import { Icona } from './Icona'
import { Ponti, Strada } from './Mappe'
import Papere from './Papere'
import Porte from './Porte'
import Resto from './Resto'
import Tratto from './Tratto'
import Zaino from './Zaino'
import { GIOCHI, chiaveGioco, giocoById, type GiocoId, type Partita } from './tipi'

const SCENE: Record<GiocoId, ComponentType<Partita>> = { papere: Papere, porte: Porte, strada: Strada, dischi: Dischi, zaino: Zaino, albero: Albero, ponti: Ponti, gocce: Gocce, resto: Resto, tratto: Tratto }

/** Un giochino solo, con la papera che commenta ogni mossa. */
export function Tavolo({ id, titolo: H = 'h3' }: { id: GiocoId; titolo?: 'h2' | 'h3' }) {
  const g = giocoById[id]
  const { p, flag, addXp } = useProgress()
  const fermo = useReducedMotion()
  const [partita, setPartita] = useState(() => ({ seme: Math.floor(Math.random() * 1e8) * 2, giro: 0 }))
  const [aiuto, setAiuto] = useState(0)
  const [voce, setVoce] = useState<{ t: string; u: Umore; n: number }>({ t: g.invito, u: 'calma', n: 0 })
  const [vinta, setVinta] = useState(false)
  const scena = useRef<HTMLDivElement>(null)
  const dici = (t: string, u: Umore = 'calma') => setVoce((v) => ({ t, u, n: v.n + 1 }))
  const Scena = SCENE[id]

  const riparti = (nuova: boolean) => {
    setPartita((q) => ({ seme: nuova ? q.seme + 104729 : q.seme, giro: q.giro + 1 }))
    setAiuto(0)
    setVinta(false)
    dici(g.invito)
  }
  const vinto = (t: string) => {
    const prima = !p.flags[chiaveGioco(id)]
    setVinta(true)
    dici(t, 'felice')
    flag(chiaveGioco(id))
    addXp(prima ? 15 : 3)
    celebrate(scena.current, prima ? 1.5 : 0.9)
    bus.emit({ type: 'sound', kind: 'win' })
  }

  return (
    <div className="flex flex-col">
      <div className="px-5 pt-5 sm:px-8 sm:pt-6">
        <H className="font-display text-[clamp(25px,3.4vw,36px)] font-semibold">{g.nome}</H>
        <p className="mt-1 max-w-[68ch] text-[16.5px] leading-snug">{g.invito}</p>
      </div>
      <div ref={scena} className="flex min-h-[250px] items-center sm:min-h-[372px]">
        <Scena key={partita.giro} seme={partita.seme} aiuto={aiuto} dici={dici} vinto={vinto} finito={(t) => dici(t)} />
      </div>
      <div className="relative z-10 flex flex-col gap-4 bg-white/45 px-4 py-4 sm:px-7 md:flex-row md:items-center">
        <div className="flex min-w-0 flex-1 items-end gap-3">
          <motion.span key={voce.u === 'calma' ? 'calma' : voce.n} animate={fermo || voce.u === 'calma' ? undefined : voce.u === 'felice' ? { y: [0, -20, 0, -9, 0] } : { x: [0, -5, 5, 0] }} transition={{ duration: 0.6 }} className="block w-[70px] shrink-0 -scale-x-100 sm:w-[86px]">
            <DisegnoPapera umore={voce.u} className="block w-full" />
          </motion.span>
          <div className="mb-3 min-h-[52px] min-w-0 flex-1 content-center" role="status">
            <AnimatePresence mode="wait" initial={false}>
              <motion.p key={voce.n} initial={fermo ? false : { opacity: 0, scale: 0.92 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.13 }} className={`w-fit max-w-[62ch] origin-bottom-left rounded-2xl rounded-bl-sm px-4 py-2.5 text-[16px] font-medium leading-snug ${vinta ? 'bg-pine text-white' : 'bg-white'}`}>
                {voce.n ? voce.t : 'Fai la tua prima mossa. Se ti blocchi, chiedimi un consiglio.'}
              </motion.p>
            </AnimatePresence>
          </div>
        </div>
        <div className="flex flex-wrap gap-2.5">
          {vinta ? (
            <>
              <button type="button" onClick={() => riparti(true)} className="btn btn-yellow">
                Un’altra partita
              </button>
              <Link to={`/algoritmo/${g.algo}?vista=guarda`} className="btn">
                Guarda come fa {algoById[g.algo].name.replace(/\s*\(.*\)/, '')}
              </Link>
            </>
          ) : (
            <>
              <button type="button" onClick={() => setAiuto(aiuto + 1)} className="btn">
                <Lightbulb size={18} /> Un consiglio
              </button>
              <button type="button" onClick={() => riparti(false)} className="btn">
                <RotateCcw size={17} /> Da capo
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

/** Il banco con tutti i giochini, uno per volta. */
export default function Banco({ iniziale = 'papere', scelto, scegli, titolo }: { iniziale?: GiocoId; scelto?: GiocoId; scegli?: (id: GiocoId) => void; titolo?: 'h2' | 'h3' }) {
  const { p } = useProgress()
  const [mio, setMio] = useState<GiocoId>(iniziale)
  const id = scelto ?? mio
  const lista = useRef<HTMLDivElement>(null)
  const prendi = (x: GiocoId) => {
    setMio(x)
    scegli?.(x)
    bus.emit({ type: 'sound', kind: 'pop' })
  }
  useEffect(() => {
    const l = lista.current
    const b = l?.querySelector<HTMLElement>('[aria-selected=true]')
    if (l && b) l.scrollTo({ left: b.offsetLeft - l.clientWidth / 2 + b.clientWidth / 2, behavior: 'smooth' })
  }, [id])
  const frecce = (e: KeyboardEvent) => {
    const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
    if (!d) return
    e.preventDefault()
    const q = GIOCHI[(GIOCHI.findIndex((g) => g.id === id) + d + GIOCHI.length) % GIOCHI.length].id
    prendi(q)
    window.setTimeout(() => lista.current?.querySelector<HTMLElement>('[aria-selected=true]')?.focus(), 0)
  }
  return (
    <div>
      <div ref={lista} role="tablist" aria-label="Giochini" onKeyDown={frecce} className="relative -mx-4 flex gap-1 overflow-x-auto px-3 pb-3 pt-2 sm:mx-0 sm:justify-between sm:overflow-visible sm:px-0" style={{ scrollbarWidth: 'none' }}>
        {GIOCHI.map((g) => {
          const si = g.id === id
          return (
            <button
              key={g.id}
              type="button"
              role="tab"
              aria-selected={si}
              tabIndex={si ? 0 : -1}
              onClick={() => prendi(g.id)}
              className="group relative flex w-[78px] shrink-0 flex-col items-center gap-2.5 rounded-2xl py-1.5"
            >
              <span className={`grid h-[64px] w-[64px] place-items-center rounded-[20px] transition-transform duration-200 ease-[cubic-bezier(0.3,1.8,0.5,1)] ${si ? 'scale-105' : 'group-hover:-translate-y-1.5 group-hover:-rotate-3'}`} style={{ background: g.c, boxShadow: si ? '0 0 0 3px #fff, 0 0 0 6px #17362d' : undefined }}>
                <Icona id={g.id} />
              </span>
              <span className={`text-[14.5px] leading-tight ${si ? 'font-bold' : 'font-medium text-ink-soft'}`}>{g.corto}</span>
              {p.flags[chiaveGioco(g.id)] ? (
                <svg viewBox="0 0 20 20" className="absolute right-0 top-[-4px] w-[22px]" role="img" aria-label="già vinto">
                  <circle cx="10" cy="10" r="10" fill="#0f7a55" />
                  <path d="M5.5 10.4 l3 3 l6 -6.6" stroke="#fff" strokeWidth="2.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              ) : null}
            </button>
          )
        })}
      </div>
      <div role="tabpanel" aria-label={giocoById[id].nome} className="overflow-hidden rounded-[28px] transition-colors duration-500" style={{ background: giocoById[id].c }}>
        <Tavolo key={id} id={id} titolo={titolo} />
      </div>
    </div>
  )
}

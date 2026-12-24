import { motion } from 'framer-motion'
import { SkipForward } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { FormatArt } from '../../../components/DalCorso'
import { GameOver, Hud, Intro } from '../../../components/GameKit'
import { M } from '../../../components/Tex'
import { bus } from '../../../lib/bus'
import { makeRng } from '../../../lib/rng'
import type { Rng } from '../../../lib/types'
import { bersaglio, type Bersaglio } from './logica'
import { useTempo } from './pezzi'

const INK = '#4fc0b5'
const TEMPO = 90
const pesoTex = (w: number) => (w < 1 ? `\\tfrac1{${1 / w}}` : String(w))

export default function Bit() {
  const [fase, setFase] = useState<'intro' | 'gioco' | 'fine'>('intro')
  const [b, setB] = useState<Bersaglio | null>(null)
  const [su, setSu] = useState<boolean[]>(() => new Array<boolean>(7).fill(false))
  const [punti, setPunti] = useState(0)
  const [serie, setSerie] = useState(0)
  const [fatti, setFatti] = useState<{ n: number; s: string }[]>([])
  const [ok, setOk] = useState(false)
  const g = useRef<Rng>(makeRng())
  const livello = useRef(0)
  const attesa = useRef(0)
  useEffect(() => () => window.clearTimeout(attesa.current), [])
  const tempo = useTempo(TEMPO, fase === 'gioco', () => setFase('fine'))
  const nuovo = useCallback((passa = true) => {
    if (passa) livello.current++
    setB((q) => bersaglio(g.current, livello.current, q?.n))
    setSu(new Array<boolean>(7).fill(false))
    setOk(false)
  }, [])
  const via = () => {
    g.current = makeRng()
    livello.current = 0
    setPunti(0)
    setSerie(0)
    setFatti([])
    setB(bersaglio(g.current, 0))
    setSu(new Array<boolean>(7).fill(false))
    setOk(false)
    tempo.ricarica()
    setFase('gioco')
  }
  const scritto = (v: boolean[], q: Bersaglio) => {
    const s = v.map(Number).join('')
    return q.dopoVirgola ? `${s.slice(0, 4)}.${s.slice(4)}` : s
  }
  const tocca = useCallback((i: number) => {
    if (!b || ok || fase !== 'gioco') return
    const v = su.map((x, k) => (k === i ? !x : x))
    setSu(v)
    const somma = v.reduce((s, x, k) => s + (x ? b.pesi[k] : 0), 0)
    if (somma !== b.n) {
      bus.emit({ type: 'sound', kind: 'tick' })
      return
    }
    setOk(true)
    bus.emit({ type: 'sound', kind: 'ok' })
    setPunti((p) => p + 10 + livello.current * 2 + Math.min(serie, 10))
    setSerie(serie + 1)
    setFatti((f) => [...f, { n: b.n, s: scritto(v, b) }])
    attesa.current = window.setTimeout(() => nuovo(), 480)
  }, [b, ok, fase, su, serie, nuovo])
  const salta = () => {
    if (ok) return
    setSerie(0)
    nuovo(false)
  }
  useEffect(() => {
    if (fase !== 'gioco') return
    const h = (e: KeyboardEvent) => {
      const k = Number(e.key)
      if (k >= 1 && k <= 7) tocca(k - 1)
    }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [fase, tocca])
  if (fase === 'intro')
    return (
      <Intro title="Interruttori" ink={INK} art={<FormatArt id="bit" play />} onStart={via}>
        Ogni interruttore vale una potenza di 2. Accendi quelli giusti finché la somma fa il numero scritto in alto, prima che finiscano i novanta secondi. Più avanti arrivano le cifre dopo la virgola, poi i valori sopra agli interruttori spariscono.
      </Intro>
    )
  if (fase === 'fine' || !b)
    return (
      <GameOver game="bit" unit="punti" score={punti} onAgain={via} detail={`${fatti.length} ${fatti.length === 1 ? 'numero composto' : 'numeri composti'}`}>
        {fatti.length > 0 && (
          <ul className="mx-auto mt-5 flex max-w-xl flex-wrap justify-center gap-2">
            {fatti.map((f, i) => <li key={i} className="rounded-(--radius-tasto) bg-paper-deep px-3 py-1 text-[16px]"><M>{`${f.n} = (${f.s.replace(/^0+(?=\d)/, '')})_2`}</M></li>)}
          </ul>
        )}
      </GameOver>
    )
  const somma = su.reduce((s, x, k) => s + (x ? b.pesi[k] : 0), 0)
  return (
    <div>
      <h1 className="sr-only">Interruttori</h1>
      <Hud left={tempo.resta} total={TEMPO} score={punti} combo={serie} ink={INK} />
      <div className="paper p-4 sm:p-7">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-[16px] text-ink-soft">Componi</p>
            <motion.p key={b.n} initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="font-display text-[clamp(48px,15vw,84px)] font-semibold leading-none tabular-nums" aria-live="assertive">{b.n}</motion.p>
          </div>
          <div className="text-right">
            <p className="text-[16px] text-ink-soft">Adesso fa</p>
            <p className={`font-display text-[clamp(28px,8vw,44px)] font-semibold leading-none tabular-nums ${ok ? 'text-pine' : somma > b.n ? 'text-pink-deep' : ''}`} aria-live="polite">{somma}</p>
          </div>
        </div>
        <div className="mt-7 flex items-end justify-between gap-1 sm:justify-center sm:gap-4">
          {b.pesi.map((w, i) => (
            <div key={i} className="flex min-w-0 flex-1 items-end sm:flex-none">
              {b.dopoVirgola > 0 && i === 7 - b.dopoVirgola && <span className="mb-2 mr-1 h-2.5 w-2.5 shrink-0 self-end rounded-full bg-ink sm:mr-4" aria-label="punto" />}
              <button type="button" role="switch" aria-checked={su[i]} aria-label={`Vale ${w}`} onClick={() => tocca(i)} className="group flex w-full flex-col items-center gap-2 rounded-xl py-1 sm:w-[58px]">
                <span className="flex h-9 items-end text-[19px] sm:text-[22px]">{b.coperti ? <span className="text-lead" aria-hidden>?</span> : <M>{pesoTex(w)}</M>}</span>
                <span className="relative block h-[104px] w-full max-w-[50px] rounded-full bg-ink p-[5px]">
                  <motion.span layout transition={{ type: 'spring', stiffness: 620, damping: 34 }} className="absolute left-1/2 block aspect-square w-[78%] -translate-x-1/2 rounded-full" style={{ background: su[i] ? '#f4c54a' : '#8aa9ae', ...(su[i] ? { top: 6 } : { bottom: 6 }) }} />
                </span>
                <span className="font-mono text-[22px] font-bold" aria-hidden>{su[i] ? 1 : 0}</span>
              </button>
            </div>
          ))}
        </div>
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <p className="text-[17px]"><M>{`(${scritto(su, b)})_2`}</M></p>
          <button type="button" onClick={salta} className="btn btn-sm"><SkipForward size={16} aria-hidden /> Salta</button>
        </div>
      </div>
    </div>
  )
}

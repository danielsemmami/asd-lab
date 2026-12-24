import { COL_MOUSE } from '../../../lib/tastiera'
import { motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { T } from '../../../components/Tex'
import { useProgress } from '../../../lib/progress'

/** Conto alla rovescia che si può mettere in pausa. `togli` fa perdere dei secondi. */
export function useTempo(secondi: number, corre: boolean, fine: () => void) {
  const [resta, setResta] = useState(secondi)
  const ora = useRef(secondi)
  const f = useRef(fine)
  f.current = fine
  useEffect(() => {
    if (!corre) return
    let prima = performance.now()
    const id = window.setInterval(() => {
      const t = performance.now()
      ora.current = Math.max(0, ora.current - (t - prima) / 1000)
      prima = t
      setResta(ora.current)
      if (ora.current <= 0) {
        window.clearInterval(id)
        f.current()
      }
    }, 100)
    return () => window.clearInterval(id)
  }, [corre])
  const ricarica = useCallback(() => {
    ora.current = secondi
    setResta(secondi)
  }, [secondi])
  const togli = useCallback((s: number) => {
    ora.current = Math.max(0, ora.current - s)
    setResta(ora.current)
  }, [])
  return { resta, ricarica, togli }
}

/** Tiene il valore più alto mai raggiunto, per i traguardi. */
export function useMassimo() {
  const { patch } = useProgress()
  return useCallback((k: string, v: number) => patch((p) => (v > (p.flags[k] ?? 0) ? { flags: { ...p.flags, [k]: v } } : {})), [patch])
}

/** A che punto è la partita: una tacca per giro, colorata quando il giro è finito. */
export function Giri({ quanti, voti, nome }: { quanti: number; voti: number[]; nome: string }) {
  return (
    <div className="flex items-center gap-1.5" role="img" aria-label={`${nome} ${Math.min(voti.length + 1, quanti)} di ${quanti}`}>
      {Array.from({ length: quanti }, (_, i) => (
        <span key={i} className="relative h-3 w-8 overflow-hidden rounded-full border-[1.5px] border-line bg-white sm:w-11" style={i === voti.length ? { borderColor: 'var(--color-ink)' } : undefined}>
          {i < voti.length && <motion.span className="absolute inset-y-0 left-0 bg-pine" initial={{ width: 0 }} animate={{ width: `${Math.max(12, voti[i] * 100)}%` }} />}
        </span>
      ))}
    </div>
  )
}

/** Riga in cima a un gioco a giri: titolo del giro, tacche e punti. */
export function Testa({ titolo, quanti, voti, punti, nome, children }: { titolo: string; quanti: number; voti: number[]; punti: number; nome: string; children?: ReactNode }) {
  return (
    <div className="mb-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
      <h1 className="font-display text-[clamp(24px,5vw,34px)] font-semibold leading-tight">{titolo}</h1>
      <div className="flex flex-wrap items-center gap-4">
        {children}
        <Giri quanti={quanti} voti={voti} nome={nome} />
        <motion.span key={punti} initial={{ scale: 1.25 }} animate={{ scale: 1 }} className="min-w-14 rounded-(--radius-tasto) border-[1.5px] border-line bg-white px-3 py-1 text-center font-display text-xl font-semibold tabular-nums" aria-label={`Punti ${punti}`}>
          {punti}
        </motion.span>
      </div>
    </div>
  )
}

/** Il riquadro che chiude un giro: com'è andata, perché, e il tasto per andare avanti. */
export function Esito({ bene, titolo, testo, avanti, ultimo, children }: { bene: boolean; titolo: string; testo: string; avanti: () => void; ultimo?: boolean; children?: ReactNode }) {
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="rounded-(--radius-scheda) p-4 sm:p-5" style={{ background: bene ? 'var(--t-verde)' : 'var(--color-orange-soft)' }} role="status">
      <p className="font-display text-[20px] font-semibold leading-snug">{titolo}</p>
      {children}
      <p className="mt-1.5 max-w-[66ch] text-[16px] leading-relaxed"><T s={testo} /></p>
      <button autoFocus={COL_MOUSE} type="button" onClick={avanti} className="btn btn-ink mt-3.5 !px-6">
        {ultimo ? 'Vedi com’è andata' : 'Avanti'} <ArrowRight size={18} aria-hidden />
      </button>
    </motion.div>
  )
}

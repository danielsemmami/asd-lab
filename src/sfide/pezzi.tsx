import { motion } from 'framer-motion'
import { Check, Copy, Minus, QrCode, Share2, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import { curvaDi } from '../components/Avatar'
import { Qr } from '../components/Qr'
import type { Mossa } from './rete'
import { indirizzo } from './stato'

/** La curva di un nome, che si completa man mano che arrivano i punti. */
export function Ritratto({ nome, quota = 1, className = '' }: { nome: string | null; quota?: number; className?: string }) {
  const c = useMemo(() => curvaDi(nome ?? ''), [nome])
  if (!nome)
    return (
      <svg viewBox="0 0 40 40" className={`shrink-0 rounded-full ${className}`} aria-hidden>
        <circle cx="20" cy="20" r="19" fill="var(--color-paper-deep)" stroke="var(--color-edge)" strokeWidth="1" strokeDasharray="3 2.4" />
        <text x="20" y="26.5" textAnchor="middle" fontSize="19" fontWeight="600" fill="var(--color-ink-soft)" fontFamily="var(--font-display)">?</text>
      </svg>
    )
  return (
    <svg viewBox="0 0 40 40" className={`shrink-0 rounded-full ${className}`} aria-hidden>
      <rect width="40" height="40" fill={c.fondo} />
      <path d={c.d} fill="none" stroke={c.segno} strokeOpacity="0.24" strokeWidth="1.5" strokeLinejoin="round" />
      <motion.path d={c.d} fill="none" stroke={c.segno} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" pathLength={1} strokeDasharray="1 1" initial={{ strokeDashoffset: 1 }} animate={{ strokeDashoffset: 1 - Math.max(0, Math.min(1, quota)) }} transition={{ duration: 0.9, ease: 'easeInOut' }} opacity={quota > 0 ? 1 : 0} />
    </svg>
  )
}

/** Una casella per domanda. Forma e colore dicono la stessa cosa. */
export function Caselle({ quante, mosse, fatte, nome }: { quante: number; mosse: Mossa[]; fatte?: number; nome: string }) {
  const giuste = mosse.filter((m) => m[1] > 0).length
  return (
    <span className="flex gap-[3px]" role="img" aria-label={`${nome}, ${fatte ?? mosse.length} risposte su ${quante}, ${giuste} giuste`}>
      {Array.from({ length: quante }, (_, i) => {
        const m = mosse[i]
        const data = m || i < (fatte ?? 0)
        return (
          <motion.span key={`${i}-${!!m}`} initial={m ? { scale: 1.5 } : false} animate={{ scale: 1 }} className={`grid h-[18px] flex-1 place-items-center rounded-[4px] border-[1.5px] sm:h-5 ${m ? (m[1] > 0 ? 'border-pine bg-pine text-white' : 'border-ink bg-white text-ink') : data ? 'border-edge bg-paper-deep' : 'border-line bg-white'}`}>
            {m ? m[1] > 0 ? <Check size={12} strokeWidth={4} /> : <X size={12} strokeWidth={3.4} /> : data ? <Minus size={11} strokeWidth={3} /> : null}
          </motion.span>
        )
      })}
    </span>
  )
}

export const somma = (m: Mossa[]) => m.reduce((s, x) => s + x[1], 0)
/** Il massimo che si può fare con una risposta immediata. */
export const PIENO = 150

/** Link da mandare: condividi, copia, oppure il codice da inquadrare. */
export function Invito({ corso, id }: { corso: string; id: string }) {
  const url = indirizzo(corso, id)
  const [detto, setDetto] = useState('')
  const [qr, setQr] = useState(false)
  const puo = typeof navigator !== 'undefined' && 'share' in navigator
  const manda = () => navigator.share({ title: 'Mathsterclass', text: 'Ti sfido a sette domande.', url }).catch(() => {})
  const copia = () =>
    navigator.clipboard.writeText(url).then(
      () => {
        setDetto('Copiato')
        window.setTimeout(() => setDetto(''), 2200)
      },
      () => setDetto('Selezionalo e copialo a mano'),
    )
  return (
    <div className="rounded-(--radius-scheda) bg-yellow-soft p-4 text-left sm:p-5">
      <p className="text-[16px] leading-relaxed">Manda questo link a chi vuoi sfidare. Il posto è uno, lo prende chi comincia per primo.</p>
      <div className="mt-3 flex flex-wrap gap-2.5">
        <input readOnly value={url} onFocus={(e) => e.currentTarget.select()} aria-label="Link della sfida" className="field min-w-0 flex-1 basis-56 text-ellipsis" />
        {puo && <button type="button" onClick={manda} className="btn btn-ink"><Share2 size={17} aria-hidden /> Manda</button>}
        <button type="button" onClick={copia} className={`btn ${puo ? '' : 'btn-ink'}`}><Copy size={17} aria-hidden /> <span aria-live="polite">{detto || 'Copia'}</span></button>
        <button type="button" onClick={() => setQr(!qr)} aria-expanded={qr} className="btn"><QrCode size={17} aria-hidden /> Codice</button>
      </div>
      {qr && <div className="mt-4 w-48 rounded-lg border border-line bg-white p-1"><Qr url={url} label="Codice da inquadrare con l’altro telefono" /></div>}
    </div>
  )
}

import { cambiaSegno, SENZA_MENO } from '../lib/tastiera'

/** Mette e toglie il meno dove la tastiera dei numeri non ce l'ha. Altrove non compare. */
export function CambiaSegno({ valore, cambia, fermo }: { valore: string; cambia: (v: string) => void; fermo?: boolean }) {
  if (!SENZA_MENO) return null
  return (
    // il campo resta quello di prima, così la tastiera non si chiude e non si apre
    <button type="button" aria-label="Cambia segno" disabled={fermo} onMouseDown={(e) => e.preventDefault()} onClick={() => cambia(cambiaSegno(valore))} className="btn shrink-0 !px-3.5 font-mono text-[19px]">
      ±
    </button>
  )
}

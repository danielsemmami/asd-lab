import { useCallback } from 'react'
import { useProgress, type Progress } from '../lib/progress'
import type { Rng } from '../lib/types'
import { uscite } from './genera'
import type { Famiglia, Scritto } from './tipi'

/** Da qui in su un esercizio conta come svolto. */
export const SOGLIA = 5
const chiave = (fam: string, v: number) => `s:${fam}:${v}`
/** I punti migliori in una variante, oppure niente se non è mai stata provata. */
export const migliore = (p: Progress, fam: Famiglia, v: number): number | undefined => p.best[chiave(fam.id, v)]
export const svolte = (p: Progress, fam: Famiglia) => fam.varianti.filter((_, v) => (migliore(p, fam, v) ?? 0) >= SOGLIA).length

/** Prima gli esercizi non ancora svolti e quelli usciti più spesso, mai due volte di fila lo stesso. */
export function scegliVariante(s: Scritto, p: Progress, fam: Famiglia, r: Rng, evita?: number): number {
  const tutte = fam.varianti.map((_, v) => v)
  const altre = tutte.length > 1 ? tutte.filter((v) => v !== evita) : tutte
  const peso = (v: number) => (1 + 1.5 * uscite(s, fam.id, v)) * ((migliore(p, fam, v) ?? 0) >= SOGLIA ? 0.15 : 1)
  let x = r.next() * altre.reduce((t, v) => t + peso(v), 0)
  return altre.find((v) => (x -= peso(v)) < 0) ?? altre[altre.length - 1]
}

/** Scrive il risultato nei progressi e restituisce gli XP presi. */
export function useSegna() {
  const { record, setBest } = useProgress()
  return useCallback(
    (fam: Famiglia, v: number, punti: number, zitto = false) => {
      setBest(chiave(fam.id, v), punti)
      return record(`s:${fam.id}`, punti >= SOGLIA, Math.round(12 + punti * 6), fam.cap[0], zitto)
    },
    [record, setBest],
  )
}

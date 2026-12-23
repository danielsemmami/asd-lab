import type { Algorithm } from '../lib/types'
import type { Chapter, Corso } from './tipi'

/*
  Il corso aperto in questo momento. È uno solo: cambiandolo l'app viene rimontata
  da capo, quindi chi importa `corso` legge sempre quello giusto.
*/
export let corso: Corso = undefined as unknown as Corso
export function attiva(c: Corso) {
  corso = c
}

/** Un valore ricavato dal corso, calcolato una volta sola per ciascun corso. */
export function perCorso<T>(calcola: (c: Corso) => T): () => T {
  const fatti = new WeakMap<Corso, { v: T }>()
  return () => {
    let x = fatti.get(corso)
    if (!x) fatti.set(corso, (x = { v: calcola(corso) }))
    return x.v
  }
}

const perId = perCorso((c) => Object.fromEntries(c.algorithms.map((a) => [a.id, a])) as Record<string, Algorithm>)
export const algoDi = (id: string): Algorithm | undefined => perId()[id]
export const capitolo = (n: number): Chapter => corso.chapters[n - 1]
export const gensDi = (n: number) => corso.generators.filter((g) => g.chapter === n)
export const algosDi = (n: number) => corso.algorithms.filter((a) => a.chapter === n)

/** Capitoli che servono subito prima di `n`, e quelli che `n` apre. */
export const primaDi = (n: number) => corso.edges.filter(([, b]) => b === n).map(([a]) => a)
export const dopoDi = (n: number) => corso.edges.filter(([a]) => a === n).map(([, b]) => b)
/** Tutti quelli che servono prima di `n`. */
export function tuttiPrimaDi(n: number): Set<number> {
  const out = new Set<number>()
  const go = (x: number) => primaDi(x).forEach((a) => !out.has(a) && (out.add(a), go(a)))
  go(n)
  return out
}

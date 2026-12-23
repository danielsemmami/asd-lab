import { COST_IDS, COST_OPS, type CostId, type CostOp } from '../content/costi'
import type { Rng } from '../../../lib/types'

export const ROWS = 3
export const COLS = 4
export interface Cartella {
  cells: CostId[]
  on: boolean[]
}
export const PRIZES = [
  { id: 'ambo', name: 'Ambo', how: 'due sulla stessa riga', pts: 50 },
  { id: 'terna', name: 'Terna', how: 'tre sulla stessa riga', pts: 100 },
  { id: 'quaterna', name: 'Quaterna', how: 'una riga intera', pts: 200 },
  { id: 'tombola', name: 'Tombola', how: 'tutta la cartella', pts: 400 },
] as const
export const MAX_CALLS = 30

export const newCartella = (r: Rng): Cartella => ({ cells: r.sample(COST_IDS, ROWS * COLS), on: Array(ROWS * COLS).fill(false) })

/** Quanti premi ha maturato una cartella (0-4), in ordine: ambo, terna, quaterna, tombola. */
export function level(c: Cartella): number {
  if (c.on.every(Boolean)) return 4
  let best = 0
  for (let i = 0; i < ROWS; i++) best = Math.max(best, c.on.slice(i * COLS, (i + 1) * COLS).filter(Boolean).length)
  return Math.max(0, best - 1)
}
export const stamp = (c: Cartella, id: CostId): Cartella => {
  const i = c.cells.indexOf(id)
  return i < 0 || c.on[i] ? c : { ...c, on: c.on.map((x, j) => x || j === i) }
}

/** La prossima chiamata: di solito un costo che manca ancora a qualcuno. */
export function draw(r: Rng, cards: Cartella[], used: Set<string>): CostOp {
  const missing = [...new Set(cards.flatMap((c) => c.cells.filter((_, i) => !c.on[i])))]
  const cls = missing.length && r.next() < 0.85 ? r.pick(missing) : r.pick(COST_IDS)
  const all = COST_OPS.filter((o) => o.c === cls)
  const fresh = all.filter((o) => !used.has(o.t))
  return r.pick(fresh.length ? fresh : all)
}

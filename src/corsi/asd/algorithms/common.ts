import type { Ask, Cell, Frame, Tone, View } from '../../../lib/types'

export class Rec {
  frames: Frame[] = []
  push(view: View, msg: string, line?: number, vars?: Record<string, string | number>, ask?: Ask) {
    this.frames.push({ view, msg, line, vars: vars ? { ...vars } : undefined, ask })
  }
}

export const toCells = (vals: (number | string)[], prefix = 'c'): Cell[] =>
  vals.map((v, i) => ({ id: `${prefix}${i}`, v }))

export const cellsClone = (c: Cell[]) => c.map((x) => ({ ...x }))

export const tones = (entries: [number, Tone][]): Record<number, Tone> => {
  const t: Record<number, Tone> = {}
  for (const [i, tone] of entries) if (i >= 0) t[i] = tone
  return t
}

export const INF = Number.POSITIVE_INFINITY
export const fmt = (x: number) => (x === INF ? '∞' : x === -INF ? '−∞' : Number.isInteger(x) ? String(x) : x.toFixed(1))

// Normalizza input numerici dell'utente
export function nums(x: any, fallback: number[]): number[] {
  if (Array.isArray(x)) return x.map(Number).filter((n) => Number.isFinite(n))
  if (typeof x === 'string') {
    const r = x
      .split(/[,\s;]+/)
      .map((s) => s.trim())
      .filter(Boolean)
      .map(Number)
      .filter((n) => Number.isFinite(n))
    return r.length ? r : fallback
  }
  return fallback
}

import type { Ask, Cell, DepositoView, Frame, Tone, View } from '../../../lib/types'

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

/** Come `nums`, per gli algoritmi che senza dati non hanno niente da fare: un campo vuoto torna all'esempio. */
export function dati(x: any, esempio: number[], va: (n: number) => boolean = () => true): number[] {
  const v = nums(x, esempio).filter(va)
  return v.length ? v : esempio
}

/** Una struttura d'appoggio da tenere accanto alla scena. Ogni elemento può avere un secondo valore, per esempio la priorità. */
export function deposito(title: string, forma: DepositoView['forma'], cose: (string | number | [string | number, string])[], vuoto?: string): DepositoView {
  const visti = new Map<string, number>()
  return {
    kind: 'deposito',
    title,
    forma,
    vuoto,
    items: cose.map((x) => {
      const [v, sub] = Array.isArray(x) ? x : [x, undefined]
      const k = (visti.get(String(v)) ?? 0) + 1
      visti.set(String(v), k)
      return { id: `${v}#${k}`, v, sub }
    }),
  }
}
export const insieme = (views: View[]): View => ({ kind: 'stack', views })

/** Opzioni diverse fra loro, con quella giusta in un posto che dipende dai dati e non è sempre lo stesso. */
export function scelte(giusta: string, altre: string[], seme: number): { options: string[]; answer: number } {
  const diverse = [...new Set(altre)].filter((x) => x !== giusta).slice(0, 3)
  const posto = Math.abs(Math.round(seme)) % (diverse.length + 1)
  const options = [...diverse.slice(0, posto), giusta, ...diverse.slice(posto)]
  return { options, answer: posto }
}

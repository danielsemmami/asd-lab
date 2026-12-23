import type { Mat } from './matrici'

/* Immagini calcolate, valori fra 0 (nero) e 1 (bianco). Nessuna fotografia da scaricare. */
export interface Quadro {
  id: string
  nome: string
  f: (x: number, y: number) => number // x, y in [−1, 1], y verso l'alto
}
const lim = (v: number) => Math.max(0, Math.min(1, v))
const liscio = (a: number, b: number, x: number) => {
  const t = lim((x - a) / (b - a))
  return t * t * (3 - 2 * t)
}
const gradino = (a: number, x: number, s = 0.03) => liscio(a - s, a + s, x)
export const QUADRI: Quadro[] = [
  {
    id: 'fiore',
    nome: 'Fiore',
    f: (x, y) => {
      const r = Math.hypot(x, y)
      const a = Math.atan2(y, x)
      const petalo = 0.42 + 0.46 * Math.abs(Math.cos(3.5 * a))
      const dentro = 1 - gradino(petalo, r, 0.05)
      const luce = 0.55 + 0.4 * Math.cos(7 * a) * (r / petalo) - 0.25 * r
      const cuore = 1 - gradino(0.2, r, 0.03)
      const puntini = 0.5 + 0.5 * Math.sin(40 * x) * Math.sin(40 * y)
      return lim((1 - dentro) * (0.16 + 0.1 * (y + 1)) + dentro * (1 - cuore) * luce + cuore * (0.25 + 0.3 * puntini))
    },
  },
  {
    id: 'mandelbrot',
    nome: 'Mandelbrot',
    f: (x, y) => {
      const [cx, cy] = [x * 1.35 - 0.62, y * 1.3]
      let [a, b, k] = [0, 0, 0]
      while (a * a + b * b < 16 && k < 60) {
        ;[a, b] = [a * a - b * b + cx, 2 * a * b + cy]
        k++
      }
      if (k === 60) return 0.04
      const s = k + 1 - Math.log2(Math.max(1e-9, Math.log(Math.hypot(a, b))))
      return lim(1 - 0.92 * Math.exp(-s / 9) - (s > 8 ? 0.02 * s : 0))
    },
  },
  { id: 'tessuto', nome: 'Tessuto', f: (x, y) => lim(0.5 + 0.22 * Math.sin(9 * x) + 0.22 * Math.cos(7 * y)) },
  {
    id: 'mirino',
    nome: 'Cerchi',
    f: (x, y) => {
      const r = Math.hypot(x, y)
      return lim((0.5 + 0.42 * Math.cos(18 * r)) * (1 - 0.35 * r) + (Math.abs(x) < 0.03 || Math.abs(y) < 0.03 ? -0.3 : 0))
    },
  },
  {
    id: 'lettera',
    nome: 'Lettera',
    f: (x, y) => {
      const spess = 0.13
      const t = (0.75 - y) / 1.5
      const gamba = Math.min(Math.abs(x - t * 0.62), Math.abs(x + t * 0.62))
      const asta = Math.abs(y + 0.18) < 0.09 && Math.abs(x) < 0.42
      const dentro = (gamba < spess && Math.abs(y) < 0.76) || asta
      return dentro ? 0.08 : lim(0.86 + 0.08 * x)
    },
  },
]
export const quadro = (id: string, n = 64, m = n): Mat => {
  const q = QUADRI.find((a) => a.id === id)!
  return Array.from({ length: n }, (_, i) => Array.from({ length: m }, (_, j) => q.f(((j + 0.5) / m) * 2 - 1, 1 - ((i + 0.5) / n) * 2)))
}

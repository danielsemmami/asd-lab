import type { Vet } from './matrici'

export type F2 = (x: number, y: number) => number
export interface Paesaggio {
  id: string
  nome: string
  tex: string
  f: F2
  g: (x: number, y: number) => [number, number]
  x: [number, number]
  y: [number, number]
  minimi: [number, number][]
  da: [number, number]
  alfa: number // passo che va bene
  L?: number // costante di Lipschitz del gradiente, se è una quadratica
}

/** Gradiente numerico con le differenze centrate, per le funzioni scritte senza. */
export const gradiente = (f: F2, h = 1e-5) => (x: number, y: number): [number, number] => [(f(x + h, y) - f(x - h, y)) / (2 * h), (f(x, y + h) - f(x, y - h)) / (2 * h)]

export function discesa(g: (x: number, y: number) => [number, number], da: [number, number], alfa: number, n: number, tol = 0): [number, number][] {
  const out: [number, number][] = [da]
  for (let k = 0; k < n; k++) {
    const [x, y] = out[k]
    const [a, b] = g(x, y)
    if (Math.hypot(a, b) <= tol) break
    const p: [number, number] = [x - alfa * a, y - alfa * b]
    out.push(p)
    if (!Number.isFinite(p[0] + p[1]) || Math.hypot(...p) > 1e6) break
  }
  return out
}
/** Backtracking: si dimezza α finché la discesa è sufficiente (Armijo). */
export function armijo(f: (x: Vet) => number, g: (x: Vet) => Vet, x: Vet, alfa0 = 1, rho = 0.5, c1 = 0.25): { alfa: number; prove: { alfa: number; f: number; tetto: number; ok: boolean }[] } {
  const gx = g(x)
  const q = gx.reduce((s, v) => s + v * v, 0)
  const fx = f(x)
  const prove: { alfa: number; f: number; tetto: number; ok: boolean }[] = []
  let alfa = alfa0
  for (let k = 0; k < 40; k++) {
    const v = f(x.map((t, i) => t - alfa * gx[i]))
    const tetto = fx - c1 * alfa * q
    prove.push({ alfa, f: v, tetto, ok: v <= tetto })
    if (v <= tetto) break
    alfa *= rho
  }
  return { alfa, prove }
}

export const PAESAGGI: Paesaggio[] = [
  { id: 'conca', nome: 'Conca tonda', tex: 'x^2 + y^2', f: (x, y) => x * x + y * y, g: (x, y) => [2 * x, 2 * y], x: [-3, 3], y: [-2, 2], minimi: [[0, 0]], da: [-2.4, 1.4], alfa: 0.2, L: 2 },
  { id: 'valle', nome: 'Valle stretta', tex: '\\tfrac12 (x^2 + 10y^2)', f: (x, y) => 0.5 * (x * x + 10 * y * y), g: (x, y) => [x, 10 * y], x: [-3, 3], y: [-2, 2], minimi: [[0, 0]], da: [-2.6, 1], alfa: 0.15, L: 10 },
  { id: 'inclinata', nome: 'Valle inclinata', tex: 'x^2 + xy + y^2 - x', f: (x, y) => x * x + x * y + y * y - x, g: (x, y) => [2 * x + y - 1, x + 2 * y], x: [-3, 3], y: [-2, 2], minimi: [[2 / 3, -1 / 3]], da: [-2.3, 1.5], alfa: 0.2, L: 3 },
  { id: 'due', nome: 'Due conche', tex: '\\tfrac14 x^4 - x^2 + \\tfrac14 x + y^2', f: (x, y) => 0.25 * x ** 4 - x * x + 0.25 * x + y * y, g: (x, y) => [x ** 3 - 2 * x + 0.25, 2 * y], x: [-3, 3], y: [-2, 2], minimi: [[-1.473, 0], [1.347, 0]], da: [2.3, 1.5], alfa: 0.12 },
  { id: 'banana', nome: 'Rosenbrock', tex: '(1 - x)^2 + 5\\,(y - x^2)^2', f: (x, y) => (1 - x) ** 2 + 5 * (y - x * x) ** 2, g: (x, y) => [-2 * (1 - x) - 20 * x * (y - x * x), 10 * (y - x * x)], x: [-2, 2], y: [-0.8, 3], minimi: [[1, 1]], da: [-1.3, 2.2], alfa: 0.02 },
]

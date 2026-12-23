import type { Mat } from './matrici'

export type Bordo = 'zeri' | 'replica'

/** Convoluzione con lo stesso formato in uscita. Il filtro viene ribaltato, come vuole la definizione. */
export function convolvi(X: Mat, K: Mat, bordo: Bordo = 'zeri', ribalta = true): Mat {
  const [m, n, a, b] = [X.length, X[0].length, K.length, K[0].length]
  const [ca, cb] = [(a - 1) >> 1, (b - 1) >> 1]
  const px = (i: number, j: number) => {
    if (i >= 0 && i < m && j >= 0 && j < n) return X[i][j]
    return bordo === 'zeri' ? 0 : X[Math.min(m - 1, Math.max(0, i))][Math.min(n - 1, Math.max(0, j))]
  }
  return X.map((r, i) =>
    r.map((_, j) => {
      let s = 0
      for (let p = 0; p < a; p++) for (let q = 0; q < b; q++) s += (ribalta ? K[a - 1 - p][b - 1 - q] : K[p][q]) * px(i + p - ca, j + q - cb)
      return s
    }),
  )
}
export function gaussiano(n: number, sigma: number): Mat {
  const c = (n - 1) / 2
  const K = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => Math.exp(-((i - c) ** 2 + (j - c) ** 2) / (2 * sigma * sigma))))
  const s = K.flat().reduce((x, y) => x + y, 0)
  return K.map((r) => r.map((v) => v / s))
}
export const psnr = (A: Mat, B: Mat, max = 1) => {
  const e = A.flat().reduce((s, v, i) => s + (v - B.flat()[i]) ** 2, 0) / A.flat().length
  return e === 0 ? Infinity : 10 * Math.log10((max * max) / e)
}

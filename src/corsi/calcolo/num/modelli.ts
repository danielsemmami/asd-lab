import { avanti, cholesky, diff, dot, id, indietro, mat, mv, risolvi, tr, type Mat, type Vet } from './matrici'

export const potenze = (x: Vet, n: number): Mat => x.map((v) => Array.from({ length: n + 1 }, (_, k) => v ** k))
export const poli = (c: Vet, x: number) => c.reduceRight((s, a) => s * x + a, 0)

/** min ‖Ax − b‖² + λ‖x‖² con le equazioni normali, risolte con Cholesky quando si può. */
export function minimi(A: Mat, b: Vet, lambda = 0): Vet | null {
  const At = tr(A)
  const G = mat(At, A)
  const M = G.map((r, i) => r.map((v, j) => v + lambda * id(G.length)[i][j]))
  const d = mv(At, b)
  const L = cholesky(M)
  return L ? indietro(tr(L), avanti(L, d)) : risolvi(M, d)
}
/** Polinomio di grado n ai minimi quadrati, con le x riportate in [−1, 1] per non perdere cifre. */
export function adatta(x: Vet, y: Vet, n: number, lambda = 0): (t: number) => number {
  const [a, b] = [Math.min(...x), Math.max(...x)]
  const u = (t: number) => (b === a ? 0 : (2 * (t - a)) / (b - a) - 1)
  // base di Legendre: stessa soluzione, matrice molto meglio condizionata
  const base = (t: number) => {
    const P = [1, t]
    for (let k = 1; k < n; k++) P.push(((2 * k + 1) * t * P[k] - k * P[k - 1]) / (k + 1))
    return P.slice(0, n + 1)
  }
  const c = minimi(x.map((t) => base(u(t))), y, lambda) ?? []
  return (t) => dot(c, base(u(t)))
}
export const residuo = (A: Mat, x: Vet, b: Vet) => diff(b, mv(A, x))
export const mse = (y: Vet, z: Vet) => y.reduce((s, v, i) => s + (v - z[i]) ** 2, 0) / y.length
export const mae = (y: Vet, z: Vet) => y.reduce((s, v, i) => s + Math.abs(v - z[i]), 0) / y.length
export const media = (x: Vet) => x.reduce((a, b) => a + b, 0) / x.length
/** Retta che minimizza la somma dei valori assoluti: passa sempre per due dei punti. */
export function rettaL1(x: Vet, y: Vet): [number, number] {
  let best: [number, number] = [media(y), 0]
  let costo = Infinity
  for (let i = 0; i < x.length; i++)
    for (let j = i + 1; j < x.length; j++) {
      if (x[i] === x[j]) continue
      const m = (y[j] - y[i]) / (x[j] - x[i])
      const q = y[i] - m * x[i]
      const s = x.reduce((t, v, k) => t + Math.abs(y[k] - q - m * v), 0)
      if (s < costo - 1e-12) [best, costo] = [[q, m], s]
    }
  return best
}

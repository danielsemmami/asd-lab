export type F1 = (x: number) => number

export interface PassoBis {
  a: number
  b: number
  c: number
  fc: number
  tiene: 'sinistra' | 'destra' | 'fine'
}
export function bisezione(f: F1, a: number, b: number, tol = 1e-6, max = 60): PassoBis[] {
  const out: PassoBis[] = []
  let fa = f(a)
  while (out.length < max) {
    const c = a + (b - a) / 2
    const fc = f(c)
    if (fc === 0 || (b - a) / 2 < tol) {
      out.push({ a, b, c, fc, tiene: 'fine' })
      break
    }
    const sinistra = fa * fc < 0
    out.push({ a, b, c, fc, tiene: sinistra ? 'sinistra' : 'destra' })
    if (sinistra) b = c
    else [a, fa] = [c, fc]
  }
  return out
}
/** Quante dimezzature servono perché l'errore scenda sotto la tolleranza. */
export const passiBisezione = (a: number, b: number, tol: number) => Math.ceil(Math.log2((b - a) / tol) - 1)
export function puntoFisso(g: F1, x: number, n: number): number[] {
  const out = [x]
  for (let k = 0; k < n; k++) {
    x = g(x)
    out.push(x)
    if (!Number.isFinite(x) || Math.abs(x) > 1e8) break
  }
  return out
}
export function newton(f: F1, df: F1, x: number, n: number, tol = 1e-12): number[] {
  const out = [x]
  for (let k = 0; k < n; k++) {
    const d = df(x)
    if (Math.abs(d) < 1e-14) break
    const y = x - f(x) / d
    out.push(y)
    if (!Number.isFinite(y) || Math.abs(y) > 1e8 || Math.abs(y - x) < tol) break
    x = y
  }
  return out
}

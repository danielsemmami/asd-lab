export type F2t = (t: number, y: number) => number

/** Eulero esplicito: y_{k+1} = y_k + h f(t_k, y_k). */
export function eulero(f: F2t, t0: number, y0: number, h: number, n: number): [number, number][] {
  const out: [number, number][] = [[t0, y0]]
  for (let k = 0; k < n; k++) {
    const [t, y] = out[k]
    out.push([t0 + (k + 1) * h, y + h * f(t, y)])
  }
  return out
}
/** Eulero implicito: y_{k+1} = y_k + h f(t_{k+1}, y_{k+1}), con l'equazione risolta da Newton. */
export function euleroImplicito(f: F2t, t0: number, y0: number, h: number, n: number): [number, number][] {
  const out: [number, number][] = [[t0, y0]]
  for (let k = 0; k < n; k++) {
    const y = out[k][1]
    const t = t0 + (k + 1) * h
    let z = y
    for (let i = 0; i < 30; i++) {
      const F = z - y - h * f(t, z)
      const e = 1e-6 * Math.max(1, Math.abs(z))
      const dF = 1 - (h * (f(t, z + e) - f(t, z - e))) / (2 * e)
      const d = F / (dF || 1e-12)
      z -= d
      if (Math.abs(d) < 1e-12 * Math.max(1, Math.abs(z))) break
    }
    out.push([t, z])
  }
  return out
}

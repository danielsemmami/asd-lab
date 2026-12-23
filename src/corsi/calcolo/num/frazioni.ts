/** Riconosce le frazioni semplici, così a schermo si legge 7/2 e non 3.5. TeX. */
export function frazione(v: number, max = 60): string {
  if (Math.abs(v) < 1e-10) return '0'
  if (Math.abs(v - Math.round(v)) < 1e-9) return String(Math.round(v))
  for (let d = 2; d <= max; d++) {
    const n = Math.round(v * d)
    if (Math.abs(v * d - n) < 1e-8) return `${n < 0 ? '-' : ''}\\tfrac{${Math.abs(n)}}{${d}}`
  }
  return String(Number(v.toFixed(3)))
}
export const frMat = (A: number[][]) => `\\begin{pmatrix} ${A.map((r) => r.map((v) => frazione(v)).join(' & ')).join(' \\\\ ')} \\end{pmatrix}`
export const frVet = (x: number[]) => `(${x.map((v) => frazione(v)).join(',\\, ')})^T`

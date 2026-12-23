export type Vet = number[]
export type Mat = number[][]

export const copia = (A: Mat): Mat => A.map((r) => [...r])
export const zeri = (m: number, n: number): Mat => Array.from({ length: m }, () => new Array<number>(n).fill(0))
export const id = (n: number): Mat => zeri(n, n).map((r, i) => r.map((_, j) => (i === j ? 1 : 0)))
export const tr = (A: Mat): Mat => A[0].map((_, j) => A.map((r) => r[j]))
export const dot = (x: Vet, y: Vet) => x.reduce((s, v, i) => s + v * y[i], 0)
export const mat = (A: Mat, B: Mat): Mat => {
  const C = tr(B)
  return A.map((r) => C.map((c) => dot(r, c)))
}
export const mv = (A: Mat, x: Vet): Vet => A.map((r) => dot(r, x))
export const diff = (x: Vet, y: Vet): Vet => x.map((v, i) => v - y[i])
export const outer = (u: Vet, v: Vet): Mat => u.map((a) => v.map((b) => a * b))

/* ---------------------------------------------------------------- norme */
export const normaP = (x: Vet, p: number) => (p === Infinity ? Math.max(...x.map(Math.abs)) : x.reduce((s, v) => s + Math.abs(v) ** p, 0) ** (1 / p))
export const norma1 = (A: Mat) => Math.max(...tr(A).map((c) => normaP(c, 1)))
export const normaInf = (A: Mat) => Math.max(...A.map((r) => normaP(r, 1)))
export const normaFro = (A: Mat) => normaP(A.flat(), 2)
export const norma2 = (A: Mat) => valoriSingolari(A)[0]

/* ------------------------------------------------------ fattorizzazioni */
export interface PassoLU {
  k: number
  scambio: number | null // riga scambiata con la k
  pivot: number
  m: Vet // moltiplicatori delle righe sotto
  A: Mat // la matrice dopo il passo
}
/** PA = LU per colonne. Con pivoting sceglie l'elemento più grande in modulo. */
export function lu(A0: Mat, pivoting = true): { P: number[]; L: Mat; U: Mat; passi: PassoLU[]; ok: boolean; segno: number } {
  const n = A0.length
  const A = copia(A0)
  const L = zeri(n, n)
  const P = A.map((_, i) => i)
  const passi: PassoLU[] = []
  let segno = 1
  for (let k = 0; k < n - 1; k++) {
    let r = k
    if (pivoting) for (let i = k + 1; i < n; i++) if (Math.abs(A[i][k]) > Math.abs(A[r][k]) + 1e-14) r = i
    let scambio: number | null = null
    if (r !== k) {
      ;[A[r], A[k]] = [A[k], A[r]]
      ;[L[r], L[k]] = [L[k], L[r]]
      ;[P[r], P[k]] = [P[k], P[r]]
      scambio = r
      segno = -segno
    }
    if (Math.abs(A[k][k]) < 1e-14) return { P, L, U: A, passi, ok: false, segno }
    const m: Vet = []
    for (let i = k + 1; i < n; i++) {
      const q = A[i][k] / A[k][k]
      m.push(q)
      L[i][k] = q
      for (let j = k; j < n; j++) A[i][j] -= q * A[k][j]
      A[i][k] = 0
    }
    passi.push({ k, scambio, pivot: A[k][k], m, A: copia(A) })
  }
  for (let i = 0; i < n; i++) L[i][i] = 1
  return { P, L, U: A, passi, ok: Math.abs(A[n - 1][n - 1]) > 1e-14, segno }
}
export const det = (A: Mat): number => {
  const f = lu(A)
  return f.segno * f.U.reduce((p, r, i) => p * r[i], 1)
}
/** A = LLᵀ, oppure null se A non è definita positiva. */
export function cholesky(A: Mat): Mat | null {
  const n = A.length
  const L = zeri(n, n)
  for (let j = 0; j < n; j++) {
    const d = A[j][j] - dot(L[j].slice(0, j), L[j].slice(0, j))
    if (d <= 1e-12) return null
    L[j][j] = Math.sqrt(d)
    for (let i = j + 1; i < n; i++) L[i][j] = (A[i][j] - dot(L[i].slice(0, j), L[j].slice(0, j))) / L[j][j]
  }
  return L
}
export function avanti(L: Mat, b: Vet): Vet {
  const y: Vet = []
  for (let i = 0; i < b.length; i++) y.push((b[i] - dot(L[i].slice(0, i), y)) / L[i][i])
  return y
}
export function indietro(U: Mat, y: Vet): Vet {
  const n = y.length
  const x = new Array<number>(n).fill(0)
  for (let i = n - 1; i >= 0; i--) x[i] = (y[i] - dot(U[i].slice(i + 1), x.slice(i + 1))) / U[i][i]
  return x
}
export function risolvi(A: Mat, b: Vet): Vet | null {
  const f = lu(A)
  return f.ok ? indietro(f.U, avanti(f.L, f.P.map((i) => b[i]))) : null
}
export function inversa(A: Mat): Mat | null {
  const c = id(A.length).map((e) => risolvi(A, e))
  return c.some((x) => !x) ? null : tr(c as Mat)
}

/* --------------------------------------------- autovalori e SVD (Jacobi) */
/** Autovalori decrescenti e autovettori (per colonne) di una matrice simmetrica. */
export function autoSim(A0: Mat): { val: Vet; vec: Mat } {
  const n = A0.length
  const A = copia(A0)
  const V = id(n)
  for (let giro = 0; giro < 60; giro++) {
    let fuori = 0
    for (let p = 0; p < n; p++)
      for (let q = p + 1; q < n; q++) {
        fuori += A[p][q] ** 2
        if (Math.abs(A[p][q]) < 1e-15) continue
        const th = (A[q][q] - A[p][p]) / (2 * A[p][q])
        const t = (th >= 0 ? 1 : -1) / (Math.abs(th) + Math.sqrt(th * th + 1))
        const c = 1 / Math.sqrt(t * t + 1)
        const s = t * c
        for (let k = 0; k < n; k++) {
          const [a, b] = [A[k][p], A[k][q]]
          A[k][p] = c * a - s * b
          A[k][q] = s * a + c * b
        }
        for (let k = 0; k < n; k++) {
          const [a, b] = [A[p][k], A[q][k]]
          A[p][k] = c * a - s * b
          A[q][k] = s * a + c * b
        }
        for (let k = 0; k < n; k++) {
          const [a, b] = [V[k][p], V[k][q]]
          V[k][p] = c * a - s * b
          V[k][q] = s * a + c * b
        }
      }
    if (fuori < 1e-24) break
  }
  const ord = A.map((r, i) => [r[i], i] as const).sort((a, b) => b[0] - a[0])
  return { val: ord.map((o) => o[0]), vec: V.map((r) => ord.map((o) => r[o[1]])) }
}
/** SVD ridotta A = U diag(s) Vᵀ con rotazioni sulle colonne (Jacobi unilaterale). */
export function svd(A0: Mat): { U: Mat; s: Vet; V: Mat } {
  if (A0.length < A0[0].length) {
    const { U, s, V } = svd(tr(A0))
    return { U: V, s, V: U }
  }
  const C = tr(A0).map((c) => Float64Array.from(c)) // colonne
  const n = C.length
  const W = id(n).map((c) => Float64Array.from(c))
  const sc = (x: Float64Array, y: Float64Array) => {
    let r = 0
    for (let k = 0; k < x.length; k++) r += x[k] * y[k]
    return r
  }
  const tot = C.reduce((r, c) => r + sc(c, c), 0)
  // le immagini non hanno bisogno di sedici cifre, le matrici piccole sì
  const basta = n > 24 ? 1e-9 * tot : 0
  for (let giro = 0; giro < 60; giro++) {
    let max = 0
    for (let p = 0; p < n; p++)
      for (let q = p + 1; q < n; q++) {
        const [cp, cq] = [C[p], C[q]]
        const g = sc(cp, cq)
        if (Math.abs(g) <= basta || Math.abs(g) < 1e-300) continue
        const [a, b] = [sc(cp, cp), sc(cq, cq)]
        if (a < 1e-33 * tot || b < 1e-33 * tot || Math.abs(g) <= 1e-15 * Math.sqrt(a * b)) continue
        max = Math.max(max, Math.abs(g) / Math.sqrt(a * b))
        const z = (b - a) / (2 * g)
        const t = (z >= 0 ? 1 : -1) / (Math.abs(z) + Math.sqrt(1 + z * z))
        const c = 1 / Math.sqrt(1 + t * t)
        const s = c * t
        for (const [u, v] of [[cp, cq], [W[p], W[q]]])
          for (let k = 0; k < u.length; k++) {
            const x = u[k]
            u[k] = c * x - s * v[k]
            v[k] = s * x + c * v[k]
          }
      }
    if (max < 1e-14) break
  }
  const ord = C.map((c, i) => [Math.sqrt(sc(c, c)), i] as const).sort((a, b) => b[0] - a[0])
  const s = ord.map((o) => o[0])
  const U = tr(ord.map(([l, i]) => Array.from(C[i], (x) => (l > 1e-300 ? x / l : 0))))
  return { U, s, V: tr(ord.map(([, i]) => Array.from(W[i]))) }
}
export const valoriSingolari = (A: Mat): Vet => svd(A).s
export const rango = (A: Mat, tol = 1e-10) => valoriSingolari(A).filter((s, _, t) => s > tol * Math.max(1, t[0])).length
export const cond2 = (A: Mat) => {
  const s = valoriSingolari(A)
  return s[s.length - 1] < 1e-14 * s[0] ? Infinity : s[0] / s[s.length - 1]
}
/** Approssimazione di rango k: la somma delle prime k diadi. */
export function rangoK(f: { U: Mat; s: Vet; V: Mat }, k: number): Mat {
  return f.U.map((u) => f.V.map((v) => { let x = 0; for (let i = 0; i < k; i++) x += f.s[i] * u[i] * v[i]; return x }))
}

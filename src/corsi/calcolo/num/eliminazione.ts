import { frazione } from './frazioni'
import { copia, id, type Mat } from './matrici'

export interface StatoLU {
  U: Mat
  L: Mat
  P: number[]
  k: number
  i: number
  tex: string
  nota: string
  bloccata?: boolean
  fine?: boolean
}
/** Tutti i passaggi dell'eliminazione, una riga alla volta, con i conti scritti. */
export function eliminazione(A: Mat, pivoting: boolean): StatoLU[] {
  const n = A.length
  const U = copia(A)
  const L = id(n)
  const P = A.map((_, i) => i)
  const fr = frazione
  const out: StatoLU[] = [{ U: copia(U), L: copia(L), P: [...P], k: 0, i: 0, tex: '', nota: 'Si parte da $U = A$ e $L = I$. A ogni passo si annulla un numero sotto la diagonale.' }]
  const salva = (k: number, i: number, tex: string, nota: string, extra = {}) => out.push({ U: copia(U), L: copia(L), P: [...P], k, i, tex, nota, ...extra })
  for (let k = 0; k < n - 1; k++) {
    if (pivoting) {
      let r = k
      for (let i = k + 1; i < n; i++) if (Math.abs(U[i][k]) > Math.abs(U[r][k]) + 1e-12) r = i
      if (r !== k) {
        ;[U[k], U[r]] = [U[r], U[k]]
        ;[P[k], P[r]] = [P[r], P[k]]
        for (let j = 0; j < k; j++) [L[k][j], L[r][j]] = [L[r][j], L[k][j]]
        salva(k, k, `R_{${k + 1}} \\leftrightarrow R_{${r + 1}}`, `Nella colonna ${k + 1} il numero più grande in modulo è $${fr(U[k][k])}$, quindi sale al posto del pivot.`)
      }
    }
    if (Math.abs(U[k][k]) < 1e-12) {
      salva(k, k, `u_{${k + 1}${k + 1}} = 0`, `Il pivot del passo ${k + 1} è zero e non si può dividere. Senza scambi di righe la fattorizzazione si ferma qui.`, { bloccata: true })
      return out
    }
    for (let i = k + 1; i < n; i++) {
      const m = U[i][k] / U[k][k]
      const prima = U[i][k]
      L[i][k] = m
      for (let j = k; j < n; j++) U[i][j] -= m * U[k][j]
      U[i][k] = 0
      salva(k, i, `\\ell_{${i + 1}${k + 1}} = \\dfrac{${fr(prima)}}{${fr(U[k][k])}} = ${fr(m)}, \\qquad R_{${i + 1}} \\leftarrow R_{${i + 1}} ${m < 0 ? '+' : '-'} ${fr(Math.abs(m))}\\,R_{${k + 1}}`, Math.abs(m) < 1e-12 ? 'C’era già uno zero, quindi il moltiplicatore è 0 e la riga non cambia.' : `Il moltiplicatore va in $L$ nello stesso posto del numero che ha annullato.`)
    }
  }
  const s = out[out.length - 1]
  out[out.length - 1] = { ...s, fine: true }
  return out
}

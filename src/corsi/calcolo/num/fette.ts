/* Le regole di indici e slicing di Python, per provarle senza Python. */
export interface Fetta {
  indici: number[]
  singolo: boolean // un indice solo toglie l'asse
}
/** Legge "2", "-1", "1:4", "::-1"… su un asse lungo n. Null se non è valido o esce dai bordi. */
export function fetta(s: string, n: number): Fetta | null {
  const t = s.replace(/−/g, '-').replace(/\s+/g, '')
  if (/^[+-]?\d+$/.test(t)) {
    const i = Number(t)
    const k = i < 0 ? i + n : i
    return k >= 0 && k < n ? { indici: [k], singolo: true } : null
  }
  const m = t.match(/^([+-]?\d+)?:([+-]?\d+)?(?::([+-]?\d+)?)?$/)
  if (!m) return null
  const passo = m[3] === undefined ? 1 : Number(m[3])
  if (passo === 0) return null
  const [basso, alto] = passo > 0 ? [0, n] : [-1, n - 1]
  const regola = (v: string | undefined, def: number) => {
    if (v === undefined) return def
    let k = Number(v)
    if (k < 0) k += n
    return Math.max(basso, Math.min(alto, k))
  }
  const da = regola(m[1], passo > 0 ? 0 : n - 1)
  const a = regola(m[2], passo > 0 ? n : -1)
  const indici: number[] = []
  for (let k = da; passo > 0 ? k < a : k > a; k += passo) indici.push(k)
  return { indici, singolo: false }
}
/** Come NumPy stampa un vettore o una matrice di interi. */
export function stampa(v: number | number[] | number[][]): string {
  if (typeof v === 'number') return String(v)
  const w = Math.max(1, ...(v.flat() as number[]).map((x) => String(x).length))
  const riga = (r: number[]) => `[${r.map((x) => String(x).padStart(w)).join(' ')}]`
  if (!v.length) return '[]'
  return Array.isArray(v[0]) ? `[${(v as number[][]).map(riga).join('\n ')}]` : riga(v as number[])
}
/** A[righe, colonne] con il risultato e la sua shape. */
export function ritaglia(A: number[][], r: string, c: string): { righe: number[]; colonne: number[]; val: number | number[] | number[][]; shape: string } | null {
  const [R, C] = [fetta(r, A.length), fetta(c, A[0].length)]
  if (!R || !C) return null
  const [i, j] = [R.indici, C.indici]
  if (R.singolo && C.singolo) return { righe: i, colonne: j, val: A[i[0]][j[0]], shape: 'un numero' }
  if (R.singolo) return { righe: i, colonne: j, val: j.map((k) => A[i[0]][k]), shape: `(${j.length},)` }
  if (C.singolo) return { righe: i, colonne: j, val: i.map((k) => A[k][j[0]]), shape: `(${i.length},)` }
  return { righe: i, colonne: j, val: i.map((a) => j.map((b) => A[a][b])), shape: `(${i.length}, ${j.length})` }
}
export function arange(a: number, b: number, h: number): number[] {
  if (!h) return []
  const n = Math.max(0, Math.ceil((b - a) / h - 1e-9))
  return Array.from({ length: n }, (_, k) => +(a + k * h).toFixed(10))
}
export const linspace = (a: number, b: number, n: number): number[] => (n === 1 ? [a] : Array.from({ length: n }, (_, k) => +(a + (k * (b - a)) / (n - 1)).toFixed(10)))

import type { Rng } from '../../../lib/types'

/*
  Le regole dei giocattoli, separate dai disegni. Ogni partita sa qual è il
  risultato migliore possibile, così alla fine il confronto è sempre onesto.
*/

/* ------------------------------------------------------------ colonne in ordine */
/** Scambi minimi per ordinare una permutazione di 1..n: elementi meno cicli. */
export function scambiMinimi(a: number[]): number {
  const visto = a.map(() => false)
  let cicli = 0
  for (let i = 0; i < a.length; i++) {
    if (visto[i]) continue
    cicli++
    for (let j = i; !visto[j]; j = a[j] - 1) visto[j] = true
  }
  return a.length - cicli
}
export const inOrdine = (a: number[]) => a.every((x, i) => x === i + 1)
export function nuovaFila(rng: Rng, n = 7): number[] {
  for (;;) {
    const a = rng.shuffle(Array.from({ length: n }, (_, i) => i + 1))
    const m = scambiMinimi(a)
    if (m >= n - 3 && m < n) return a
  }
}
/** La mossa di SelectionSort: il primo posto sbagliato e chi ci deve stare. */
export function mossaFila(a: number[]): [number, number] | null {
  const i = a.findIndex((x, k) => x !== k + 1)
  return i < 0 ? null : [i, a.indexOf(i + 1)]
}

/* --------------------------------------------------------------- le porte */
export interface Porte {
  numeri: number[]
  cercato: number
}
export function nuovePorte(rng: Rng, n = 15): Porte {
  const numeri: number[] = []
  let x = rng.int(1, 5)
  for (let i = 0; i < n; i++) {
    numeri.push(x)
    x += rng.int(2, 9)
  }
  return { numeri, cercato: rng.pick(numeri) }
}
/** Porte ancora possibili, sapendo cosa c'è dietro quelle aperte. */
export function rimaste(p: Porte, aperte: number[]): [number, number] {
  let a = 0
  let b = p.numeri.length - 1
  for (const i of aperte) {
    if (p.numeri[i] < p.cercato) a = Math.max(a, i + 1)
    else if (p.numeri[i] > p.cercato) b = Math.min(b, i - 1)
    else return [i, i]
  }
  return [a, b]
}
export const tentativi = (n: number) => Math.floor(Math.log2(n)) + 1

/* ------------------------------------------------------------ strade e ponti */
export type Arco = [number, number, number]
export interface Mappa {
  nodi: [number, number][]
  archi: Arco[]
}
const NODI: [number, number][] = [
  [62, 236],
  [168, 92],
  [196, 268],
  [300, 170],
  [338, 292],
  [424, 76],
  [462, 224],
  [556, 126],
]
const COPPIE: [number, number][] = [[0, 1], [0, 2], [1, 3], [2, 3], [1, 5], [2, 4], [3, 5], [3, 6], [4, 6], [5, 6], [5, 7], [6, 7]]

export const pesoTra = (m: Mappa, u: number, v: number) => m.archi.find(([a, b]) => (a === u && b === v) || (a === v && b === u))?.[2]
export function vicini(m: Mappa, u: number): [number, number][] {
  return m.archi.filter(([a, b]) => a === u || b === u).map(([a, b, w]) => [a === u ? b : a, w])
}
export function distanze(m: Mappa, da: number) {
  const d = m.nodi.map(() => Infinity)
  const padre = m.nodi.map(() => -1)
  const chiusi = new Set<number>()
  d[da] = 0
  while (chiusi.size < m.nodi.length) {
    let u = -1
    m.nodi.forEach((_, i) => {
      if (!chiusi.has(i) && (u < 0 || d[i] < d[u])) u = i
    })
    chiusi.add(u)
    for (const [v, w] of vicini(m, u))
      if (d[u] + w < d[v]) {
        d[v] = d[u] + w
        padre[v] = u
      }
  }
  return { d, padre }
}
/** Chi sceglie sempre la strada più corta davanti a sé, senza guardare oltre. */
export function goloso(m: Mappa, da: number, a: number): number {
  const visti = new Set([da])
  let u = da
  let tot = 0
  while (u !== a) {
    const scelte = vicini(m, u).filter(([v]) => !visti.has(v)).sort((x, y) => x[1] - y[1])
    if (!scelte.length) return Infinity
    tot += scelte[0][1]
    u = scelte[0][0]
    visti.add(u)
  }
  return tot
}
export function nuovaStrada(rng: Rng): Mappa {
  const m: Mappa = { nodi: NODI, archi: [] }
  for (let k = 0; k < 4000; k++) {
    m.archi = COPPIE.map(([a, b]) => [a, b, rng.int(1, 9)] as Arco)
    const { d, padre } = distanze(m, 0)
    let passi = 0
    for (let v = 7; v !== 0; v = padre[v]) passi++
    if (passi >= 4 && goloso(m, 0, 7) > d[7]) return { nodi: NODI, archi: m.archi }
  }
  return m
}

export function componenti(m: Mappa, scelti: Iterable<number>): number[] {
  const p = m.nodi.map((_, i) => i)
  const trova = (x: number): number => (p[x] === x ? x : (p[x] = trova(p[x])))
  for (const i of scelti) p[trova(m.archi[i][0])] = trova(m.archi[i][1])
  return m.nodi.map((_, i) => trova(i))
}
/** Indici degli archi dell'albero di copertura minimo, con Kruskal. */
export function alberoMinimo(m: Mappa): number[] {
  const out: number[] = []
  const ord = m.archi.map((_, i) => i).sort((a, b) => m.archi[a][2] - m.archi[b][2])
  for (const i of ord) {
    const c = componenti(m, out)
    if (c[m.archi[i][0]] !== c[m.archi[i][1]]) out.push(i)
  }
  return out
}
export const costo = (m: Mappa, scelti: Iterable<number>) => [...scelti].reduce((s, i) => s + m.archi[i][2], 0)
/** Pesi tutti diversi: l'albero minimo è uno solo. */
export function nuoviPonti(rng: Rng): Mappa {
  const pesi = rng.shuffle(Array.from({ length: COPPIE.length + 2 }, (_, i) => i + 1))
  return { nodi: NODI, archi: COPPIE.map(([a, b], i) => [a, b, pesi[i]] as Arco) }
}

/* ------------------------------------------------------------------ dischi */
export const pioliIniziali = (n: number): number[][] => [Array.from({ length: n }, (_, i) => n - i), [], []]
export function sposta(p: number[][], da: number, a: number): number[][] | null {
  const x = p[da].at(-1)
  const y = p[a].at(-1)
  if (x === undefined || da === a || (y !== undefined && y < x)) return null
  const q = p.map((c) => [...c])
  q[da].pop()
  q[a].push(x)
  return q
}
/** Prossima mossa del percorso più breve verso il terzo piolo, da qualunque posizione. */
export function mossaDischi(p: number[][]): [number, number] | null {
  const dove = (d: number) => p.findIndex((c) => c.includes(d))
  const n = p.flat().length
  let meta = 2
  let mossa: [number, number] | null = null
  for (let d = n; d >= 1; d--) {
    const qui = dove(d)
    if (qui !== meta) {
      mossa = [qui, meta]
      meta = 3 - qui - meta // i più piccoli devono togliersi di mezzo
    }
  }
  return mossa
}

/* ------------------------------------------------------------------- zaino */
export interface Oggetto {
  id: string
  peso: number
  valore: number
}
export interface Zaino {
  oggetti: Oggetto[]
  max: number
}
export const COSE = ['tenda', 'torcia', 'mele', 'macchina', 'libro', 'chitarra', 'ombrello', 'borraccia']
export function miglioreZaino(z: Zaino): { valore: number; scelti: string[] } {
  let best = { valore: 0, scelti: [] as string[] }
  for (let m = 0; m < 1 << z.oggetti.length; m++) {
    const s = z.oggetti.filter((_, i) => m & (1 << i))
    if (s.reduce((t, o) => t + o.peso, 0) > z.max) continue
    const v = s.reduce((t, o) => t + o.valore, 0)
    if (v > best.valore) best = { valore: v, scelti: s.map((o) => o.id) }
  }
  return best
}
/** Chi riempie partendo dagli oggetti che valgono di più. */
function zainoGoloso(z: Zaino) {
  let p = 0
  let v = 0
  for (const o of [...z.oggetti].sort((a, b) => b.valore - a.valore))
    if (p + o.peso <= z.max) {
      p += o.peso
      v += o.valore
    }
  return v
}
export function nuovoZaino(rng: Rng): Zaino {
  let z: Zaino = { oggetti: [], max: 10 }
  for (let k = 0; k < 2000; k++) {
    z = { max: rng.int(9, 12), oggetti: rng.sample(COSE, 6).map((id) => ({ id, peso: rng.int(2, 7), valore: rng.int(3, 12) })) }
    if (zainoGoloso(z) < miglioreZaino(z).valore) return z
  }
  return z
}

/* ------------------------------------------------------------------- resto */
export interface Resto {
  monete: number[]
  somma: number
}
export function minimoMonete(monete: number[], somma: number): number[] {
  const m = [0]
  const con = [0]
  for (let s = 1; s <= somma; s++) {
    m[s] = Infinity
    con[s] = 0
    for (const c of monete)
      if (c <= s && m[s - c] + 1 < m[s]) {
        m[s] = m[s - c] + 1
        con[s] = c
      }
  }
  const out: number[] = []
  for (let s = somma; s > 0 && con[s]; s -= con[s]) out.push(con[s])
  return out.sort((a, b) => b - a)
}
export function monetaGrande(monete: number[], somma: number): number[] {
  const out: number[] = []
  for (const c of [...monete].sort((a, b) => b - a))
    while (somma >= c) {
      out.push(c)
      somma -= c
    }
  return out
}
export const EURO = [1, 2, 5, 10, 20, 50]
const STRANE = [[1, 3, 4], [1, 5, 8, 10], [1, 4, 6, 9]]
/** Una volta con le monete vere, una volta con monete su cui la scelta golosa sbaglia. */
export function nuovoResto(rng: Rng, strane: boolean): Resto {
  if (!strane) return { monete: EURO, somma: rng.int(23, 88) }
  const monete = rng.pick(STRANE)
  const casi = Array.from({ length: 22 }, (_, i) => i + 5).filter((s) => minimoMonete(monete, s).length < monetaGrande(monete, s).length)
  return { monete, somma: rng.pick(casi) }
}

/* --------------------------------------------------------- il tratto migliore */
export function migliorTratto(v: number[]): { somma: number; da: number; a: number } {
  let best = { somma: -Infinity, da: 0, a: 0 }
  let s = 0
  let da = 0
  v.forEach((x, i) => {
    if (s <= 0) {
      s = 0
      da = i
    }
    s += x
    if (s > best.somma) best = { somma: s, da, a: i }
  })
  return best
}
export function nuovoTratto(rng: Rng, n = 11): number[] {
  for (;;) {
    const v = Array.from({ length: n }, () => (rng.next() < 0.55 ? rng.int(1, 9) : -rng.int(1, 9)))
    const b = migliorTratto(v)
    const dentro = v.slice(b.da, b.a + 1)
    // interessante solo se dentro il tratto migliore c'è anche un numero negativo
    if (dentro.length >= 3 && dentro.length <= n - 3 && dentro.some((x) => x < 0)) return v
  }
}

/* ------------------------------------------------------------------ albero */
export interface Ramo {
  v: number
  s?: Ramo
  d?: Ramo
}
export function nuoviNumeri(rng: Rng, n = 7): number[] {
  const media = rng.int(38, 60)
  const altri = rng.sample(Array.from({ length: 90 }, (_, i) => i + 5).filter((x) => x !== media), n - 1)
  return altri.some((x) => x < media) && altri.some((x) => x > media) ? [media, ...altri] : nuoviNumeri(rng, n)
}
/** Inserisce senza toccare l'albero di partenza. */
export function innesta(t: Ramo | undefined, v: number): Ramo {
  if (!t) return { v }
  return v < t.v ? { ...t, s: innesta(t.s, v) } : { ...t, d: innesta(t.d, v) }
}
export const altezza = (t?: Ramo): number => (t ? 1 + Math.max(altezza(t.s), altezza(t.d)) : -1)

/* ----------------------------------------------------------------- Huffman */
export function costoHuffman(pesi: number[]): number {
  const q = [...pesi]
  let tot = 0
  while (q.length > 1) {
    q.sort((a, b) => a - b)
    const s = q.shift()! + q.shift()!
    tot += s
    q.push(s)
  }
  return tot
}
export const nuovePalline = (rng: Rng, n = 6): number[] => rng.sample(Array.from({ length: 28 }, (_, i) => i + 2), n)

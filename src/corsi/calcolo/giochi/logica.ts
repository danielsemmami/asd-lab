import type { Rng } from '../../../lib/types'
import { convolvi, gaussiano } from '../num/immagini'
import { fetta } from '../num/fette'
import { rangoK, svd, tr, type Mat } from '../num/matrici'
import { PAESAGGI, type Paesaggio } from '../num/ottimo'
import { quadro, QUADRI } from '../num/quadri'

/* Le regole dei minigiochi, senza schermo. Così si possono provare migliaia di partite nei test. */
export type P2 = [number, number]

/* ---------------------------------------------------------------- golf */
export interface Buca {
  id: string
  da: P2
  par: number
  raggio: number
  /** Le α di una strada breve, usate anche nei test. */
  via: number[]
  prima: string
  dopo: string
}
export const BUCHE: Buca[] = [
  { id: 'conca', da: [-2.4, 1.4], par: 2, raggio: 0.13, via: [0.5], prima: 'Le curve di livello sono cerchi, quindi la pendenza punta dritta al centro.', dopo: 'Qui il gradiente è $2x$. Con $\\alpha = \\frac12$ si ha $x - \\frac12 \\cdot 2x = 0$ e basta un colpo.' },
  { id: 'valle', da: [-2.6, 1], par: 3, raggio: 0.13, via: [0.1, 1], prima: 'La valle è stretta e la pendenza guarda quasi sempre la parete, non la buca.', dopo: 'Gli autovalori sono 1 e 10. Con $\\alpha = \\frac1{10}$ si azzera la $y$, poi con $\\alpha = 1$ si azzera la $x$. Due colpi, ognuno l’inverso di un autovalore.' },
  { id: 'inclinata', da: [-2.3, 1.5], par: 3, raggio: 0.13, via: [1 / 3, 1], prima: 'Stessa idea di prima, ma la valle è girata.', dopo: 'Gli autovalori sono 1 e 3. Con $\\alpha = \\frac13$ si arriva sull’asse della valle, con $\\alpha = 1$ in buca.' },
  { id: 'due', da: [0.6, 1.6], par: 4, raggio: 0.13, via: [0.5, 1.6, 0.4], prima: 'Le conche sono due e la bandierina è nella più profonda. Se la pallina si ferma nell’altra, da lì non esce da sola.', dopo: 'La conca di destra è un minimo locale. Con passi piccoli il gradiente ci cade dentro, per questo il punto di partenza conta.' },
  { id: 'banana', da: [-1.3, 2.2], par: 5, raggio: 0.1, via: [], prima: 'È la funzione di Rosenbrock, una valle curva con il fondo quasi piatto. Ci vogliono colpi precisi.', dopo: 'Scegliendo ogni volta il passo che scende di più, qui servono più di ottanta colpi. Guardare un colpo più avanti conviene.' },
]
export const paesaggio = (id: string): Paesaggio => PAESAGGI.find((p) => p.id === id)!
/** Il punto più basso della mappa. */
export const fondo = (p: Paesaggio): P2 => p.minimi.slice().sort((a, b) => p.f(...a) - p.f(...b))[0]
export interface Mira {
  /** direzione del colpo, lunga 1 */
  d: P2
  /** quanto si può andare lontano prima del bordo */
  max: number
  /** lunghezza del gradiente */
  g: number
}
export function mira(p: Paesaggio, [x, y]: P2): Mira | null {
  const [a, b] = p.g(x, y)
  const g = Math.hypot(a, b)
  if (g < 0.02) return null
  const d: P2 = [-a / g, -b / g]
  let max = Infinity
  for (const [v, w, [lo, hi]] of [[x, d[0], p.x], [y, d[1], p.y]] as [number, number, P2][]) {
    if (w > 1e-12) max = Math.min(max, (hi - v) / w)
    if (w < -1e-12) max = Math.min(max, (lo - v) / w)
  }
  return max > 1e-6 ? { d, max, g } : null
}
export const colpo = ([x, y]: P2, m: Mira, lungo: number): P2 => [x + lungo * m.d[0], y + lungo * m.d[1]]
export const dentro = (b: Buca, q: P2) => {
  const f = fondo(paesaggio(b.id))
  return Math.hypot(q[0] - f[0], q[1] - f[1]) <= b.raggio
}
export const MAX_COLPI = 12
export const puntiBuca = (colpi: number, par: number, aiuto: boolean) => Math.max(10, 100 + (par - colpi) * 25 - (aiuto ? 20 : 0))

/* -------------------------------------------------------------- domino */
export interface Tessera {
  nome: string
  a: number // righe
  b: number // colonne
}
export interface Mano {
  r: number
  c: number
  tessere: Tessera[]
  /** quante tessere ha la catena più lunga possibile */
  migliore: number
}
/** La catena più lunga da r a c, usando ogni tessera al massimo una volta e girandole quando serve. */
export function catenaLunga(t: Tessera[], r: number, c: number): number[] {
  let best: number[] = []
  const usate = new Set<number>()
  const via: number[] = []
  const giro = (qui: number) => {
    if (qui === c && via.length > best.length) best = [...via]
    if (best.length === t.length) return
    for (let i = 0; i < t.length; i++) {
      if (usate.has(i) || (t[i].a !== qui && t[i].b !== qui)) continue
      usate.add(i)
      via.push(i)
      giro(t[i].a === qui ? t[i].b : t[i].a)
      via.pop()
      usate.delete(i)
    }
  }
  giro(r)
  return best
}
export const LUNGHEZZE = [2, 3, 4, 5, 6]
export function manoDomino(g: Rng, livello: number): Mano {
  const L = LUNGHEZZE[Math.min(livello, LUNGHEZZE.length - 1)]
  const basso = livello >= 3 ? 1 : 2
  const altro = (n: number) => {
    let k = n
    while (k === n) k = g.int(basso, 6)
    return k
  }
  const d = [g.int(2, 6)]
  while (d.length <= L) d.push(altro(d[d.length - 1]))
  const coppie: [number, number][] = d.slice(1).map((v, i) => [d[i], v])
  for (let k = 0; k < (livello < 2 ? 2 : 3) && coppie.length < 8; k++) {
    const a = g.int(basso, 6)
    coppie.push([a, altro(a)])
  }
  const tessere = g.shuffle(coppie).map(([a, b], i) => ({ nome: 'ABCDEFGH'[i], ...(g.next() < 0.5 ? { a, b } : { a: b, b: a }) }))
  return { r: d[0], c: d[L], tessere, migliore: catenaLunga(tessere, d[0], d[L]).length }
}
export const puntiCatena = (lunga: number, migliore: number) => Math.round((100 * lunga) / migliore) + (lunga === migliore ? 25 : 0)

/* ---------------------------------------------------------------- zero */
export interface Nascosta {
  f: (x: number) => number
  a: number
  b: number
  z: number
  tol: number
  nome: string
  dopo: string
  bisezione: number
}
const CURVE: { nome: string; dopo: string; s: (u: number, g: Rng) => number }[] = [
  { nome: 'Quasi una retta', dopo: 'La curva era quasi dritta. In questi casi basta tirare una riga fra le due colonnine e guardare dove taglia l’asse, come fa il metodo delle secanti.', s: (u) => u * (1 + 0.35 * u) },
  { nome: 'Una cubica', dopo: 'Lontano dallo zero la curva sale in fretta, vicino è più calma. Le colonnine alte ingannano un po’.', s: (u) => 0.5 * u + 2.2 * u ** 3 },
  { nome: 'Un’esponenziale', dopo: 'Da una parte i valori sono enormi e dall’altra piccoli. Lo zero sta dalla parte dei piccoli.', s: (u) => (Math.exp(3.2 * u) - 1) / 3.2 },
  { nome: 'Piatta vicino allo zero', dopo: 'Qui la derivata si annulla nello zero. I valori diventano minuscoli quando si è ancora lontani, e fidarsi delle altezze fa perdere tempo.', s: (u) => 6 * u ** 3 },
  { nome: 'Un gradino', dopo: 'I valori erano quasi uguali dappertutto e dicevano soltanto il segno. In un caso così la bisezione è difficile da battere.', s: (u) => Math.tanh(26 * u) },
]
/** Quante prove fa la bisezione prima di arrivare a meno di tol dallo zero. */
export function proveBisezione(f: (x: number) => number, a: number, b: number, z: number, tol: number): number {
  for (let k = 1; k < 60; k++) {
    const c = (a + b) / 2
    if (Math.abs(c - z) <= tol) return k
    if (Math.sign(f(c)) === Math.sign(f(a))) a = c
    else b = c
  }
  return 60
}
export function curvaNascosta(g: Rng, livello: number): Nascosta {
  const c = CURVE[Math.min(livello, CURVE.length - 1)]
  const [a, b] = g.pick([[0, 4], [-2, 6], [1, 9], [-3, 3], [0, 10]] as P2[])
  const w = b - a
  const tol = w / 200
  const s = g.next() < 0.5 ? 1 : -1
  for (;;) {
    const z = a + w * (0.16 + 0.68 * g.next())
    const f = (x: number) => s * c.s((x - z) / w, g)
    const n = proveBisezione(f, a, b, z, tol)
    // una bisezione fortunata non sarebbe un avversario
    if (n >= 6) return { f, a, b, z, tol, nome: c.nome, dopo: c.dopo, bisezione: n }
  }
}
export const MAX_PROVE = 14
export const puntiZero = (prove: number, bis: number) => (prove < bis ? 60 + 20 * (bis - prove) : prove === bis ? 40 : 10)

/* -------------------------------------------------------------- occhio */
export interface Nuvola {
  x: number[]
  y: number[]
  m: number
  q: number
  sse: number
  dopo: string
}
export const sse = (x: number[], y: number[], m: number, q: number) => x.reduce((s, v, i) => s + (y[i] - m * v - q) ** 2, 0)
export function rettaMinimi(x: number[], y: number[]): [number, number] {
  const n = x.length
  const [mx, my] = [x.reduce((a, b) => a + b, 0) / n, y.reduce((a, b) => a + b, 0) / n]
  const m = x.reduce((s, v, i) => s + (v - mx) * (y[i] - my), 0) / x.reduce((s, v) => s + (v - mx) ** 2, 0)
  return [m, my - m * mx]
}
export const NUVOLE = [
  { n: 10, rumore: 0.75, dopo: 'I punti sono quasi in fila, quindi un piccolo errore sulla pendenza si paga subito.' },
  { n: 16, rumore: 1.5, dopo: 'Con tanto rumore molte rette vanno quasi altrettanto bene.' },
  { n: 9, rumore: 0.6, fuori: true, dopo: 'Un punto lontano pesa molto, perché la sua distanza va al quadrato. La retta gli va incontro anche se tutti gli altri dicono altro.' },
  { n: 5, rumore: 1.1, dopo: 'Con pochi punti ognuno conta tanto.' },
  { n: 24, rumore: 1.9, dopo: 'La retta migliore passa sempre dal punto che ha per coordinate la media delle $x$ e la media delle $y$.' },
]
export function nuvola(g: Rng, livello: number): Nuvola {
  const L = NUVOLE[Math.min(livello, NUVOLE.length - 1)]
  for (;;) {
    const m = (g.next() < 0.5 ? -1 : 1) * (0.3 + 0.6 * g.next())
    const c = 5 + 1.2 * (2 * g.next() - 1)
    const x = Array.from({ length: L.n }, (_, i) => +(0.7 + (8.6 * (i + 0.15 + 0.7 * g.next())) / L.n).toFixed(2))
    const normale = () => (g.next() + g.next() + g.next() + g.next() - 2) * 1.7
    const y = x.map((v) => +(c + m * (v - 5) + L.rumore * normale()).toFixed(2))
    if ('fuori' in L) {
      const k = g.next() < 0.5 ? 0 : L.n - 1
      y[k] = +(y[k] + (y[k] > 5 ? -1 : 1) * (3.6 + g.next())).toFixed(2)
    }
    if (y.some((v) => v < 0.4 || v > 9.6)) continue
    const [mm, q] = rettaMinimi(x, y)
    const e = sse(x, y, mm, q)
    if (e < 0.35) continue
    return { x, y, m: mm, q, sse: e, dopo: L.dopo }
  }
}
/** Quanto vale la retta scelta, da 0 a 100: 100 è la retta dei minimi quadrati. */
export const giustezza = (n: Nuvola, m: number, q: number) => Math.min(100, (100 * n.sse) / Math.max(n.sse, sse(n.x, n.y, m, q)))

/* --------------------------------------------------------------- fette */
/** Le caselle prese da un'espressione su A, come "i,j". Null se non è valida o esce dai bordi. */
export function prende(A: Mat, testo: string): Set<string> | null {
  const dentroQuadre = testo.match(/^A\[(.*)\]$/)?.[1]
  if (dentroQuadre === undefined) return null
  const [R, C] = [A.length, A[0].length]
  const tutte = (ok: (v: number, i: number, j: number) => boolean) => new Set(A.flatMap((r, i) => r.flatMap((v, j) => (ok(v, i, j) ? [`${i},${j}`] : []))))
  const cond = dentroQuadre.match(/^A (>|<|>=|<=) (-?\d+)$/)
  if (cond) {
    const t = Number(cond[2])
    return tutte((v) => ({ '>': v > t, '<': v < t, '>=': v >= t, '<=': v <= t })[cond[1]]!)
  }
  const resto = dentroQuadre.match(/^A % 2 == ([01])$/)
  if (resto) return tutte((v) => Math.abs(v) % 2 === Number(resto[1]))
  // si divide alla virgola fuori dalle parentesi
  const parti: string[] = ['']
  let dentroLista = 0
  for (const ch of dentroQuadre) {
    if (ch === '[') dentroLista++
    if (ch === ']') dentroLista--
    if (ch === ',' && !dentroLista) parti.push('')
    else parti[parti.length - 1] += ch
  }
  if (parti.length > 2) return null
  const asse = (s: string, n: number): number[] | null => {
    const t = s.trim()
    if (t.startsWith('[')) {
      const v = t.slice(1, -1).split(',').map((k) => fetta(k.trim(), n))
      return v.every((k) => k?.singolo) ? v.map((k) => k!.indici[0]) : null
    }
    return fetta(t, n)?.indici ?? null
  }
  const righe = asse(parti[0], R)
  const colonne = parti.length === 2 ? asse(parti[1], C) : Array.from({ length: C }, (_, j) => j)
  if (!righe || !colonne) return null
  if (parti.length === 2 && parti.every((q) => q.trim().startsWith('['))) return null
  return new Set(righe.flatMap((i) => colonne.map((j) => `${i},${j}`)))
}
export interface DomandaFetta {
  A: Mat
  giusta: string
  opzioni: string[]
  caselle: Set<string>
}
const uguali = (a: Set<string>, b: Set<string>) => a.size === b.size && [...a].every((k) => b.has(k))
export function domandaFetta(g: Rng, livello: number): DomandaFetta {
  for (;;) {
    const [R, C] = livello < 3 ? [4, 5] : livello < 8 ? [5, 6] : [6, 7]
    const A = Array.from({ length: R }, () => Array.from({ length: C }, () => g.int(0, 9)))
    const da = (n: number) => g.int(0, n - 2)
    const taglio = (n: number) => {
      const a = da(n)
      const b = g.int(a + 1, n)
      return g.pick([`${a || ''}:${b === n ? '' : b}`, `${a || ''}:${b === n ? '' : b}`, `${a ? a - n : ''}:${b === n ? '' : b - n}`])
    }
    const passo = (n: number) => g.pick([`${g.pick(['', '1'])}::2`, `::${g.pick([2, 3])}`, `${g.int(0, 1) || ''}:${n - 1}:2`])
    const riga = () => String(g.next() < 0.4 ? -g.int(1, 2) : g.int(0, R - 1))
    const colonna = () => String(g.next() < 0.4 ? -g.int(1, 2) : g.int(0, C - 1))
    const semplici = [() => `A[${riga()}]`, () => `A[:, ${colonna()}]`, () => `A[${taglio(R)}]`, () => `A[${taglio(R)}, ${taglio(C)}]`, () => `A[:, ${taglio(C)}]`]
    const medie = [() => `A[${taglio(R)}, ${taglio(C)}]`, () => `A[${passo(R)}]`, () => `A[:, ${passo(C)}]`, () => `A[${riga()}, ${taglio(C)}]`, () => `A[A > ${g.int(3, 7)}]`, () => `A[[${g.sample([0, 1, 2, 3], 2).sort().join(', ')}]]`]
    const difficili = [() => `A[${passo(R)}, ${taglio(C)}]`, () => `A[${taglio(R)}, ${passo(C)}]`, () => `A[${passo(R)}, ${passo(C)}]`, () => `A[A % 2 == ${g.int(0, 1)}]`, () => `A[:, [${g.sample([0, 1, 2, 3, 4], 2).sort().join(', ')}]]`, () => `A[A <= ${g.int(2, 6)}]`]
    const giusta = g.pick(livello < 3 ? semplici : livello < 7 ? medie : difficili)()
    const caselle = prende(A, giusta)
    if (!caselle || caselle.size === 0 || caselle.size > R * C - 2) continue
    // le altre risposte sono sbagli tipici, cioè piccole modifiche di quella giusta
    const cambi: ((s: string) => string)[] = [
      (s) => s.replace(/^A\[(.*), (.*)\]$/, 'A[$2, $1]'),
      (s) => s.replace(/^A\[([^,[\]]*)\]$/, 'A[:, $1]'),
      (s) => s.replace(/^A\[:, (.*)\]$/, 'A[$1]'),
      (s) => s.replace(/^A\[\[(.*)\]\]$/, 'A[$1]'),
      (s) => s.replace(/^A\[\[(.*)\]\]$/, 'A[:, [$1]]'),
      (s) => s.replace(/%/, () => '%').replace(/== ([01])/, (_, k) => `== ${1 - Number(k)}`),
      (s) => s.replace(/>/, '<'),
      (s) => s.replace(/<=/, '<'),
      (s) => s.replace(/<=/, '>'),
    ]
    const numeri = [...giusta.matchAll(/-?\d+/g)]
    for (const m of numeri) for (const k of [-1, 1]) cambi.push((s) => s.slice(0, m.index) + String(Number(m[0]) + k) + s.slice(m.index! + m[0].length))
    const altre: { t: string; c: Set<string> }[] = []
    for (const f of g.shuffle(cambi)) {
      const t = f(giusta)
      if (t === giusta || altre.some((a) => a.t === t)) continue
      const c = prende(A, t)
      if (!c || c.size === 0 || uguali(c, caselle) || altre.some((a) => uguali(a.c, c))) continue
      altre.push({ t, c })
      if (altre.length === 3) break
    }
    if (altre.length < 3) continue
    return { A, giusta, caselle, opzioni: g.shuffle([giusta, ...altre.map((a) => a.t)]) }
  }
}

/* ------------------------------------------------------------ immagini */
export interface Trucco {
  id: string
  nome: string
  /** nucleo da mostrare nella risposta */
  K?: Mat
  /** oppure una riga di codice */
  codice?: string
  /** oppure quanti valori singolari restano */
  k?: number
  fai: (X: Mat) => Mat
  /** il risultato ha anche valori negativi: lo zero si vede grigio */
  segno?: boolean
  dopo: string
}
const con = (K: Mat) => (X: Mat) => convolvi(X, K, 'replica')
const nove = (v: number): Mat => Array.from({ length: 3 }, () => [v, v, v])
export const NUCLEI: Trucco[] = [
  { id: 'media', nome: 'Media', K: nove(1), fai: (X) => con(nove(1 / 9))(con(nove(1 / 9))(X)), dopo: 'I pesi sono tutti uguali e sommano a uno. Ogni punto diventa la media dei vicini e i bordi si sciolgono.' },
  { id: 'sobelx', nome: 'Bordi verticali', K: [[-1, 0, 1], [-2, 0, 2], [-1, 0, 1]], segno: true, fai: con([[-1, 0, 1], [-2, 0, 2], [-1, 0, 1]]), dopo: 'Fa la differenza fra un lato e l’altro. Dove l’immagine non cambia esce zero, cioè grigio, e restano i bordi verticali.' },
  { id: 'sobely', nome: 'Bordi orizzontali', K: [[-1, -2, -1], [0, 0, 0], [1, 2, 1]], segno: true, fai: con([[-1, -2, -1], [0, 0, 0], [1, 2, 1]]), dopo: 'Fa la differenza fra sotto e sopra. Restano i bordi orizzontali.' },
  { id: 'laplaciano', nome: 'Laplaciano', K: [[0, 1, 0], [1, -4, 1], [0, 1, 0]], segno: true, fai: con([[0, 1, 0], [1, -4, 1], [0, 1, 0]]), dopo: 'I pesi sommano a zero e non c’è una direzione preferita. Si accendono i bordi da tutte le parti, con una riga chiara e una scura.' },
  { id: 'nitida', nome: 'Nitidezza', K: [[0, -1, 0], [-1, 5, -1], [0, -1, 0]], fai: con([[0, -1, 0], [-1, 5, -1], [0, -1, 0]]), dopo: 'I pesi sommano a uno, quindi la luce resta quella, ma ogni punto si allontana dai vicini. I contorni diventano più netti.' },
  { id: 'fermo', nome: 'Identità', K: [[0, 0, 0], [0, 1, 0], [0, 0, 0]], fai: (X) => X, dopo: 'C’è un solo peso, uno, sul punto stesso. L’immagine esce uguale.' },
]
export const RITAGLI: Trucco[] = [
  { id: 'T', nome: 'Trasposta', codice: 'X.T', fai: tr, dopo: 'Le righe diventano colonne. L’immagine si specchia lungo la diagonale.' },
  { id: 'su', nome: 'Sottosopra', codice: 'X[::-1]', fai: (X) => X.slice().reverse(), dopo: 'Le righe si leggono dall’ultima alla prima, quindi l’immagine è sottosopra.' },
  { id: 'lato', nome: 'Allo specchio', codice: 'X[:, ::-1]', fai: (X) => X.map((r) => r.slice().reverse()), dopo: 'Si girano le colonne, cioè la destra passa a sinistra.' },
  { id: 'neg', nome: 'Negativo', codice: '1 - X', fai: (X) => X.map((r) => r.map((v) => 1 - v)), dopo: 'Il bianco vale 1 e il nero 0, quindi $1 - X$ li scambia.' },
  { id: 'meta', nome: 'Un punto su due', codice: 'X[::2, ::2]', fai: (X) => X.filter((_, i) => i % 2 === 0).map((r) => r.filter((_, j) => j % 2 === 0)), dopo: 'Resta un punto su due in ogni verso, un quarto dei dati. Si vedono i quadretti.' },
  { id: 'soglia', nome: 'Soglia', codice: 'X > 0.5', fai: (X) => X.map((r) => r.map((v) => (v > 0.5 ? 1 : 0))), dopo: 'Il confronto dà vero o falso per ogni punto, quindi restano solo bianco e nero.' },
]
/** Ranghi che a occhio si distinguono, scelti misurando quanto cambia ogni immagine. */
const RANGHI: Record<string, number[]> = { fiore: [1, 3, 6, 20], mandelbrot: [1, 2, 5, 20], mirino: [1, 3, 5, 10], lettera: [1, 3, 8, 20] }
const tagli = new Map<string, ReturnType<typeof svd>>()
const taglia = (id: string, n: number) => {
  const k = `${id}${n}`
  if (!tagli.has(k)) tagli.set(k, svd(quadro(id, n)))
  return tagli.get(k)!
}
export interface DomandaImmagine {
  tipo: 'nucleo' | 'codice' | 'rango'
  quadro: string
  prima: Mat
  giusta: Trucco
  opzioni: Trucco[]
}
export const LATO = 56
/** Differenza media fra due immagini, per punto. Con formati diversi vale 1. */
export const distanza = (A: Mat, B: Mat) => (A.length !== B.length ? 1 : A.reduce((s, r, i) => s + r.reduce((t, v, j) => t + Math.abs(v - B[i][j]), 0), 0) / (A.length * A[0].length))
export function domandaImmagine(g: Rng, i: number, ultimo?: string): DomandaImmagine {
  const tipo = (['nucleo', 'codice', 'rango'] as const)[i % 3]
  const id = g.pick(QUADRI.map((q) => q.id).filter((q) => q !== ultimo && !(tipo === 'rango' && !RANGHI[q]) && !(tipo === 'codice' && (q === 'mirino' || q === 'tessuto'))))
  const prima = quadro(id, LATO)
  if (tipo === 'rango') {
    const opzioni = RANGHI[id].map((k): Trucco => ({ id: `r${k}`, nome: `$k = ${k}$`, k, fai: () => rangoK(taglia(id, LATO), k), dopo: k === 1 ? 'Un solo valore singolare vuol dire che tutte le righe sono multiple della stessa. Si vedono solo strisce incrociate.' : `Con ${k} valori singolari si salvano $${k}\\,(${LATO} + ${LATO} + 1) = ${k * (2 * LATO + 1)}$ numeri invece di $${LATO * LATO}$.` }))
    return { tipo, quadro: id, prima, giusta: g.pick(opzioni), opzioni }
  }
  // un’immagine simmetrica capovolta resta uguale, e la domanda non avrebbe risposta
  const buoni = tipo === 'nucleo' ? NUCLEI : RITAGLI.filter((t) => distanza(t.fai(prima), prima) > 0.03)
  const giusta = g.pick(buoni)
  return { tipo, quadro: id, prima, giusta, opzioni: g.shuffle([giusta, ...g.sample(buoni.filter((t) => t !== giusta), 3)]) }
}
export const sfocata = (X: Mat) => convolvi(X, gaussiano(5, 1.2), 'replica')

/* ----------------------------------------------------------------- bit */
export interface Bersaglio {
  n: number
  pesi: number[]
  /** quanti pesi stanno dopo la virgola */
  dopoVirgola: number
  /** i pesi non sono più scritti sopra agli interruttori */
  coperti: boolean
}
export function bersaglio(g: Rng, livello: number, ultimo?: number): Bersaglio {
  const frazioni = livello >= 5 && livello % 2 === 1
  const pesi = frazioni ? [8, 4, 2, 1, 0.5, 0.25, 0.125] : [64, 32, 16, 8, 4, 2, 1]
  const alto = frazioni ? 127 : livello < 2 ? 15 : livello < 4 ? 63 : 127
  let k = 0
  do k = g.int(livello < 2 ? 3 : 9, alto)
  while (k * (frazioni ? 0.125 : 1) === ultimo || (frazioni && k % 8 === 0))
  return { n: frazioni ? k / 8 : k, pesi, dopoVirgola: frazioni ? 3 : 0, coperti: livello >= 8 }
}

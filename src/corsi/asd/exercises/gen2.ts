// Generatori per i capitoli 8–14
import type { Rng, View } from '../../../lib/types'
import { distinctInts, ints } from '../../../lib/rng'
import { heapTree } from '../algorithms/heap'
import { UF, opsToString, randomOps, type UFKind } from '../algorithms/unionfind'
import { huffmanCodes, knapsackTable, levTable } from '../algorithms/techniques'
import { INF, fmt } from '../algorithms/common'
import { adj, floydMatrix, graphView, randomGraph, toGraph, type G } from '../algorithms/graphs'
import { choice, seq, type Exercise, type Generator } from '../../../exercises/types'

const arrView = (a: (number | string)[], title?: string): View => ({ kind: 'array', cells: a.map((v, i) => ({ id: `x${i}`, v })), showIndex: true, title })

/* =============================== Cap. 8 ================================== */
function fixHeap(a: number[], c: number, i: number) {
  for (;;) {
    let m = 2 * i + 1
    if (m >= c) return
    if (m + 1 < c && a[m] < a[m + 1]) m++
    if (a[i] >= a[m]) return
    ;[a[i], a[m]] = [a[m], a[i]]
    i = m
  }
}
export function heapifyArr(x: number[]) {
  const a = [...x]
  for (let i = Math.floor(a.length / 2) - 1; i >= 0; i--) fixHeap(a, a.length, i)
  return a
}

const heapifyEx: Generator = {
  id: 'heapify',
  chapter: 8,
  name: 'Heapify (max-heap)',
  level: 2,
  algo: 'heapify',
  gen(r) {
    const a = ints(r, r.int(7, 10), 1, 50)
    const h = heapifyArr(a)
    return { prompt: `Applica **Heapify** (max-heap) all'array e scrivi l'array risultante.`, view: arrView(a, 'S'), kind: 'sequence', answer: h, explain: `Si chiama FixHeap sui nodi interni dal basso, nelle posizioni ${Math.floor(a.length / 2)}, …, 1. La versione ricorsiva arriva allo stesso heap. Il risultato è ${seq(h)}.` }
  },
}

const deleteMaxEx: Generator = {
  id: 'deletemax',
  chapter: 8,
  name: 'DeleteMax su max-heap',
  level: 2,
  algo: 'heap-sort',
  gen(r) {
    const h = heapifyArr(ints(r, r.int(7, 10), 1, 60))
    const a = [...h]
    a[0] = a[a.length - 1]
    a.pop()
    fixHeap(a, a.length, 0)
    return { prompt: `Esegui **DeleteMax** sul max-heap (l'ultimo elemento va in radice, poi FixHeap) e scrivi l'array risultante.`, view: { kind: 'stack', views: [heapTree(h.map((v, i) => ({ id: `h${i}`, v })), h.length), arrView(h, 'S')] }, kind: 'sequence', answer: a, explain: `S[1] = ${h[h.length - 1]}, poi scende scambiandosi con il figlio maggiore. Il risultato è ${seq(a)}.` }
  },
}

const heapsortSteps: Generator = {
  id: 'heapsort-steps',
  chapter: 8,
  name: 'HeapSort dopo k estrazioni',
  level: 3,
  algo: 'heap-sort',
  gen(r) {
    const a = heapifyArr(ints(r, r.int(6, 8), 1, 50))
    const k = r.int(1, 3)
    const b = [...a]
    for (let c = b.length, t = 0; t < k; c--, t++) {
      ;[b[0], b[c - 1]] = [b[c - 1], b[0]]
      fixHeap(b, c - 1, 0)
    }
    return { prompt: `L'array è già un max-heap. Esegui **${k}** iterazioni del ciclo di HeapSort (sposta S[1] in fondo, riduci l'heap, FixHeap) e scrivi l'array.`, view: arrView(a, 'S'), kind: 'sequence', answer: b, explain: `Le ultime ${k} posizioni contengono i ${k} massimi, in ordine. Il risultato è ${seq(b)}.` }
  },
}

const heapIndex: Generator = {
  id: 'heap-index',
  chapter: 8,
  name: 'Indici in un d-heap',
  level: 1,
  algo: 'd-heap',
  gen(r) {
    const d = r.pick([2, 3, 4])
    const i = r.int(2, 30)
    if (r.next() < 0.5) {
      const p = Math.floor((i - 2) / d) + 1
      return { prompt: `In un ${d}-heap memorizzato su array (indici da 1, radice in 1), qual è l'indice del **padre** del nodo in posizione ${i}?`, kind: 'number', answer: p, explain: `padre(i) = ⌈(i − 1)/d⌉ = ⌊(i − 2)/d⌋ + 1 = ${p}.` }
    }
    const first = d * (i - 1) + 2
    return { prompt: `In un ${d}-heap su array (indici da 1), qual è l'indice del **primo figlio** del nodo in posizione ${i}?`, kind: 'number', answer: first, explain: `I figli di i occupano le posizioni da d(i − 1) + 2 a di + 1, cioè da ${first} a ${d * i + 1}.${d === 2 ? ' Per d = 2 è il classico 2i.' : ''}` }
  },
}

const isHeap: Generator = {
  id: 'is-heap',
  chapter: 8,
  name: 'È un max-heap?',
  level: 1,
  gen(r) {
    let a = heapifyArr(ints(r, r.int(7, 10), 1, 60))
    const broken = r.next() < 0.5
    if (broken) {
      const i = r.int(1, a.length - 1)
      const p = Math.floor((i - 1) / 2)
      if (a[i] < a[p]) [a[i], a[p]] = [a[p], a[i]]
      else a = a.map((x, k) => (k === i ? a[p] + r.int(1, 5) : x))
    }
    let ok = true
    for (let i = 1; i < a.length; i++) if (a[i] > a[Math.floor((i - 1) / 2)]) ok = false
    return choice(r, ok ? 'Sì' : 'No', ['Sì', 'No'], `L'array rappresenta un **max-heap**?`, ok ? 'Ogni S[i] ≥ S[2i] e S[i] ≥ S[2i+1].' : 'Esiste un figlio più grande del padre.', arrView(a, 'S'))
  },
}

/* =============================== Cap. 9 ================================== */
const KN: Record<UFKind, string> = { qf: 'QuickFind', qfw: 'QuickFind con euristica sul peso', qu: 'QuickUnion', qur: 'QuickUnion con euristica sul rango' }
const ufFind: Generator = {
  id: 'uf-find',
  chapter: 9,
  name: 'Union-Find, chi è il rappresentante',
  level: 2,
  algo: 'union-find',
  gen(r) {
    const kind = r.pick(['qf', 'qfw', 'qu', 'qur'] as UFKind[])
    const n = r.int(6, 9)
    const ops = randomOps(r, n, r.int(5, 8)).filter((o) => o.t === 'u')
    const u = new UF(n, kind)
    for (const o of ops) if (o.t === 'u') u.union(u.find(o.a).root, u.find(o.b).root)
    const x = r.int(1, n)
    const ans = u.find(x).root
    return { prompt: `Con la struttura **${KN[kind]}** parti da makeSet(1..${n}) ed esegui queste operazioni. Ogni union(x, y) unisce gli insiemi di x e y, cioè fa union(find(x), find(y)).\n\n\`${opsToString(ops)}\`\n\nQuanto vale **find(${x})**?`, kind: 'number', answer: ans, explain: kind === 'qfw' ? 'Le foglie dell’insieme più piccolo passano al più grande (a parità vince il primo).' : kind === 'qur' ? 'La radice di rango minore va sotto l’altra. A parità resta la prima e il suo rango cresce.' : 'Per convenzione il rappresentante dell’unione è quello del primo insieme.' }
  },
}

const ufHeight: Generator = {
  id: 'uf-height',
  chapter: 9,
  name: 'Altezza degli alberi QuickUnion',
  level: 3,
  algo: 'union-find',
  gen(r) {
    const kind = r.pick(['qu', 'qur'] as UFKind[])
    const n = r.int(6, 9)
    const ops = randomOps(r, n, r.int(6, 9)).filter((o) => o.t === 'u')
    const u = new UF(n, kind)
    for (const o of ops) if (o.t === 'u') u.union(u.find(o.a).root, u.find(o.b).root)
    let h = 0
    for (let x = 1; x <= n; x++) h = Math.max(h, u.find(x).path.length - 1)
    return { prompt: `**${KN[kind]}**, makeSet(1..${n}), poi \`${opsToString(ops)}\` (union sugli insiemi di x e y). Qual è l'altezza massima tra gli alberi ottenuti?`, kind: 'number', answer: h, explain: kind === 'qur' ? `Con l'euristica sul rango l'altezza resta ≤ log₂ n. Qui è ${h}.` : `Senza euristiche gli alberi possono allungarsi. Qui l'altezza è ${h}.` }
  },
}

const ufCosts: Generator = {
  id: 'uf-costs',
  chapter: 9,
  name: 'Costi Union-Find',
  level: 1,
  gen(r) {
    const t = r.pick([
      { q: 'find in QuickFind', a: 'O(1)' },
      { q: 'union in QuickFind (senza euristiche)', a: 'O(n)' },
      { q: 'find in QuickUnion (senza euristiche)', a: 'O(n)' },
      { q: 'union in QuickUnion (date le radici)', a: 'O(1)' },
      { q: 'find in QuickUnion con euristica sul rango', a: 'O(log n)' },
      { q: 'union in QuickFind con euristica sul peso (ammortizzato)', a: 'O(log n)' },
    ])
    return choice(r, t.a, ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'], `Costo nel caso pessimo di **${t.q}**?`, 'Con QuickFind find costa O(1) e union O(n), che con l’euristica sul peso diventa O(log n) ammortizzato. Con QuickUnion union costa O(1) e find O(n), che con l’euristica sul rango diventa O(log n).')
  },
}

/* =============================== Cap. 10 ================================= */
const hanoiEx: Generator = {
  id: 'hanoi',
  chapter: 10,
  name: 'Torre di Hanoi',
  level: 1,
  algo: 'hanoi',
  gen(r) {
    const n = r.int(3, 12)
    return { prompt: `Quante mosse servono per spostare **${n}** dischi con l'algoritmo ricorsivo della Torre di Hanoi?`, kind: 'number', answer: 2 ** n - 1, explain: `T(n) = 2T(n−1) + 1, T(1) = 1 → 2ⁿ − 1 = ${2 ** n - 1}.` }
  },
}

function minCoinsDP(L: number, v: number[]) {
  const m = new Array(L + 1).fill(INF)
  m[0] = 0
  for (let l = 1; l <= L; l++) for (const x of v) if (x <= l && m[l - x] + 1 < m[l]) m[l] = m[l - x] + 1
  return m[L]
}
function greedyCoins(R: number, v: number[]) {
  let n = 0
  for (const c of [...v].sort((a, b) => b - a)) {
    n += Math.floor(R / c)
    R %= c
  }
  return R === 0 ? n : -1
}

const restoEx: Generator = {
  id: 'resto',
  chapter: 10,
  name: 'Resto, greedy o programmazione dinamica',
  level: 2,
  algo: 'imbianchino',
  gen(r) {
    const v = r.pick([[6, 5, 4, 3], [10, 6, 1], [12, 5, 1], [8, 5, 4], [9, 6, 5, 1], [7, 5, 3], [25, 10, 1]])
    const L = r.int(9, 30)
    const dp = minCoinsDP(L, v)
    const gr = greedyCoins(L, v)
    if (r.next() < 0.5) return { prompt: `Hai i tagli {${v.join(', ')}}, quanti ne vuoi per tipo. Qual è il **minimo** numero di pezzi per arrivare esattamente a **${L}**? Scrivi -1 se non si può.`, kind: 'number', answer: dp === INF ? -1 : dp, explain: `Con la programmazione dinamica m[0] = 0 e m[l] = min(1 + m[l − v]) su v ≤ l. Qui m[${L}] = ${dp === INF ? '∞' : dp}. Il greedy darebbe ${gr < 0 ? 'nessuna soluzione' : gr}.` }
    const optimal = gr >= 0 && gr === dp
    return choice(r, optimal ? 'Sì, è ottimo' : 'No', ['Sì, è ottimo', 'No'], `Con tagli {${v.join(', ')}} e resto **${L}**, l'algoritmo greedy (prendi sempre il taglio più grande) trova la soluzione ottima?`, `Il greedy ${gr < 0 ? 'si blocca senza soluzione' : `usa ${gr} pezzi`}. ${dp === INF ? 'Con la programmazione dinamica si vede che è impossibile' : `L’ottimo, trovato con la programmazione dinamica, è ${dp} pezzi`}.`)
  },
}

const knapsackEx: Generator = {
  id: 'knapsack',
  chapter: 10,
  name: 'Zaino 0/1',
  level: 2,
  algo: 'knapsack',
  gen(r) {
    const n = r.int(3, 5)
    const p = ints(r, n, 1, 6)
    const v = ints(r, n, 2, 15)
    const P = r.int(5, 11)
    const V = knapsackTable(p, v, P)
    if (r.next() < 0.35) {
      const i = r.int(1, n)
      const j = r.int(1, P)
      return { prompt: `Gli oggetti, scritti come (peso, valore), sono ${p.map((x, k) => `${k + 1}=(${x}, ${v[k]})`).join(', ')} e lo zaino ha capacità P = ${P}. Nella tabella della DP, quanto vale **V[${i}, ${j}]**?`, kind: 'number', answer: V[i][j], explain: `V[i, j] = max(V[i−1, j], V[i−1, j − p[i]] + v[i]) se p[i] ≤ j. V[${i}, ${j}] = ${V[i][j]}.` }
    }
    return { prompt: `Gli oggetti, scritti come (peso, valore), sono ${p.map((x, k) => `${k + 1}=(${x}, ${v[k]})`).join(', ')}. Lo zaino ha capacità **P = ${P}** e ogni oggetto si prende al massimo una volta. Qual è il valore massimo che puoi portare?`, kind: 'number', answer: V[n][P], explain: `Riempi V[i, j] riga per riga. V[${n}, ${P}] = ${V[n][P]}.` }
  },
}

const maxSubEx: Generator = {
  id: 'maxsub',
  chapter: 10,
  name: 'Sottovettore di somma massima',
  level: 1,
  algo: 'max-subarray',
  gen(r) {
    const V = ints(r, r.int(7, 11), -9, 9)
    let cur = V[0]
    let best = V[0]
    const S = [V[0]]
    for (let i = 1; i < V.length; i++) {
      cur = Math.max(cur + V[i], V[i])
      S.push(cur)
      best = Math.max(best, cur)
    }
    if (r.next() < 0.4) return { prompt: `Scrivi l'array \`S\` della programmazione dinamica (S[i] = max somma di un sottovettore che termina in i).`, view: arrView(V, 'V'), kind: 'sequence', answer: S, explain: `S[1] = V[1], S[i] = max(S[i−1] + V[i], V[i]). S = ${seq(S)}.` }
    return { prompt: `Qual è la somma massima di un sottovettore non vuoto di elementi contigui?`, view: arrView(V, 'V'), kind: 'number', answer: best, explain: `Con S[i] = max(S[i−1] + V[i], V[i]) si ottiene S = ${seq(S)}, e il massimo è ${best}.` }
  },
}

const WORDS = ['CASA', 'COSA', 'CASSA', 'LIBRO', 'LIBRA', 'SOLE', 'SALE', 'PANE', 'PIANO', 'MARE', 'AMARO', 'RETE', 'TRENO', 'FIORE', 'FERRO', 'NAVE', 'AVENA', 'CANE', 'DADO', 'DATO', 'LUNA', 'LANA', 'GATTO', 'GELATO', 'ALGORITMO', 'RITMO', 'HEAP', 'HASH', 'NODO', 'MONDO']
const levEx: Generator = {
  id: 'levenshtein',
  chapter: 10,
  name: 'Distanza di Levenshtein',
  level: 2,
  algo: 'levenshtein',
  gen(r) {
    const [a, b] = r.sample(WORDS, 2)
    const L = levTable(a, b)
    return { prompt: `Calcola la distanza di edit (Levenshtein) tra **${a}** e **${b}**.`, kind: 'number', answer: L[a.length][b.length], explain: `L[i, j] = min(L[i−1, j] + 1, L[i, j−1] + 1, L[i−1, j−1] + [S[i] ≠ T[j]]). Il risultato è ${L[a.length][b.length]}.` }
  },
}

const seamEx: Generator = {
  id: 'seam',
  chapter: 10,
  name: 'Seam carving, peso minimo',
  level: 2,
  algo: 'seam-carving',
  gen(r) {
    const M = r.int(3, 4)
    const N = r.int(4, 5)
    const E = Array.from({ length: M }, () => ints(r, N, 0, 9))
    const W = E.map((row) => [...row])
    for (let i = 1; i < M; i++) for (let j = 0; j < N; j++) W[i][j] = E[i][j] + Math.min(...[j - 1, j, j + 1].filter((c) => c >= 0 && c < N).map((c) => W[i - 1][c]))
    const ans = Math.min(...W[M - 1])
    return { prompt: `Qual è il peso della cucitura verticale di peso minimo? (un pixel per riga, colonne adiacenti tra righe consecutive)`, view: { kind: 'matrix', cells: E, rowHeads: E.map((_, i) => i + 1), colHeads: E[0].map((_, j) => j + 1) }, kind: 'number', answer: ans, explain: `W[i, j] = E[i, j] + min dei tre vicini nella riga sopra. L'ultima riga di W è ${W[M - 1].join(', ')}, e il minimo è ${ans}.` }
  },
}

const huffEx: Generator = {
  id: 'huffman',
  chapter: 10,
  name: 'Codifica di Huffman',
  level: 2,
  algo: 'huffman',
  gen(r) {
    const n = r.int(4, 6)
    const chars = 'abcdef'.slice(0, n).split('')
    const f = distinctInts(r, n, 2, 40)
    const { codes } = huffmanCodes(chars, f)
    const total = chars.reduce((s, c, i) => s + f[i] * codes[c].length, 0)
    if (r.next() < 0.5) {
      const c = r.pick(chars)
      return { prompt: `Le frequenze sono ${chars.map((c, i) => `${c}=${f[i]}`).join(', ')}. Con la codifica di Huffman, quanti bit ha il codice di **${c}**?`, kind: 'number', answer: codes[c].length, explain: `Fondi sempre i due alberi di frequenza minima. I codici sono ${chars.map((c) => `${c}=${codes[c]}`).join(', ')}.` }
    }
    return { prompt: `Le frequenze sono ${chars.map((c, i) => `${c}=${f[i]}`).join(', ')}. Quanti bit in totale servono con la codifica di Huffman (Σ f · lunghezza codice)?`, kind: 'number', answer: total, explain: `I codici sono ${chars.map((c) => `${c}=${codes[c]}`).join(', ')}, in tutto ${total} bit.` }
  },
}

const sjfEx: Generator = {
  id: 'sjf',
  chapter: 10,
  name: 'Shortest Job First',
  level: 1,
  algo: 'sjf',
  gen(r) {
    const t = ints(r, r.int(4, 6), 1, 12)
    const s = [...t].sort((a, b) => a - b)
    let att = 0
    let tot = 0
    for (const x of s) {
      tot += att
      att += x
    }
    return { prompt: `Lavori con durate ${t.join(', ')}. Con SJF, qual è la **somma dei tempi di attesa** (ognuno attende la fine dei precedenti)?`, kind: 'number', answer: tot, explain: `L'ordine è ${s.join(', ')} e le attese sono ${s.map((_, i) => s.slice(0, i).reduce((a, b) => a + b, 0)).join(' + ')} = ${tot}.` }
  },
}

const fibCalls: Generator = {
  id: 'fib-calls',
  chapter: 10,
  name: 'Chiamate di Fibonacci ricorsivo',
  level: 2,
  algo: 'fibonacci',
  gen(r) {
    const n = r.int(4, 10)
    const C = [0, 1, 1]
    for (let i = 3; i <= n; i++) C.push(C[i - 1] + C[i - 2] + 1)
    return { prompt: `Quante chiamate in totale (inclusa la prima) esegue \`FibRic(${n})\`?`, kind: 'number', answer: C[n], explain: `C(1) = C(2) = 1, C(n) = C(n−1) + C(n−2) + 1 → ${C.slice(1, n + 1).join(', ')}. Con la memoization sarebbero lineari.` }
  },
}

const technique: Generator = {
  id: 'technique',
  chapter: 10,
  name: 'Quale tecnica algoritmica?',
  level: 1,
  gen(r) {
    const t = r.pick([
      { q: 'Codifica di Huffman', a: 'Greedy' },
      { q: 'Shortest Job First', a: 'Greedy' },
      { q: 'Kruskal e Prim', a: 'Greedy' },
      { q: 'Dijkstra', a: 'Greedy' },
      { q: 'Zaino 0/1', a: 'Programmazione dinamica' },
      { q: 'Distanza di Levenshtein', a: 'Programmazione dinamica' },
      { q: 'Floyd-Warshall', a: 'Programmazione dinamica' },
      { q: 'Seam carving', a: 'Programmazione dinamica' },
      { q: 'MergeSort', a: 'Divide-et-impera' },
      { q: 'Karatsuba', a: 'Divide-et-impera' },
      { q: 'Torre di Hanoi', a: 'Divide-et-impera' },
      { q: 'Imbianchino preciso (min barattoli)', a: 'Programmazione dinamica' },
    ])
    return choice(r, t.a, ['Greedy', 'Programmazione dinamica', 'Divide-et-impera'], `Quale tecnica usa **${t.q}**?`, 'Un greedy fa la scelta migliore del momento e non ci torna più sopra. La programmazione dinamica risolve una volta sola i sottoproblemi che si ripetono e li tiene in tabella. Il divide-et-impera risolve sottoproblemi indipendenti e poi li combina.')
  },
}

/* =============================== Cap. 11 ================================= */
const graphBasics: Generator = {
  id: 'graph-basics',
  chapter: 11,
  name: 'Grafi, definizioni e rappresentazioni',
  level: 1,
  gen(r) {
    const n = r.int(5, 30)
    const q = r.int(0, 3)
    if (q === 0) return { prompt: `Numero massimo di archi di un grafo **non orientato** semplice con ${n} vertici?`, kind: 'number', answer: (n * (n - 1)) / 2, explain: `n(n−1)/2 = ${(n * (n - 1)) / 2}.` }
    if (q === 1) return { prompt: `Numero massimo di archi di un grafo **orientato** senza cappi con ${n} vertici?`, kind: 'number', answer: n * (n - 1), explain: `n(n−1) = ${n * (n - 1)}.` }
    if (q === 2) {
      const m = r.int(n, 3 * n)
      return { prompt: `Un grafo non orientato ha ${m} archi. Quanto vale la somma dei gradi di tutti i vertici?`, kind: 'number', answer: 2 * m, explain: 'Ogni arco conta 2 nella somma dei gradi, quindi Σ deg = 2m.' }
    }
    const s = r.pick([
      { q: 'spazio della matrice di adiacenza', a: 'Θ(n²)' },
      { q: 'spazio delle liste di adiacenza', a: 'Θ(n + m)' },
      { q: 'verificare se (u, v) è un arco con la matrice', a: 'O(1)' },
      { q: 'elencare i vicini di u con le liste', a: 'O(deg(u))' },
      { q: 'elencare i vicini di u con la matrice', a: 'Θ(n)' },
    ])
    return choice(r, s.a, ['Θ(n²)', 'Θ(n + m)', 'O(1)', 'O(deg(u))', 'Θ(n)'], `Qual è il costo per **${s.q}**?`, 'La matrice occupa Θ(n²), controlla un arco in O(1) e scorre i vicini in Θ(n). Le liste occupano Θ(n + m) e scorrono i vicini in O(deg(u)).')
  },
}

const degreeEx: Generator = {
  id: 'degree',
  chapter: 11,
  name: 'Gradi e adiacenze',
  level: 1,
  gen(r) {
    const inp = randomGraph(r, { weighted: false, n: r.int(5, 7) })
    const g = toGraph(inp)
    const v = r.int(1, g.n)
    const deg = adj(g)[v].length
    return { prompt: `Qual è il grado del vertice **${v}**?`, view: graphView(g, { weighted: false }), kind: 'number', answer: deg, explain: `I vicini di ${v} sono ${adj(g)[v].map((x) => x.v).join(', ')}.` }
  },
}

/* =============================== Cap. 12 ================================= */
function bfsOrder(g: G, s: number) {
  const A = adj(g)
  const mark = new Array(g.n + 1).fill(false)
  const dist = new Array(g.n + 1).fill(INF)
  const Q = [s]
  mark[s] = true
  dist[s] = 0
  const order: number[] = []
  while (Q.length) {
    const u = Q.shift()!
    order.push(u)
    for (const { v } of A[u]) if (!mark[v]) { mark[v] = true; dist[v] = dist[u] + 1; Q.push(v) }
  }
  return { order, dist }
}
function dfsTimes(g: G) {
  const A = adj(g)
  const dt = new Array(g.n + 1).fill(0)
  const ft = new Array(g.n + 1).fill(0)
  const order: number[] = []
  let time = 0
  const visit = (u: number) => {
    dt[u] = ++time
    order.push(u)
    for (const { v } of A[u]) if (!dt[v]) visit(v)
    ft[u] = ++time
  }
  for (let u = 1; u <= g.n; u++) if (!dt[u]) visit(u)
  return { dt, ft, order }
}

const bfsEx: Generator = {
  id: 'bfs',
  chapter: 12,
  name: 'Ordine di visita BFS',
  level: 1,
  algo: 'bfs',
  gen(r) {
    const g = toGraph(randomGraph(r, { weighted: false, n: r.int(6, 8), directed: r.next() < 0.3 }))
    let s = r.int(1, g.n)
    let res = bfsOrder(g, s)
    for (let t = 1; t <= g.n && res.order.length < 3; t++) { s = t; res = bfsOrder(g, s) }
    const { order, dist } = res
    if (r.next() < 0.3 && order.length > 1) {
      const v = r.pick(order.slice(1))
      return { prompt: `Con una BFS da **${s}**, quanto vale \`dist\` del vertice **${v}**?`, view: graphView(g, { weighted: false }), kind: 'number', answer: dist[v], explain: `È il numero minimo di archi da ${s} a ${v}, cioè ${dist[v]}.` }
    }
    return { prompt: `Scrivi l'ordine di visita della **BFS** dal vertice **${s}** (vicini in ordine crescente).`, view: graphView(g, { weighted: false }), kind: 'sequence', answer: order, explain: `I vertici si marcano quando si scoprono ed escono dalla coda nell'ordine di arrivo. Viene ${seq(order)}.` }
  },
}

const dfsEx: Generator = {
  id: 'dfs',
  chapter: 12,
  name: 'DFS, ordine e tempi',
  level: 2,
  algo: 'dfs',
  gen(r) {
    const g = toGraph(randomGraph(r, { weighted: false, n: r.int(6, 8), directed: r.next() < 0.5 }))
    const { dt, ft, order } = dfsTimes(g)
    if (r.next() < 0.5) {
      const v = r.int(1, g.n)
      return { prompt: `DFS completa (vertici e vicini in ordine crescente, time parte da 0). Scrivi **dt/ft** del vertice **${v}** (es. 3/10).`, view: graphView(g, { weighted: false }), kind: 'text', answer: `${dt[v]}/${ft[v]}`, explain: `I tempi dei vertici da 1 a ${g.n}, scritti dt/ft, sono ${Array.from({ length: g.n }, (_, i) => `${dt[i + 1]}/${ft[i + 1]}`).join(', ')}.` }
    }
    return { prompt: `Scrivi l'ordine di **scoperta** della DFS completa (si parte da 1, vertici e vicini in ordine crescente).`, view: graphView(g, { weighted: false }), kind: 'sequence', answer: order, explain: `I vertici si scoprono nell'ordine ${seq(order)}.` }
  },
}

const ccEx: Generator = {
  id: 'cc',
  chapter: 12,
  name: 'Componenti connesse',
  level: 1,
  algo: 'cc',
  gen(r) {
    const g = toGraph(randomGraph(r, { weighted: false, n: r.int(7, 10), connected: false, extra: r.int(3, 7) }))
    const A = adj(g)
    const seen = new Array(g.n + 1).fill(false)
    let k = 0
    for (let u = 1; u <= g.n; u++) if (!seen[u]) {
      k++
      const st = [u]
      seen[u] = true
      while (st.length) for (const { v } of A[st.pop()!]) if (!seen[v]) { seen[v] = true; st.push(v) }
    }
    return { prompt: 'Quante componenti connesse ha il grafo?', view: graphView(g, { weighted: false }), kind: 'number', answer: k, explain: `Serve una visita per ogni vertice non ancora raggiunto, in tutto ${k}.` }
  },
}

/* =============================== Cap. 13 ================================= */
function kruskalEdges(g: G) {
  const uf = new UF(g.n, 'qur')
  const order = g.edges.map((_, i) => i).sort((a, b) => g.edges[a].w - g.edges[b].w || a - b)
  const out: number[] = []
  for (const i of order) {
    const a = uf.find(g.edges[i].u).root
    const b = uf.find(g.edges[i].v).root
    if (a !== b) {
      uf.union(a, b)
      out.push(i)
    }
  }
  return out
}
function distinctWeights(r: Rng, n: number) {
  for (;;) {
    const inp = randomGraph(r, { n, extra: r.int(3, 5), minW: 1, maxW: 15 })
    const g = toGraph(inp)
    if (new Set(g.edges.map((e) => e.w)).size === g.edges.length) return g
  }
}

const mstWeight: Generator = {
  id: 'mst',
  chapter: 13,
  name: 'Peso del MST',
  level: 1,
  algo: 'kruskal',
  gen(r) {
    const g = toGraph(randomGraph(r, { n: r.int(5, 7), extra: r.int(3, 5) }))
    const w = kruskalEdges(g).reduce((s, i) => s + g.edges[i].w, 0)
    return { prompt: 'Qual è il peso di un albero di copertura minimo?', view: graphView(g), kind: 'number', answer: w, explain: `Kruskal guarda gli archi in ordine di peso e scarta quelli che chiudono un ciclo. Il peso totale è ${w}.` }
  },
}

const kruskalOrder: Generator = {
  id: 'kruskal-order',
  chapter: 13,
  name: 'Archi scelti da Kruskal',
  level: 2,
  algo: 'kruskal',
  gen(r) {
    const g = distinctWeights(r, r.int(5, 7))
    const es = kruskalEdges(g).map((i) => `${Math.min(g.edges[i].u, g.edges[i].v)}-${Math.max(g.edges[i].u, g.edges[i].v)}`)
    return { prompt: "Scrivi gli archi nell'ordine in cui **Kruskal** li aggiunge al MST (formato u-v, es. 1-3, 2-5).", view: graphView(g), kind: 'sequence', answer: es, edges: true, placeholder: 'es. 1-3, 2-5, …', explain: `Gli archi si aggiungono nell'ordine ${seq(es)}.` }
  },
}

const primOrder: Generator = {
  id: 'prim-order',
  chapter: 13,
  name: 'Ordine di estrazione di Prim',
  level: 2,
  algo: 'prim',
  gen(r) {
    const g = distinctWeights(r, r.int(5, 7))
    const A = adj(g)
    const s = r.int(1, g.n)
    const dist = new Array(g.n + 1).fill(INF)
    const inM = new Array(g.n + 1).fill(false)
    dist[s] = 0
    const order: number[] = []
    for (let k = 0; k < g.n; k++) {
      let u = -1
      for (let v = 1; v <= g.n; v++) if (!inM[v] && dist[v] < INF && (u < 0 || dist[v] < dist[u])) u = v
      if (u < 0) break
      inM[u] = true
      order.push(u)
      for (const { v, w } of A[u]) if (!inM[v] && w < dist[v]) dist[v] = w
    }
    return { prompt: `Scrivi l'ordine in cui i vertici entrano nell'albero con **Prim** partendo da **${s}**.`, view: graphView(g), kind: 'sequence', answer: order, explain: `A ogni passo entra il vertice collegato all'albero dall'arco più leggero. Viene ${seq(order)}.` }
  },
}

/* =============================== Cap. 14 ================================= */
function dijkstraRun(g: G, s: number) {
  const A = adj(g)
  const D = new Array(g.n + 1).fill(INF)
  const done = new Array(g.n + 1).fill(false)
  D[s] = 0
  const order: number[] = []
  for (;;) {
    let u = -1
    for (let v = 1; v <= g.n; v++) if (!done[v] && D[v] < INF && (u < 0 || D[v] < D[u])) u = v
    if (u < 0) break
    done[u] = true
    order.push(u)
    for (const { v, w } of A[u]) if (D[u] + w < D[v]) D[v] = D[u] + w
  }
  return { D, order }
}

const dijkstraEx: Generator = {
  id: 'dijkstra',
  chapter: 14,
  name: 'Dijkstra, distanze e ordine',
  level: 2,
  algo: 'dijkstra',
  gen(r) {
    let g: G
    let res: ReturnType<typeof dijkstraRun>
    let s: number
    for (;;) {
      g = toGraph(randomGraph(r, { n: r.int(5, 7), extra: r.int(2, 4), directed: r.next() < 0.4 }))
      s = 1
      res = dijkstraRun(g, s)
      // evita parità nelle estrazioni per avere un ordine univoco
      const ds = res.order.map((v) => res.D[v])
      if (new Set(ds).size === ds.length) break
    }
    if (r.next() < 0.5) return { prompt: `Esegui **Dijkstra** da **${s}** e scrivi le distanze finali D[1], …, D[${g.n}] (usa ∞ se irraggiungibile).`, view: graphView(g), kind: 'sequence', answer: res.D.slice(1).map(fmt), explain: `D = ${seq(res.D.slice(1).map(fmt))}.` }
    return { prompt: `Esegui **Dijkstra** da **${s}**. In che ordine vengono estratti i vertici dalla coda di priorità?`, view: graphView(g), kind: 'sequence', answer: res.order, explain: `I vertici si estraggono con D crescente, nell'ordine ${seq(res.order)}, con distanze ${res.order.map((v) => res.D[v]).join(', ')}.` }
  },
}

const bfIter: Generator = {
  id: 'bellman-ford',
  chapter: 14,
  name: 'Bellman-Ford, una iterazione',
  level: 3,
  algo: 'bellman-ford',
  gen(r) {
    for (;;) {
      const inp = randomGraph(r, { n: r.int(4, 5), directed: true, minW: -3, maxW: 8, extra: r.int(1, 3) })
      const g = toGraph(inp)
      const D = new Array(g.n + 1).fill(INF)
      D[1] = 0
      // cicli negativi? controlla dopo n-1 iterazioni
      const full = [...D]
      for (let i = 0; i < g.n - 1; i++) for (const e of g.edges) if (full[e.u] + e.w < full[e.v]) full[e.v] = full[e.u] + e.w
      if (g.edges.some((e) => full[e.u] + e.w < full[e.v])) continue
      const one = [...D]
      for (const e of g.edges) if (one[e.u] + e.w < one[e.v]) one[e.v] = one[e.u] + e.w
      const list = g.edges.map((e) => `(${e.u},${e.v})`).join(', ')
      if (r.next() < 0.5) return { prompt: `Esegui Bellman-Ford da **1** rilassando gli archi nell'ordine ${list}. Scrivi D[1..${g.n}] **dopo la prima iterazione** (∞ se è ancora infinito).`, view: graphView(g), kind: 'sequence', answer: one.slice(1).map(fmt), explain: `Un rilassamento può usare valori aggiornati poco prima nella stessa iterazione. D = ${seq(one.slice(1).map(fmt))}.` }
      return { prompt: `Bellman-Ford da **1** (pesi anche negativi). Scrivi le distanze finali D[1..${g.n}].`, view: graphView(g), kind: 'sequence', answer: full.slice(1).map(fmt), explain: `Dopo n − 1 = ${g.n - 1} iterazioni si ha ${seq(full.slice(1).map(fmt))}.` }
    }
  },
}

const fwEx: Generator = {
  id: 'floyd',
  chapter: 14,
  name: 'Floyd-Warshall, una cella',
  level: 2,
  algo: 'floyd-warshall',
  gen(r) {
    for (;;) {
      const g = toGraph(randomGraph(r, { n: 4, directed: true, extra: r.int(2, 4) }))
      const st = floydMatrix(g)
      const k = r.int(1, 4)
      const x = r.int(1, 4)
      let y = r.int(1, 4)
      if (y === x) y = (x % 4) + 1
      if (st[k][x - 1][y - 1] === st[k - 1][x - 1][y - 1] && r.next() < 0.7) continue
      return { prompt: `Floyd-Warshall sul grafo. Quanto vale **D[${x}, ${y}]** dopo l'iterazione **k = ${k}** (cammini con intermedi in {1..${k}})? Scrivi ∞ se infinito.`, view: graphView(g), kind: 'number', answer: st[k][x - 1][y - 1], explain: `D⁽ᵏ⁾[x, y] = min(D⁽ᵏ⁻¹⁾[x, y], D⁽ᵏ⁻¹⁾[x, k] + D⁽ᵏ⁻¹⁾[k, y]) = min(${fmt(st[k - 1][x - 1][y - 1])}, ${fmt(st[k - 1][x - 1][k - 1])} + ${fmt(st[k - 1][k - 1][y - 1])}) = ${fmt(st[k][x - 1][y - 1])}.` }
    }
  },
}

const whichSP: Generator = {
  id: 'which-sp',
  chapter: 14,
  name: 'Quale algoritmo di cammini minimi?',
  level: 1,
  gen(r) {
    const t = r.pick([
      { q: 'cammini minimi da una sorgente, tutti i pesi ≥ 0', a: 'Dijkstra', w: 'Con pesi non negativi e una sola sorgente basta Dijkstra, in O(m log n).' },
      { q: 'cammini minimi da una sorgente, alcuni pesi negativi', a: 'Bellman-Ford', w: 'Con pesi negativi Dijkstra può sbagliare. Bellman-Ford funziona in O(nm) e si accorge anche dei cicli negativi.' },
      { q: 'cammini minimi tra tutte le coppie in un grafo denso', a: 'Floyd-Warshall', w: 'Θ(n³) con una sola matrice.' },
      { q: 'cammini con il minimo numero di archi (grafo non pesato)', a: 'BFS', w: 'La BFS calcola le distanze in numero di archi in O(n + m).' },
      { q: 'verificare la presenza di un ciclo negativo raggiungibile da s', a: 'Bellman-Ford', w: 'Se dopo n − 1 iterazioni un arco si rilassa ancora, c’è un ciclo negativo.' },
    ])
    return choice(r, t.a, ['Dijkstra', 'Bellman-Ford', 'Floyd-Warshall', 'BFS'], `Quale algoritmo è il più adatto in questo caso?\n\n**${t.q}**`, t.w)
  },
}

const spCosts: Generator = {
  id: 'sp-costs',
  chapter: 14,
  name: 'Costi degli algoritmi sui grafi',
  level: 1,
  gen(r) {
    const t = r.pick([
      { q: 'Dijkstra con heap binario', a: 'O(m log n)' },
      { q: 'Dijkstra con array non ordinato', a: 'O(n²)' },
      { q: 'Bellman-Ford', a: 'O(nm)' },
      { q: 'Floyd-Warshall', a: 'Θ(n³)' },
      { q: 'BFS con liste di adiacenza', a: 'O(n + m)' },
      { q: 'Kruskal', a: 'O(m log n)' },
      { q: 'Prim con heap binario', a: 'O(m log n)' },
    ])
    return choice(r, t.a, ['O(m log n)', 'O(n²)', 'O(nm)', 'Θ(n³)', 'O(n + m)'], `Costo di **${t.q}** (n vertici, m archi)?`, `${t.q} costa ${t.a}.`)
  },
}

export const gens2: Generator[] = [heapifyEx, deleteMaxEx, heapsortSteps, heapIndex, isHeap, ufFind, ufHeight, ufCosts, hanoiEx, restoEx, knapsackEx, maxSubEx, levEx, seamEx, huffEx, sjfEx, fibCalls, technique, graphBasics, degreeEx, bfsEx, dfsEx, ccEx, mstWeight, kruskalOrder, primOrder, dijkstraEx, bfIter, fwEx, whichSP, spCosts]
export type { Exercise }

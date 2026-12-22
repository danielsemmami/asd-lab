import { algoById } from './chapters'
import { BUGS } from './bugs'
import type { Rng } from '../lib/types'

/* Pseudocodice del corso senza commenti ▷ e senza righe vuote. */
export function codeOf(algo: string): string[] {
  const a = algoById[algo]
  const p = typeof a.pseudo === 'function' ? a.pseudo(a.defaults) : a.pseudo
  return p.map((l) => l.split('▷')[0].trimEnd()).filter((l) => l.trim())
}

export interface Line {
  text: string
  indent: number
}

/** Righe di una funzione: intestazione fissa + corpo da ricomporre (gli "end …" si leggono dal rientro). */
export function bodyOf(algo: string, fn: string): { head: string; body: Line[] } {
  const lines = codeOf(algo)
  const at = lines.findIndex((l) => l.startsWith('function ') && l.includes(`${fn}(`))
  if (at < 0) throw new Error(`${algo}: funzione ${fn} non trovata`)
  const body: Line[] = []
  for (const l of lines.slice(at + 1)) {
    if (!/^\s/.test(l)) break
    if (/^\s*end\b/.test(l)) continue
    body.push({ text: l.trim(), indent: Math.max(0, (l.length - l.trimStart().length) / 2 - 1) })
  }
  return { head: lines[at], body }
}

/*
  Alcune righe consecutive si possono scambiare senza cambiare il risultato.
  `lines` sono frammenti di righe consecutive, `before` i vincoli rimasti (indici).
*/
export interface Free {
  lines: string[]
  before?: [number, number][]
}

export interface Puzzle {
  id: string
  algo: string
  fn: string
  name: string
  level: 1 | 2 | 3
  free?: Free[]
}

export const PUZZLES: Puzzle[] = [
  { id: 'preorder', algo: 'tree-visits', fn: 'Preorder', name: 'Visita in ordine anticipato', level: 1 },
  { id: 'fibric', algo: 'fibonacci', fn: 'FibRic', name: 'Fibonacci ricorsivo', level: 1 },
  { id: 'insertion', algo: 'insertion-sort', fn: 'InsertionSort', name: 'InsertionSort', level: 1 },
  { id: 'selection', algo: 'selection-sort', fn: 'SelectionSort', name: 'SelectionSort', level: 1 },
  { id: 'mergesort', algo: 'merge-sort', fn: 'MergeSort', name: 'MergeSort', level: 1, free: [{ lines: ['MergeSort(A, p, q)', 'MergeSort(A, q + 1, r)'] }] },
  { id: 'quicksort', algo: 'quick-sort', fn: 'QuickSort', name: 'QuickSort', level: 1, free: [{ lines: ['QuickSort(A, p, q − 1)', 'QuickSort(A, q + 1, r)'] }] },
  { id: 'heapsort', algo: 'heap-sort', fn: 'HeapSort', name: 'HeapSort', level: 1 },
  { id: 'heapify', algo: 'heapify', fn: 'Heapify', name: 'Heapify', level: 1, free: [{ lines: ['Heapify(S, n, 2 · i)', 'Heapify(S, n, 2 · i + 1)'] }] },
  { id: 'binsearch', algo: 'binary-search', fn: 'BinSearch', name: 'Ricerca binaria', level: 2 },
  { id: 'partition', algo: 'quick-sort', fn: 'Partition', name: 'Partition', level: 2, free: [{ lines: ['x = A[r]', 'i = p − 1'] }] },
  { id: 'fixheap', algo: 'heapify', fn: 'FixHeap', name: 'FixHeap', level: 2 },
  { id: 'bstsearch', algo: 'bst-search', fn: 'Search', name: 'Ricerca in un BST', level: 2 },
  { id: 'pred', algo: 'bst-search', fn: 'Predecessor', name: 'Predecessore in un BST', level: 2 },
  { id: 'balance', algo: 'avl', fn: 'Balance', name: 'Bilanciamento AVL', level: 2 },
  { id: 'hashins', algo: 'hash', fn: 'Insert', name: 'Inserimento con indirizzamento aperto', level: 2 },
  { id: 'hanoi', algo: 'hanoi', fn: 'Hanoi', name: 'Torre di Hanoi', level: 2 },
  { id: 'resto', algo: 'resto', fn: 'RestoGreedy', name: 'Resto greedy', level: 2, free: [{ lines: ['OrdinaDecrescente(T)', 'nm = 0, i = 1'] }, { lines: ['R = R − T[i]', 'nm = nm + 1'] }] },
  { id: 'sjf', algo: 'sjf', fn: 'ShortestJobFirst', name: 'Shortest Job First', level: 2, free: [{ lines: ['π = OrdinaIndiciCrescente(t)', 'att = 0', 'tot = 0'] }] },
  { id: 'maxsub', algo: 'max-subarray', fn: 'SottovettoreMax', name: 'Sottovettore di somma massima', level: 2, free: [{ lines: ['S[1] = V[1]', 'imax = 1'] }] },
  { id: 'imbianchino', algo: 'imbianchino', fn: 'MinBarattoli', name: 'Imbianchino', level: 2 },
  { id: 'zaino', algo: 'knapsack', fn: 'Zaino', name: 'Zaino 0/1', level: 3, free: [{ lines: ['V[i, j] = V[i − 1, j − p[i]] + v[i]', 'K[i, j] = true'] }] },
  {
    id: 'bfs',
    algo: 'bfs',
    fn: 'BFS',
    name: 'Visita in ampiezza',
    level: 3,
    free: [
      { lines: ['for each v ∈ V do v.mark = false', 'T = {s}', 'F = Queue', 'Enqueue(F, s)'], before: [[0, 3], [2, 3]] },
      { lines: ['v.mark = true', 'Enqueue(F, v)', 'v.parent = u; v.dist'] },
    ],
  },
  {
    id: 'dfs',
    algo: 'dfs',
    fn: 'DFS-Visit',
    name: 'Visita in profondità',
    level: 3,
    free: [
      { lines: ['u.mark = Gray', 'time = time + 1; u.dt = time'] },
      { lines: ['v.parent = u', 'DFS-Visit(v)'] },
      { lines: ['Visit(u)', 'time = time + 1; u.ft = time', 'u.mark = Black'] },
    ],
  },
  {
    id: 'kruskal',
    algo: 'kruskal',
    fn: 'Kruskal-MST',
    name: 'Kruskal',
    level: 3,
    free: [
      { lines: ['UnionFind UF', 'T = ∅', 'for i = 1 to G.numNodi() do UF.makeSet(i)', 'Sort(E, w)'], before: [[0, 2]] },
      { lines: ['Tu = UF.find(u)', 'Tv = UF.find(v)'] },
      { lines: ['T = T ∪ {{u, v}}', 'UF.union(Tu, Tv)'] },
    ],
  },
  { id: 'dijkstra', algo: 'dijkstra', fn: 'Dijkstra', name: 'Dijkstra', level: 3, free: [{ lines: ['DecreaseKey(Q, v, D[u] + w(u, v))', 'D[v] = D[u] + w(u, v); pred[v] = u'] }] },
  { id: 'bellman', algo: 'bellman-ford', fn: 'BellmanFord', name: 'Bellman-Ford', level: 3, free: [{ lines: ['D[v] = D[u] + w(u, v); pred[v] = u', 'modificato = true'] }] },
  { id: 'floyd', algo: 'floyd-warshall', fn: 'FloydWarshall2', name: 'Floyd-Warshall', level: 3, free: [{ lines: ['D[x, y] = D[x, k] + D[k, y]', 'next[x, y] = next[x, k]'] }, { lines: ['for x = 1 to n do', 'for y = 1 to n do'] }] },
]

export const puzzleById = Object.fromEntries(PUZZLES.map((p) => [p.id, p]))

/** Posizione iniziale di ogni gruppo scambiabile nel corpo (−1 se non si trova). */
export function freeStarts(p: Puzzle, body: Line[]): number[] {
  return (p.free ?? []).map((f) => {
    for (let s = 0; s + f.lines.length <= body.length; s++) if (f.lines.every((t, i) => body[s + i].text.startsWith(t))) return s
    return -1
  })
}

/**
 * Prima riga sbagliata (indice), oppure −1 se la ricostruzione è corretta.
 * Le righe si confrontano per testo; nei gruppi scambiabili vale ogni ordine
 * che rispetta i vincoli.
 */
export function firstError(p: Puzzle, body: Line[], got: string[]): number {
  const starts = freeStarts(p, body)
  let i = 0
  while (i < body.length) {
    const g = starts.indexOf(i)
    if (g >= 0) {
      const f = p.free![g]
      const left = f.lines.map((_, k) => body[i + k].text)
      const pos: number[] = left.map(() => -1)
      for (let k = 0; k < f.lines.length; k++) {
        const x = got[i + k]
        const which = left.findIndex((t, q) => pos[q] < 0 && t === x)
        if (which < 0) return i + k
        if ((f.before ?? []).some(([a, b]) => b === which && pos[a] < 0)) return i + k
        pos[which] = k
      }
      i += f.lines.length
      continue
    }
    if (got[i] !== body[i].text) return i
    i++
  }
  return got.length > body.length ? body.length : -1
}

export interface Piece {
  id: string
  text: string
  fake?: string // spiegazione, se la riga è un'intrusa
}

/** Tessere mescolate; dal livello 2 ci sono anche righe intruse prese dagli errori noti. */
export function makePieces(p: Puzzle, r: Rng, intruders: number): Piece[] {
  const { body } = bodyOf(p.algo, p.fn)
  const texts = new Set(body.map((l) => l.text))
  const real: Piece[] = body.map((l, i) => ({ id: `r${i}`, text: l.text }))
  const fakes = BUGS.filter((b) => b.algo === p.algo)
    .map((b) => {
      const src = body.find((l) => l.text.includes(b.ok))
      return src ? { text: src.text.replace(b.ok, b.ko), why: b.why } : null
    })
    .filter((x): x is { text: string; why: string } => !!x && !texts.has(x.text))
  const chosen = r.sample(fakes, intruders).map((f, i) => ({ id: `f${i}`, text: f.text, fake: f.why }))
  let out = r.shuffle([...real, ...chosen])
  // mai già in ordine
  for (let k = 0; k < 50 && firstError(p, body, out.filter((x) => !x.fake).map((x) => x.text)) < 0; k++) out = r.shuffle(out)
  return out
}

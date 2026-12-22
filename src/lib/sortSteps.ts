// Ordinamenti "strumentati": generatori che cedono il controllo a ogni operazione
// elementare (confronto o scrittura). Servono alla gara degli ordinamenti,
// al gioco "indovina l'algoritmo" e al grafico operazioni / n.

export interface SortStep {
  a: number[] // stato dell'array (copia)
  cmp?: [number, number]
  write?: number[]
  sorted?: number[] // indici già al loro posto definitivo
  pivot?: number
}

export type SortGen = (a: number[]) => Generator<SortStep, void, unknown>

export const SORTS: { id: string; name: string; gen: SortGen; color: string }[] = [
  { id: 'selection', name: 'SelectionSort', color: '#ff3d9a', gen: selection },
  { id: 'insertion', name: 'InsertionSort', color: '#0a6fd6', gen: insertion },
  { id: 'merge', name: 'MergeSort', color: '#00a35c', gen: merge },
  { id: 'quick', name: 'QuickSort', color: '#ff6a2b', gen: quick },
  { id: 'heap', name: 'HeapSort', color: '#7445e8', gen: heap },
  { id: 'counting', name: 'CountingSort', color: '#009aa1', gen: counting },
]

function* selection(a0: number[]): Generator<SortStep> {
  const a = [...a0]
  const n = a.length
  const done: number[] = []
  for (let i = 0; i < n - 1; i++) {
    let m = i
    for (let j = i + 1; j < n; j++) {
      yield { a, cmp: [m, j], sorted: done }
      if (a[j] < a[m]) m = j
    }
    ;[a[i], a[m]] = [a[m], a[i]]
    done.push(i)
    yield { a, write: [i, m], sorted: done }
  }
  yield { a, sorted: a.map((_, i) => i) }
}

function* insertion(a0: number[]): Generator<SortStep> {
  const a = [...a0]
  for (let i = 1; i < a.length; i++) {
    const x = a[i]
    let j = i - 1
    while (j >= 0) {
      yield { a, cmp: [j, j + 1] }
      if (a[j] <= x) break
      a[j + 1] = a[j]
      a[j] = x
      yield { a, write: [j, j + 1] }
      j--
    }
  }
  yield { a, sorted: a.map((_, i) => i) }
}

function* merge(a0: number[]): Generator<SortStep> {
  const a = [...a0]
  function* ms(p: number, r: number): Generator<SortStep> {
    if (p >= r) return
    const q = Math.floor((p + r) / 2)
    yield* ms(p, q)
    yield* ms(q + 1, r)
    const L = a.slice(p, q + 1)
    const R = a.slice(q + 1, r + 1)
    let i = 0
    let j = 0
    let k = p
    while (i < L.length && j < R.length) {
      yield { a, cmp: [p + i, q + 1 + j] }
      a[k++] = L[i] <= R[j] ? L[i++] : R[j++]
      yield { a, write: [k - 1] }
    }
    while (i < L.length) {
      a[k++] = L[i++]
      yield { a, write: [k - 1] }
    }
    while (j < R.length) {
      a[k++] = R[j++]
      yield { a, write: [k - 1] }
    }
  }
  yield* ms(0, a.length - 1)
  yield { a, sorted: a.map((_, i) => i) }
}

/** QuickSort con Partition di Lomuto (pivot = ultimo elemento, come nel corso). */
function* quick(a0: number[], pivotRule: PivotRule = 'last'): Generator<SortStep> {
  const a = [...a0]
  const done: number[] = []
  function* qs(p: number, r: number): Generator<SortStep> {
    if (p > r) return
    if (p === r) {
      done.push(p)
      return
    }
    const pi = choosePivot(a, p, r, pivotRule)
    ;[a[pi], a[r]] = [a[r], a[pi]]
    const x = a[r]
    let i = p - 1
    for (let j = p; j < r; j++) {
      yield { a, cmp: [j, r], pivot: r, sorted: done }
      if (a[j] <= x) {
        i++
        ;[a[i], a[j]] = [a[j], a[i]]
        yield { a, write: [i, j], pivot: r, sorted: done }
      }
    }
    ;[a[i + 1], a[r]] = [a[r], a[i + 1]]
    done.push(i + 1)
    yield { a, write: [i + 1, r], sorted: done }
    yield* qs(p, i)
    yield* qs(i + 2, r)
  }
  yield* qs(0, a.length - 1)
  yield { a, sorted: a.map((_, i) => i) }
}

export type PivotRule = 'last' | 'first' | 'middle' | 'median3' | 'random'
export function choosePivot(a: number[], p: number, r: number, rule: PivotRule): number {
  if (rule === 'first') return p
  if (rule === 'middle') return Math.floor((p + r) / 2)
  if (rule === 'random') return p + Math.floor(Math.random() * (r - p + 1))
  if (rule === 'median3') {
    const m = Math.floor((p + r) / 2)
    const t = [p, m, r].sort((x, y) => a[x] - a[y])
    return t[1]
  }
  return r
}

function* heap(a0: number[]): Generator<SortStep> {
  const a = [...a0]
  const n = a.length
  const done: number[] = []
  function* fix(i: number, size: number): Generator<SortStep> {
    for (;;) {
      const l = 2 * i + 1
      const r = l + 1
      let m = i
      if (l < size) {
        yield { a, cmp: [l, m], sorted: done }
        if (a[l] > a[m]) m = l
      }
      if (r < size) {
        yield { a, cmp: [r, m], sorted: done }
        if (a[r] > a[m]) m = r
      }
      if (m === i) return
      ;[a[i], a[m]] = [a[m], a[i]]
      yield { a, write: [i, m], sorted: done }
      i = m
    }
  }
  for (let i = Math.floor(n / 2) - 1; i >= 0; i--) yield* fix(i, n)
  for (let end = n - 1; end > 0; end--) {
    ;[a[0], a[end]] = [a[end], a[0]]
    done.push(end)
    yield { a, write: [0, end], sorted: done }
    yield* fix(0, end)
  }
  yield { a, sorted: a.map((_, i) => i) }
}

function* counting(a0: number[]): Generator<SortStep> {
  const a = [...a0]
  const max = Math.max(...a)
  const C = new Array(max + 1).fill(0)
  for (let i = 0; i < a.length; i++) {
    C[a[i]]++
    yield { a, cmp: [i, i] }
  }
  let k = 0
  for (let v = 0; v <= max; v++)
    while (C[v]-- > 0) {
      a[k++] = v
      yield { a, write: [k - 1] }
    }
  yield { a, sorted: a.map((_, i) => i) }
}

/** Conta confronti e scritture di un ordinamento su un input. */
export function countOps(gen: SortGen, a: number[]) {
  let cmp = 0
  let wr = 0
  for (const s of gen(a)) {
    if (s.cmp) cmp++
    if (s.write) wr++
  }
  return { cmp, wr, total: cmp + wr }
}

export function quickWith(rule: PivotRule): SortGen {
  return (a) => quick(a, rule)
}

export type InputShape = 'random' | 'sorted' | 'reversed' | 'few'
export function makeInput(n: number, shape: InputShape, rnd: () => number = Math.random): number[] {
  const base = Array.from({ length: n }, (_, i) => Math.round(((i + 1) / n) * 95) + 3)
  if (shape === 'sorted') return base
  if (shape === 'reversed') return base.reverse()
  if (shape === 'few') return Array.from({ length: n }, () => [15, 40, 65, 90][Math.floor(rnd() * 4)])
  const a = [...base]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

/** Raccoglie tutti i passi copiando lo stato: i generatori cedono riferimenti vivi. */
export function collect(gen: SortGen, a: number[]): SortStep[] {
  const out: SortStep[] = []
  for (const s of gen(a)) out.push({ ...s, a: [...s.a], sorted: s.sorted ? [...s.sorted] : undefined, cmp: s.cmp ? [s.cmp[0], s.cmp[1]] : undefined, write: s.write ? [...s.write] : undefined })
  return out
}

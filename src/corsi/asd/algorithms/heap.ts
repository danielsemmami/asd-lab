import type { Algorithm, Cell, Tone, TreeView, View } from '../../../lib/types'
import { ints } from '../../../lib/rng'
import { Rec, cellsClone, toCells, dati } from './common'

// Albero da array heap (1-based nel testo, 0-based qui). d = arietà.
export function heapTree(a: Cell[], size: number, d = 2, tm: Record<number, Tone> = {}, title?: string): TreeView {
  const nodes: TreeView['nodes'] = {}
  for (let i = 0; i < size; i++) {
    const ch: (string | null)[] = []
    for (let c = 1; c <= d; c++) {
      const j = d * i + c
      ch.push(j < size ? a[j].id : null)
    }
    nodes[a[i].id] = { id: a[i].id, label: a[i].v, children: ch, tone: tm[i], sub: String(i + 1) }
  }
  return { kind: 'tree', nodes, roots: size ? [a[0].id] : [], binary: d === 2, title, emptyText: 'Heap vuoto' }
}

const heapView = (a: Cell[], size: number, tm: Record<number, Tone> = {}, d = 2, ptr: { i: number; label: string }[] = []): View => {
  const at: Record<number, Tone> = { ...tm }
  for (let i = size; i < a.length; i++) if (!at[i]) at[i] = 'done'
  return {
    kind: 'stack',
    views: [heapTree(a, size, d, tm), { kind: 'array', title: 'Array heap', cells: cellsClone(a), tones: at, showIndex: true, pointers: ptr }],
  }
}

/* -------------------------- Heapify + FixHeap -------------------------- */
export const heapify: Algorithm = {
  id: 'heapify',
  name: 'Heapify e FixHeap',
  chapter: 8,
  important: true,
  blurb: 'Prende dei numeri in disordine e li sistema in una piramide con il più grande in cima. Ci riesce in tempo lineare.',
  pseudo: [
    'function FixHeap(Array S, Int c, Int i)',
    '  if 2 · i > c then return            ▷ i è una foglia',
    '  max = 2 · i                          ▷ figlio sinistro',
    '  if 2 · i + 1 ≤ c and S[2i] < S[2i + 1] then',
    '    max = 2 · i + 1',
    '  end if',
    '  if S[i] < S[max] then',
    '    Swap(S, i, max)',
    '    FixHeap(S, c, max)',
    '  end if',
    'function Heapify(Array S, Int n, Int i)',
    '  if i > n then return',
    '  Heapify(S, n, 2 · i)',
    '  Heapify(S, n, 2 · i + 1)',
    '  FixHeap(S, n, i)',
  ],
  fields: [{ key: 'A', label: 'Array S', type: 'numbers', maxLen: 15 }],
  defaults: { A: [4, 1, 3, 2, 16, 9, 10, 14, 8, 7] },
  random: (r) => ({ A: ints(r, r.int(7, 12), 1, 50) }),
  run({ A }) {
    const a = toCells(dati(A, [3, 1, 2]))
    const n = a.length
    const R = new Rec()
    let asks = 0
    R.push(heapView(a, n), 'Array arbitrario visto come albero quasi completo. I figli di i sono 2i e 2i+1.', 11)
    const fix = (c: number, i: number) => {
      if (2 * i + 1 >= c) {
        return
      }
      let max = 2 * i + 1
      if (max + 1 < c && (a[max].v as number) < (a[max + 1].v as number)) max++
      const willSwap = (a[i].v as number) < (a[max].v as number)
      const ask = asks < 6
      if (ask) asks++
      R.push(heapView(a, n, { [i]: 'active', [2 * i + 1]: 'compare', ...(2 * i + 2 < c ? { [2 * i + 2]: 'compare' } : {}) }), `FixHeap su ${a[i].v}, in posizione ${i + 1}. Lo confronto con i figli.`, 4, { i: i + 1, c }, ask ? {
        type: 'pick', target: 'node',
        prompt: `Con chi verrà scambiato ${a[i].v}? Se resta dov'è, tocca ${a[i].v} stesso.`,
        answer: [willSwap ? a[max].id : a[i].id],
        hint: 'Si scambia con il figlio MAGGIORE, solo se è più grande del padre.',
      } : undefined)
      if (willSwap) {
        const t = a[i]
        a[i] = a[max]
        a[max] = t
        R.push(heapView(a, n, { [i]: 'swap', [max]: 'swap' }), `Li scambio. ${a[i].v} sale e ${a[max].v} scende in posizione ${max + 1}.`, 8)
        fix(c, max)
      } else R.push(heapView(a, n, { [i]: 'done' }), `${a[i].v} è ≥ dei suoi figli, quindi qui è tutto a posto.`, 7)
    }
    const hp = (i: number) => {
      if (i >= n) return
      hp(2 * i + 1)
      hp(2 * i + 2)
      if (2 * i + 1 < n) fix(n, i)
    }
    hp(0)
    R.push(heapView(a, n, { 0: 'done' }), `Il max-heap è pronto e il massimo ${a[0].v} è in radice. È costato Θ(n).`, 15)
    return R.frames
  },
  costs: [
    { op: 'FixHeap', best: 'O(1)', worst: 'O(log n)' },
    { op: 'Heapify', worst: 'Θ(n)', note: 'T(n) = 2T(n/2) + O(log n)' },
    { op: 'FindMax', worst: 'O(1)' },
    { op: 'DeleteMax', worst: 'O(log n)' },
  ],
  explain: `## Max-heap
Albero binario **quasi completo** (tutti i livelli pieni tranne l'ultimo, riempito da sinistra) in cui ogni nodo è **≥ dei figli**. Si tiene in un array, con la radice in \`S[1]\`, i figli di \`i\` in \`2i\` e \`2i+1\` e il padre in \`⌊i/2⌋\`.

## FixHeap
Se la radice viola la proprietà ma i due sottoalberi sono heap, la si fa **scendere** scambiandola col **figlio maggiore** finché serve. Costa \`O(h) = O(log n)\`.

## Heapify
È ricorsiva. Prima rende heap i due sottoalberi, poi chiama FixHeap sulla radice.
La ricorrenza è \`T(n) = 2T(n/2) + O(log n)\`. Con il Master Theorem \`α = 1 > β\`, perché log n cresce meno di n^ε, quindi il costo è **\`Θ(n)\`** e non \`n log n\`.

## Negli esercizi
Quando devi applicare Heapify a mano, procedi dai nodi interni più in basso (da \`⌊n/2⌋\` a 1) facendo FixHeap. Il risultato è lo stesso della versione ricorsiva, che visita i sottoalberi in post-ordine.`,
}

/* ------------------------------- HeapSort ------------------------------- */
export const heapSort: Algorithm = {
  id: 'heap-sort',
  name: 'HeapSort',
  chapter: 8,
  important: true,
  blurb: 'Costruisce una piramide con il massimo in cima, lo mette in fondo alla fila e rimette a posto la piramide. Poi ricomincia con i numeri rimasti.',
  pseudo: [
    'function HeapSort(Array S)',
    '  Heapify(S, S.length, 1)',
    '  for c = S.length, …, 2 do',
    '    k = FindMax(S)           ▷ S[1]',
    '    DeleteMax(S, c)          ▷ S[1] = S[c]; FixHeap(S, c − 1, 1)',
    '    S[c] = k',
    '  end for',
  ],
  fields: [{ key: 'A', label: 'Array S', type: 'numbers', maxLen: 12 }],
  defaults: { A: [16, 14, 10, 8, 7, 9, 3, 2, 4, 1] },
  random: (r) => ({ A: ints(r, r.int(6, 10), 1, 50) }),
  run({ A }) {
    const a = toCells(dati(A, [3, 1, 2]))
    const n = a.length
    const R = new Rec()
    const fix = (c: number, i: number, quiet = false) => {
      for (;;) {
        let max = 2 * i + 1
        if (max >= c) return
        if (max + 1 < c && (a[max].v as number) < (a[max + 1].v as number)) max++
        if ((a[i].v as number) >= (a[max].v as number)) return
        const t = a[i]
        a[i] = a[max]
        a[max] = t
        if (!quiet) R.push(heapView(a, c, { [i]: 'swap', [max]: 'swap' }), `Con FixHeap ${a[max].v} scende e ${a[i].v} sale.`, 5)
        i = max
      }
    }
    for (let i = Math.floor(n / 2) - 1; i >= 0; i--) fix(n, i, true)
    R.push(heapView(a, n, { 0: 'active' }), 'Dopo Heapify abbiamo un max-heap.', 2)
    let asks = 0
    for (let c = n; c >= 2; c--) {
      const k = a[0]
      const ask = asks < 4
      if (ask) asks++
      // stato dopo il passo per la domanda
      const sim = a.map((x) => x.v as number)
      {
        sim[0] = sim[c - 1]
        let i = 0
        for (;;) {
          let m = 2 * i + 1
          if (m >= c - 1) break
          if (m + 1 < c - 1 && sim[m] < sim[m + 1]) m++
          if (sim[i] >= sim[m]) break
          ;[sim[i], sim[m]] = [sim[m], sim[i]]
          i = m
        }
      }
      R.push(heapView(a, c, { 0: 'active', [c - 1]: 'compare' }), `Con c = ${c} il massimo ${k.v} va in S[${c}], e ${a[c - 1].v}, che stava lì, va in radice.`, 4, { c }, ask ? { type: 'number', prompt: `Dopo DeleteMax e FixHeap, quale valore sarà la nuova radice S[1]?`, answer: sim[0], hint: 'È il massimo tra gli elementi rimasti nell’heap.' } : undefined)
      a[0] = a[c - 1]
      a[c - 1] = k
      R.push(heapView(a, c - 1, { [c - 1]: 'done', 0: 'swap' }), `${k.v} è al suo posto definitivo. Ripristino l'heap su S[1..${c - 1}].`, 5, { c })
      fix(c - 1, 0)
    }
    R.push(heapView(a, 0), 'Array ordinato in Θ(n log n), in place.', 7)
    return R.frames
  },
  costs: [{ op: 'HeapSort', best: 'Θ(n log n)', avg: 'Θ(n log n)', worst: 'Θ(n log n)', note: 'non stabile, in place' }],
  explain: `## Idea
1. Con **Heapify** costruisci un max-heap, in \`Θ(n)\`.
2. Per \`c = n … 2\` il massimo è in \`S[1]\`. Lo metti in fondo, in \`S[c]\`, riduci l'heap a \`c−1\` elementi e lo ripari con **FixHeap** in \`O(log n)\`.

## Costo
\`Θ(n) + (n−1)·O(log n) = O(n log n)\`, **in place** come SelectionSort ma con la ricerca del massimo in \`O(log n)\` invece di \`O(n)\`.

## Proprietà
- Non stabile.
- La parte finale dell'array (verde) è ordinata e definitiva, come nel SelectionSort al contrario.`,
}

/* -------------------------------- d-heap -------------------------------- */
export const dHeap: Algorithm = {
  id: 'd-heap',
  name: 'd-heap (coda di priorità min)',
  chapter: 8,
  blurb: 'Una fila in cui passa sempre chi ha il numero più piccolo. Chi arriva risale con MuoviAlto, e quando il primo esce la fila si sistema con MuoviBasso.',
  pseudo: [
    'function MuoviAlto(Node v)',
    '  while v ≠ T.root and v.key < v.parent.key do',
    '    Swap(v, v.parent)',
    '    v = v.parent',
    '  end while',
    'function MuoviBasso(Node v)',
    '  while True do',
    '    if HasNoChildren(v) then return',
    '    u = MinChild(v)',
    '    if u.key < v.key then Swap(u, v); v = u',
    '    else return',
    '  end while',
  ],
  fields: [
    { key: 'd', label: 'd (numero di figli)', type: 'select', options: [{ value: '2', label: '2' }, { value: '3', label: '3' }, { value: '4', label: '4' }] },
    { key: 'keys', label: 'Chiavi da inserire', type: 'numbers', maxLen: 13 },
    { key: 'dm', label: 'Quante deleteMin dopo', type: 'number', min: 0, max: 5 },
  ],
  defaults: { d: '3', keys: [20, 15, 30, 7, 9, 2, 25, 11, 4], dm: 2 },
  random: (r) => ({ d: r.pick(['2', '3', '4']), keys: ints(r, r.int(7, 11), 1, 60), dm: r.int(1, 3) }),
  run({ d, keys, dm }) {
    const D = Number(d) || 2
    const a: Cell[] = []
    const R = new Rec()
    let id = 0
    let asks = 0
    const parent = (i: number) => Math.floor((i - 1) / D)
    R.push(heapView(a, 0, {}, D), `Il ${D}-heap è vuoto. Con indici da 1, il padre di i è ⌈(i−1)/d⌉ e i suoi figli vanno da d(i−1)+2 a di+1.`, 1)
    for (const k of dati(keys, [3, 1])) {
      a.push({ id: `h${id++}`, v: k })
      let i = a.length - 1
      let final = i
      while (final > 0 && (a[parent(final)].v as number) > k) final = parent(final)
      const ask = asks < 4 && i > 0
      if (ask) asks++
      R.push(heapView(a, a.length, { [i]: 'active' }, D), `insert(${k}) lo aggiunge in fondo, in posizione ${i + 1}.`, 1, { k }, ask ? { type: 'number', prompt: `In quale posizione dell'array (da 1) si fermerà ${k} dopo MuoviAlto?`, answer: final + 1, hint: 'Risale finché il padre è più piccolo.' } : undefined)
      while (i > 0 && (a[parent(i)].v as number) > (a[i].v as number)) {
        const p = parent(i)
        ;[a[i], a[p]] = [a[p], a[i]]
        R.push(heapView(a, a.length, { [p]: 'swap', [i]: 'swap' }, D), `${k} è più piccolo del padre, quindi sale.`, 3)
        i = p
      }
    }
    for (let t = 0; t < Math.min(Number(dm) || 0, a.length); t++) {
      const m = a[0]
      R.push(heapView(a, a.length, { 0: 'active' }, D), `Con deleteMin esce il minimo ${m.v}. L’ultimo elemento va in radice.`, 6)
      const last = a.pop()!
      if (!a.length) break
      a[0] = last
      let i = 0
      for (;;) {
        let best = -1
        for (let c = 1; c <= D; c++) {
          const j = D * i + c
          if (j < a.length && (best < 0 || (a[j].v as number) < (a[best].v as number))) best = j
        }
        if (best < 0) break
        if ((a[best].v as number) < (a[i].v as number)) {
          ;[a[i], a[best]] = [a[best], a[i]]
          R.push(heapView(a, a.length, { [i]: 'swap', [best]: 'swap' }, D), `MuoviBasso lo scambia con il figlio minimo ${a[i].v}.`, 10)
          i = best
        } else break
      }
      R.push(heapView(a, a.length, {}, D), `Rimosso ${m.v}.`, 11)
    }
    return R.frames
  },
  costs: [
    { op: 'findMin', worst: 'O(1)' },
    { op: 'insert / decreaseKey', worst: 'O(log_d n)', note: 'MuoviAlto' },
    { op: 'deleteMin / increaseKey', worst: 'O(d log_d n)', note: 'MuoviBasso fa d confronti per livello' },
  ],
  explain: `## d-heap
È uno heap in cui ogni nodo può avere **fino a d figli** e non solo due. L'albero è completo fino al penultimo livello e, dato che è un **min-heap**, ogni padre è ≤ dei figli. L'altezza è \`Θ(log_d n)\`.

## Operazioni
- Con **insert** e **decreaseKey** il nodo può solo diventare più piccolo del padre, quindi basta **MuoviAlto**, in \`O(log_d n)\`.
- Con **deleteMin** l'ultimo elemento va al posto della radice, con **increaseKey** il nodo diventa più grande. In tutti e due i casi serve **MuoviBasso**, che a ogni livello cerca il minimo tra d figli, in \`O(d log_d n)\`.

## Quanto conviene grande d
Con d grande l'albero è più basso, quindi le insert sono più veloci ma le deleteMin costano di più. Conviene in Dijkstra/Prim quando ci sono molte \`decreaseKey\`.`,
}

export const heapAlgorithms = [heapify, heapSort, dHeap]

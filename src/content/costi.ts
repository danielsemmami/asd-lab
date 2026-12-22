/*
  Operazioni del corso con il loro costo, per la tombola e il testa a testa.
  Le classi sono in ordine di crescita quando sono confrontabili.
*/
export type CostId = '1' | 'logn' | 'logd' | 'dlogd' | 'n' | 'nlogn' | 'kar' | 'n2' | 'n3' | '2n' | 'nm' | 'mlogn' | 'nxm' | 'nk' | 'nP'

export const COST_TEX: Record<CostId, string> = {
  '1': '1',
  logn: '\\log n',
  logd: '\\log_d n',
  dlogd: 'd\\log_d n',
  n: 'n',
  nlogn: 'n\\log n',
  kar: 'n^{\\log_2 3}',
  n2: 'n^2',
  n3: 'n^3',
  '2n': '2^n',
  nm: 'n+m',
  mlogn: 'm\\log n',
  nxm: 'n\\cdot m',
  nk: 'n+k',
  nP: 'n\\cdot P',
}
export const COST_IDS = Object.keys(COST_TEX) as CostId[]

export interface CostOp {
  t: string // testo con $TeX$
  c: CostId
  ch: number
}
const o = (ch: number, c: CostId, ...ts: string[]): CostOp[] => ts.map((t) => ({ t, c, ch }))

export const COST_OPS: CostOp[] = [
  ...o(4, '1', 'Leggere $A[i]$ in un array', 'Push su una pila fatta con una lista', 'Dequeue da una coda circolare', 'Inserire in testa a una lista'),
  ...o(6, '1', 'Una rotazione in un AVL'),
  ...o(8, '1', 'Trovare il massimo di un max-heap'),
  ...o(9, '1', '~find~ con QuickFind', '~union~ di due radici con QuickUnion'),
  ...o(11, '1', 'Sapere se $(u, v)$ è un arco, con la matrice'),

  ...o(2, 'logn', '$T(n) = T(n/2) + 1$', 'Ricerca binaria, caso pessimo'),
  ...o(6, 'logn', 'Cercare una chiave in un AVL', 'Inserire una chiave in un AVL'),
  ...o(8, 'logn', 'FixHeap sulla radice di un heap binario'),
  ...o(9, 'logn', '~find~ con QuickUnion ed euristica sul rango', '~union~ ammortizzata con QuickFind ed euristica sul peso'),

  ...o(8, 'logd', '~insert~ in un d-heap', '~decreaseKey~ in un d-heap', 'Altezza di un d-heap'),
  ...o(8, 'dlogd', '~deleteMin~ in un d-heap', '~increaseKey~ in un d-heap'),

  ...o(2, 'n', '$T(n) = 2T(n/2) + 1$', '$T(n) = T(n/2) + n$'),
  ...o(3, 'n', 'Una chiamata a Merge su $n$ elementi', 'Una chiamata a Partition su $n$ elementi', 'InsertionSort su un array già ordinato'),
  ...o(5, 'n', 'Cercare in un BST degenere', 'Visita in-ordine di un albero binario'),
  ...o(7, 'n', 'Cercare in una tabella hash, caso pessimo'),
  ...o(8, 'n', 'Heapify: costruire un heap da un array'),
  ...o(9, 'n', '~find~ con QuickUnion senza euristiche'),
  ...o(10, 'n', 'Sottovettore massimo con la programmazione dinamica', 'Fibonacci tenendo i valori già calcolati'),

  ...o(2, 'nlogn', '$T(n) = 2T(n/2) + n$'),
  ...o(3, 'nlogn', 'MergeSort, in ogni caso', 'QuickSort, caso medio', 'Minimo di confronti per ordinare, caso pessimo'),
  ...o(8, 'nlogn', 'HeapSort, caso pessimo'),
  ...o(10, 'nlogn', 'Codice di Huffman per $n$ caratteri', 'Sottovettore massimo con divide-et-impera'),

  ...o(2, 'kar', '$T(n) = 3T(n/2) + n$'),
  ...o(10, 'kar', 'Karatsuba su numeri di $n$ cifre'),

  ...o(2, 'n2', '$T(n) = T(n-1) + n$', '$T(n) = 4T(n/2) + n$', '$T(n) = 2T(n/2) + n^2$'),
  ...o(3, 'n2', 'SelectionSort, in ogni caso', 'QuickSort, caso pessimo', 'InsertionSort su un array al contrario'),
  ...o(10, 'n2', 'Levenshtein tra due parole di $n$ lettere'),
  ...o(11, 'n2', 'Spazio di una matrice di adiacenza'),
  ...o(12, 'n2', 'BFS con la matrice di adiacenza'),

  ...o(2, 'n3', '$T(n) = 8T(n/2) + n^2$'),
  ...o(14, 'n3', 'Floyd-Warshall'),

  ...o(2, '2n', '$T(n) = 2T(n-1) + 1$'),
  ...o(10, '2n', 'Torre di Hanoi con $n$ dischi', 'Quanti sottoinsiemi hanno $n$ oggetti'),

  ...o(11, 'nm', 'Spazio delle liste di adiacenza'),
  ...o(12, 'nm', 'BFS con le liste di adiacenza', 'DFS con le liste di adiacenza', 'Componenti connesse di un grafo non orientato'),

  ...o(13, 'mlogn', 'Kruskal con Union-Find', 'Prim con uno heap'),
  ...o(14, 'mlogn', 'Dijkstra con uno heap, $m \\ge n$'),

  ...o(14, 'nxm', 'Bellman-Ford', 'Rilassare tutti gli archi per $n - 1$ volte'),
  ...o(3, 'nk', 'CountingSort con chiavi tra $1$ e $k$', 'Spazio usato da CountingSort'),
  ...o(10, 'nP', 'Zaino 0/1 con capacità $P$', 'Celle della tabella dello zaino'),
]

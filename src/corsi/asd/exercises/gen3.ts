// Terza batteria di generatori: argomenti nuovi
// (array circolare, liste, alberi di Fibonacci, DELETED nell'indirizzamento aperto,
// d-heap, SCC, regola del taglio, cicli negativi, ...) e varianti cliccabili.
import { adj, graphView, randomGraph, toGraph, type G } from '../algorithms/graphs'
import { probeSeq } from '../algorithms/hash'
import { heapTree } from '../algorithms/heap'
import { toCells } from '../algorithms/common'
import { BST, avlInsert, bf, recomputeHeights, snapshot, type BNode } from '../algorithms/trees'
import { UF, randomOps, opsToString, type UFKind } from '../algorithms/unionfind'
import { distinctInts } from '../../../lib/rng'
import type { Rng } from '../../../lib/types'
import { choice, seq, type Exercise, type Generator } from '../../../exercises/types'

const TF = ['Vero', 'Falso']
const tf = (r: Rng, truth: boolean, prompt: string, explain: string, view?: Exercise['view']): Exercise => {
  void r
  return { prompt, view, kind: 'choice', options: TF, answer: truth ? 0 : 1, explain }
}

/* ================================================================ cap. 1 */
const STATEMENTS: [string, boolean, string][] = [
  ['n² = O(n³)', true, 'O è un limite superiore, e n² cresce più lentamente di n³.'],
  ['2ⁿ⁺¹ = O(2ⁿ)', true, '2ⁿ⁺¹ = 2·2ⁿ, cambia solo una costante moltiplicativa.'],
  ['2²ⁿ = O(2ⁿ)', false, '2²ⁿ = 4ⁿ e 4ⁿ/2ⁿ = 2ⁿ → ∞, quindi non basta nessuna costante.'],
  ['n log n = Ω(n)', true, 'n log n ≥ n per n ≥ 2, quindi è un limite inferiore valido.'],
  ['log(n!) = Θ(n log n)', true, 'Per l’approssimazione di Stirling log(n!) ≈ n log n − n.'],
  ['n = o(n)', false, 'o richiede f/g → 0, ma n/n = 1.'],
  ['√n = O(log n)', false, 'Ogni potenza positiva di n batte qualsiasi logaritmo.'],
  ['3ⁿ = O(2ⁿ)', false, '(3/2)ⁿ → ∞, quindi basi diverse danno ordini diversi.'],
  ['√n = ω(log n)', true, 'lim √n / log n = ∞.'],
  ['n² + 1000n = Θ(n²)', true, 'Il termine di grado inferiore si ignora.'],
  ['log₂ n = Θ(log₁₀ n)', true, 'Cambiare base moltiplica per la costante log₂ 10.'],
  ['n! = O(nⁿ)', true, 'n! è prodotto di n fattori tutti ≤ n.'],
  ['nⁿ = O(n!)', false, 'nⁿ / n! → ∞.'],
  ['n³ = Ω(n² log n)', true, 'n³ / (n² log n) = n / log n → ∞.'],
  ['100 = Θ(1)', true, 'Ogni costante è Θ(1).'],
  ['n log n = O(n^1.1)', true, 'n^0.1 batte log n per n abbastanza grande.'],
  ['2^(log₂ n) = Θ(n)', true, '2^(log₂ n) = n.'],
  ['n / log n = Ω(n)', false, '(n / log n) / n = 1/log n → 0.'],
]

const bigOTF: Generator = {
  id: 'big-o-tf',
  chapter: 1,
  name: 'Vero o falso sulla notazione asintotica',
  level: 1,
  gen(r) {
    const [s, t, why] = r.pick(STATEMENTS)
    return tf(r, t, `Vero o falso? \`${s}\``, why)
  },
}

const LOOPS: { code: (n: number) => string; count: (n: number) => number }[] = [
  { code: (n) => `for i = 1 to ${n} do\n  for j = i to ${n} do\n    x = x + 1`, count: (n) => (n * (n + 1)) / 2 },
  { code: (n) => `for i = 1 to ${n} do\n  for j = 1 to i − 1 do\n    x = x + 1`, count: (n) => (n * (n - 1)) / 2 },
  {
    code: (n) => `i = 1\nwhile i < ${n} do\n  x = x + 1\n  i = 2 · i`,
    count: (n) => {
      let c = 0
      for (let i = 1; i < n; i *= 2) c++
      return c
    },
  },
  {
    code: (n) => `for i = 1 to ${n} do\n  j = ${n}\n  while j > 1 do\n    x = x + 1\n    j = ⌊j / 2⌋`,
    count: (n) => {
      let c = 0
      for (let j = n; j > 1; j = Math.floor(j / 2)) c++
      return c * n
    },
  },
  {
    code: (n) => `for i = 1 to ${n} step 3 do\n  x = x + 1`,
    count: (n) => Math.ceil(n / 3),
  },
  {
    code: (n) => `for i = 1 to ${n} do\n  for j = 1 to ${n} do\n    if j ≤ i then\n      x = x + 1`,
    count: (n) => (n * (n + 1)) / 2,
  },
]

const loopCount: Generator = {
  id: 'loop-count',
  chapter: 1,
  name: 'Conta le esecuzioni di x = x + 1',
  level: 2,
  gen(r) {
    const L = r.pick(LOOPS)
    const n = r.int(5, 16)
    const c = L.count(n)
    return { prompt: `Quante volte si esegue l'istruzione \`x = x + 1\`?\n\n\`\`\`\n${L.code(n)}\n\`\`\``, kind: 'number', answer: c, explain: `Contando le iterazioni esatte si ottiene **${c}**. In generale il codice ha lo stesso ordine di crescita della formula chiusa che lo descrive.` }
  },
}

/* ================================================================ cap. 2 */
const recLeaves: Generator = {
  id: 'rec-leaves',
  chapter: 2,
  name: 'Albero di ricorsione, livelli e foglie',
  level: 2,
  gen(r) {
    const a = r.int(2, 4)
    const b = r.pick([2, 3])
    const k = r.int(2, 4)
    const n = b ** k
    if (r.next() < 0.5) return { prompt: `\`T(n) = ${a}T(n/${b}) + n\`, con \`T(1)\` caso base. Per \`n = ${n}\`, quante **foglie** ha l'albero di ricorsione?`, kind: 'number', answer: a ** k, explain: `Ogni livello moltiplica le chiamate per a = ${a} e divide n per b = ${b}. Si arriva a 1 dopo log_${b} ${n} = ${k} livelli, quindi le foglie sono ${a}^${k} = **${a ** k}**.` }
    return { prompt: `\`T(n) = ${a}T(n/${b}) + 1\`. Per \`n = ${n}\`, quanti **livelli** ha l'albero di ricorsione (radice compresa)?`, kind: 'number', answer: k + 1, explain: `n si divide per ${b} a ogni livello. Da ${n} a 1 servono ${k} divisioni, quindi i livelli sono ${k} + 1 = **${k + 1}**.` }
  },
}

const recValue: Generator = {
  id: 'rec-value',
  chapter: 2,
  name: 'Calcola la ricorrenza a mano',
  level: 2,
  gen(r) {
    const a = r.int(1, 3)
    const b = 2
    const c = r.pick([0, 1])
    const k = r.int(2, 4)
    const n = b ** k
    const T = (m: number): number => (m <= 1 ? 1 : a * T(m / b) + (c ? m : 1))
    const f = c ? 'n' : '1'
    return { prompt: `Con \`T(1) = 1\` e \`T(n) = ${a === 1 ? '' : a}T(n/2) + ${f}\`, quanto vale **T(${n})**?`, kind: 'number', answer: T(n), explain: `Sviluppando si ha ${Array.from({ length: k + 1 }, (_, i) => `T(${2 ** i}) = ${T(2 ** i)}`).join(', ')}. Quindi T(${n}) = **${T(n)}**.` }
  },
}

/* ================================================================ cap. 3 */
const insertionK: Generator = {
  id: 'insertion-k',
  chapter: 3,
  name: 'InsertionSort dopo k iterazioni',
  level: 1,
  algo: 'insertion-sort',
  gen(r) {
    const a = distinctInts(r, r.int(6, 8), 1, 40)
    const k = r.int(2, a.length - 2)
    const b = [...a]
    for (let i = 1; i <= k; i++) {
      const x = b[i]
      let j = i - 1
      while (j >= 0 && b[j] > x) {
        b[j + 1] = b[j]
        j--
      }
      b[j + 1] = x
    }
    return { prompt: `Esegui le prime **${k}** iterazioni del ciclo esterno di InsertionSort (i = 2, …, ${k + 1}) e scrivi l'array.`, view: { kind: 'array', cells: toCells(a) }, kind: 'sequence', answer: b, explain: `Dopo ${k} iterazioni le prime ${k + 1} posizioni sono ordinate tra loro e il resto è intatto. Viene ${seq(b)}.` }
  },
}

const inversions: Generator = {
  id: 'insertion-shifts',
  chapter: 3,
  name: 'Spostamenti di InsertionSort (inversioni)',
  level: 2,
  algo: 'insertion-sort',
  gen(r) {
    const a = distinctInts(r, r.int(5, 7), 1, 30)
    let inv = 0
    for (let i = 0; i < a.length; i++) for (let j = i + 1; j < a.length; j++) if (a[i] > a[j]) inv++
    return { prompt: `Quante volte InsertionSort sposta un elemento di una posizione a destra (\`A[j+1] = A[j]\`) per ordinare questo array?`, view: { kind: 'array', cells: toCells(a) }, kind: 'number', answer: inv, explain: `Ogni spostamento elimina esattamente un'**inversione** (coppia i < j con A[i] > A[j]). Le inversioni sono **${inv}**. Per questo il caso ottimo (array ordinato, 0 inversioni) è Θ(n) e il pessimo Θ(n²).` }
  },
}

const mergePairs: Generator = {
  id: 'merge-pairs',
  chapter: 3,
  name: 'MergeSort, dopo i merge di coppie',
  level: 1,
  algo: 'merge-sort',
  gen(r) {
    const a = distinctInts(r, 8, 1, 50)
    const level = r.pick([2, 4])
    const b: number[] = []
    for (let i = 0; i < 8; i += level) b.push(...a.slice(i, i + level).sort((x, y) => x - y))
    return { prompt: `MergeSort sta ordinando 8 elementi. Scrivi l'array quando tutti i merge che producono blocchi ordinati di **${level}** elementi sono finiti e nessuno più grande è ancora partito.`, view: { kind: 'array', cells: toCells(a) }, kind: 'sequence', answer: b, explain: `Ogni blocco di ${level} elementi vicini è ordinato, ma i blocchi non sono ancora stati fusi tra loro. Viene ${seq(b)}.` }
  },
}

const quickCalls: Generator = {
  id: 'quick-calls',
  chapter: 3,
  name: 'QuickSort, quante chiamate a Partition',
  level: 3,
  algo: 'quick-sort',
  gen(r) {
    const a = distinctInts(r, r.int(5, 7), 1, 40)
    if (r.next() < 0.35) a.sort((x, y) => x - y)
    let calls = 0
    let depth = 0
    const b = [...a]
    const qs = (p: number, q: number, d: number) => {
      if (p >= q) return
      calls++
      depth = Math.max(depth, d)
      const x = b[q]
      let i = p - 1
      for (let j = p; j < q; j++)
        if (b[j] <= x) {
          i++
          ;[b[i], b[j]] = [b[j], b[i]]
        }
      ;[b[i + 1], b[q]] = [b[q], b[i + 1]]
      qs(p, i, d + 1)
      qs(i + 2, q, d + 1)
    }
    qs(0, a.length - 1, 1)
    return { prompt: `QuickSort usa la Partition di Lomuto, con l'ultimo elemento come pivot. Quante volte si chiama **Partition** su questo array? Le chiamate con p ≥ r non la usano.`, view: { kind: 'array', cells: toCells(a) }, kind: 'number', answer: calls, explain: `Simulando le chiamate ricorsive, Partition viene eseguita **${calls}** volte (profondità massima ${depth}).${[...a].sort((x, y) => x - y).join() === a.join() ? ' L’array è già ordinato, quindi il pivot finisce sempre in fondo e le partizioni sono sbilanciate. È il caso pessimo Θ(n²).' : ''}` }
  },
}

const SORT_PROPS: [string, boolean, boolean][] = [
  ['SelectionSort', false, true],
  ['InsertionSort', true, true],
  ['MergeSort', true, false],
  ['QuickSort', false, true],
  ['CountingSort classico (non per chiavi)', false, false],
  ['RadixSort', true, false],
  ['HeapSort', false, true],
]
const stableInPlace: Generator = {
  id: 'stable-inplace',
  chapter: 3,
  name: 'Stabile? In loco?',
  level: 1,
  gen(r) {
    const askStable = r.next() < 0.5
    const yes = SORT_PROPS.filter((x) => (askStable ? x[1] : x[2])).map((x) => x[0])
    const no = SORT_PROPS.filter((x) => !(askStable ? x[1] : x[2])).map((x) => x[0])
    const wantNo = r.next() < 0.5
    const correct = r.pick(wantNo ? no : yes)
    const distract = r.sample(wantNo ? yes : no, 3)
    const what = askStable ? 'stabile' : 'in loco (in place)'
    return choice(r, correct, distract, `Quale di questi algoritmi ${wantNo ? '**non** è' : 'è'} ${what}?`, `Sono stabili InsertionSort, MergeSort e RadixSort (tra i CountingSort lo è quello per chiavi, non la versione base). Lavorano in loco SelectionSort, InsertionSort, QuickSort e HeapSort. La risposta giusta è **${correct}**.`)
  },
}

/* ================================================================ cap. 4 */
const circularQueue: Generator = {
  id: 'circular-queue',
  chapter: 4,
  name: 'Coda su array circolare, head e tail',
  level: 2,
  gen(r) {
    const L = r.int(5, 7)
    let head = 1
    let tail = 1
    let size = 0
    const ops: string[] = []
    let v = 10
    for (let k = 0; k < r.int(7, 11); k++) {
      if ((r.next() < 0.6 && size < L) || size === 0) {
        ops.push(`enqueue(${v++})`)
        tail = (tail % L) + 1
        size++
      } else {
        ops.push('dequeue()')
        head = (head % L) + 1
        size--
      }
    }
    return { prompt: `Una coda sta in un array circolare di lunghezza **${L}**, con indici 1..${L}, e all'inizio head = tail = 1. Dopo le operazioni\n\n\`${ops.join(', ')}\`\n\nscrivi **head, tail** separati da virgola.`, kind: 'sequence', answer: [head, tail], placeholder: 'es. 3, 6', explain: `Ogni enqueue fa tail = (tail % ${L}) + 1, ogni dequeue fa head = (head % ${L}) + 1. Alla fine head = **${head}**, tail = **${tail}**, size = ${size}.` }
  },
}

const LIST_COSTS: [string, string][] = [
  ['search in una lista concatenata semplice', 'Θ(n)'],
  ['insert (in testa) in una lista concatenata semplice', 'O(1)'],
  ['append (in coda) in una lista concatenata semplice', 'Θ(n)'],
  ['append in una lista circolare', 'O(1)'],
  ['append in una lista con puntatori a testa e coda', 'O(1)'],
  ['delete di un dato in una lista doppiamente concatenata', 'Θ(n)'],
  ['insert (in testa) in una lista doppiamente concatenata', 'O(1)'],
  ['search in una lista con puntatori a testa e coda', 'Θ(n)'],
]
const listCosts: Generator = {
  id: 'list-costs',
  chapter: 4,
  name: 'Costi delle liste',
  level: 1,
  gen(r) {
    const [op, c] = r.pick(LIST_COSTS)
    return choice(r, c, ['Θ(n)', 'O(1)', 'Θ(log n)', 'Θ(n²)'], `Qual è il costo (caso pessimo) di **${op}**?`, `Search e delete costano sempre Θ(n), perché prima bisogna trovare il nodo. Insert in testa costa O(1). Append costa O(1) solo se si raggiunge la coda in tempo costante, cioè con una lista circolare o con un puntatore alla coda. La risposta giusta è **${c}**.`)
  },
}

/* ================================================================ cap. 5 */
function buildBST(keys: number[]) {
  const T = new BST()
  keys.forEach((k) => T.insert(k))
  recomputeHeights(T.root)
  return T
}

const bstHeight: Generator = {
  id: 'bst-height',
  chapter: 5,
  name: 'Altezza e foglie di un BST',
  level: 1,
  gen(r) {
    const keys = distinctInts(r, r.int(6, 9), 1, 60)
    const T = buildBST(keys)
    const all = T.all()
    if (r.next() < 0.5) {
      const h = T.root?.height ?? -1
      return { prompt: `Parti da un BST vuoto e inserisci \`${keys.join(', ')}\` in quest'ordine. Qual è l'**altezza** dell'albero? Un albero con la sola radice ha altezza 0.`, kind: 'number', answer: h, explain: `L'altezza è la massima profondità di un nodo, qui **${h}**.`, view: undefined }
    }
    const leaves = all.filter((n) => !n.left && !n.right).length
    return { prompt: `Quante **foglie** ha il BST ottenuto inserendo \`${keys.join(', ')}\` in quest'ordine?`, kind: 'number', answer: leaves, explain: `Le foglie sono i nodi senza figli. Qui sono ${all.filter((n) => !n.left && !n.right).map((n) => n.key).join(', ')}, cioè **${leaves}**.` }
  },
}

const bstPath: Generator = {
  id: 'bst-path',
  chapter: 5,
  name: 'Cammino di ricerca nel BST',
  level: 1,
  algo: 'bst-search',
  gen(r) {
    const keys = distinctInts(r, r.int(7, 10), 1, 70)
    const T = buildBST(keys)
    const hit = r.next() < 0.6
    let k = hit ? r.pick(keys) : r.int(1, 70)
    while (!hit && keys.includes(k)) k = r.int(1, 70)
    const path: number[] = []
    let t: BNode | null = T.root
    while (t) {
      path.push(t.key)
      if (t.key === k) break
      t = k < t.key ? t.left : t.right
    }
    return { prompt: `Cerca la chiave **${k}** nel BST. Scrivi (o tocca) le chiavi dei nodi visitati, dalla radice.`, view: snapshot(T), kind: 'sequence', answer: path, explain: `Si scende a sinistra se k < chiave, a destra altrimenti. Si passa da ${seq(path)}${hit ? ' e la chiave c’è.' : ' e poi si arriva a NIL, quindi la chiave non c’è.'}` }
  },
}

const isBST: Generator = {
  id: 'is-bst',
  chapter: 5,
  name: 'È un albero binario di ricerca?',
  level: 2,
  gen(r) {
    const keys = distinctInts(r, r.int(6, 8), 1, 60)
    const T = buildBST(keys)
    const all = T.all()
    const broken = r.next() < 0.55
    if (broken) {
      // scambia le chiavi di due nodi: la forma resta, la proprietà salta
      const [a, b] = r.sample(all, 2)
      ;[a.key, b.key] = [b.key, a.key]
    }
    const inorder: number[] = []
    const go = (t: BNode | null) => {
      if (!t) return
      go(t.left)
      inorder.push(t.key)
      go(t.right)
    }
    go(T.root)
    const ok = inorder.every((x, i) => i === 0 || inorder[i - 1] <= x)
    return { prompt: 'Questo albero binario rispetta la proprietà dei **BST**?', view: snapshot(T), kind: 'choice', options: ['Sì, è un BST', 'No'], answer: ok ? 0 : 1, explain: `Un albero binario è un BST se e solo se la visita in-ordine è ordinata. Qui la visita in-ordine dà ${seq(inorder)}, che ${ok ? 'è ordinata, quindi è un BST.' : 'non è ordinata, quindi non è un BST.'}` }
  },
}

/* ================================================================ cap. 6 */
const fibNodes: Generator = {
  id: 'fib-nodes',
  chapter: 6,
  name: 'Alberi di Fibonacci, nodi minimi',
  level: 2,
  gen(r) {
    const h = r.int(2, 9)
    const F = (k: number) => {
      let a = 0
      let b = 1
      for (let i = 0; i < k; i++) [a, b] = [b, a + b]
      return a
    }
    const n = F(h + 3) - 1
    return { prompt: `Qual è il **numero minimo di nodi** di un albero AVL di altezza **${h}**?`, kind: 'number', answer: n, explain: `È l'albero di Fibonacci Tₕ, con nₕ = 1 + nₕ₋₁ + nₕ₋₂, cioè nₕ = F(h+3) − 1 = F(${h + 3}) − 1 = **${n}**.` }
  },
}

const avlRotations: Generator = {
  id: 'avl-rotations',
  chapter: 6,
  name: 'AVL, quante rotazioni',
  level: 3,
  algo: 'avl',
  gen(r) {
    const keys = r.next() < 0.4 ? Array.from({ length: r.int(5, 7) }, (_, i) => (i + 1) * r.pick([3, 5])) : distinctInts(r, r.int(6, 8), 1, 50)
    const T = new BST()
    let rot = 0
    let bal = 0
    keys.forEach((k) =>
      avlInsert(T, k, (kind) => {
        if (kind === 'rot') rot++
        if (kind === 'unbalanced') bal++
      }),
    )
    return { prompt: `Inserisci in un AVL vuoto \`${keys.join(', ')}\`. Quanti **ribilanciamenti** servono? Ogni intervento di Balance (SS, SD, DS o DD) conta uno.`, kind: 'number', answer: bal, explain: `Si contano i nodi trovati con |β| = 2 durante la risalita. I ribilanciamenti sono **${bal}**, con ${rot} rotazioni semplici in tutto (le doppie ne contano due).` }
  },
}

const nodeBF: Generator = {
  id: 'node-bf',
  chapter: 6,
  name: 'Fattore di bilanciamento di un nodo',
  level: 1,
  gen(r) {
    const keys = distinctInts(r, r.int(6, 9), 1, 60)
    const T = buildBST(keys)
    const inner = T.all().filter((n) => n.left || n.right)
    const u = r.pick(inner.length ? inner : T.all())
    const b = bf(u)
    return { prompt: `Qual è il fattore di bilanciamento **β(${u.key}) = h(sinistro) − h(destro)** nel BST? L'albero vuoto ha altezza −1.`, view: snapshot(T, { [u.id]: 'active' }), kind: 'number', answer: b, explain: `h(sinistro di ${u.key}) = ${u.left ? u.left.height : -1}, h(destro) = ${u.right ? u.right.height : -1}, quindi β = **${b}**.${Math.abs(b) >= 2 ? ' In un AVL questo nodo andrebbe ribilanciato.' : ''}` }
  },
}

/* ================================================================ cap. 7 */
const hashDelete: Generator = {
  id: 'hash-deleted',
  chapter: 7,
  name: 'Ricerca dopo una cancellazione (DELETED)',
  level: 3,
  gen(r) {
    const m = r.pick([7, 11])
    const keys = distinctInts(r, r.int(4, 6), 1, 99)
    const T: (number | 'DEL' | null)[] = Array(m).fill(null)
    for (const k of keys)
      for (let i = 0; i < m; i++) {
        const j = (k + i) % m
        if (T[j] === null) {
          T[j] = k
          break
        }
      }
    const del = r.pick(keys)
    T[T.indexOf(del)] = 'DEL'
    const rest = keys.filter((k) => k !== del)
    const x = r.next() < 0.7 ? r.pick(rest) : (() => {
      let y = r.int(1, 99)
      while (keys.includes(y)) y = r.int(1, 99)
      return y
    })()
    let probes = 0
    for (let i = 0; i < m; i++) {
      const j = (x + i) % m
      probes++
      if (T[j] === null || T[j] === x) break
    }
    const view = { kind: 'hash' as const, slots: T.map((s) => (s === 'DEL' ? 'DEL' : s)) as (number | string | null)[], tones: { [T.indexOf('DEL')]: 'muted' as const }, title: `h(k, i) = (k + i) mod ${m}` }
    return { prompt: `In una tabella con ispezione lineare \`h(k, i) = (k + i) mod ${m}\` si inseriscono \`${keys.join(', ')}\` e poi si cancella **${del}**, la cui cella diventa DELETED. Quante celle ispeziona la ricerca di **${x}**, contando anche l'ultima?`, view, kind: 'number', answer: probes, explain: `La ricerca parte da ${x} mod ${m} = ${x % m} e **non si ferma su DELETED**, ma solo su NIL o sulla chiave cercata. Le celle ispezionate sono **${probes}**.${rest.includes(x) ? '' : ' La chiave non c’è, e la ricerca finisce su una cella NIL.'}` }
  },
}

const probeSequence: Generator = {
  id: 'probe-seq',
  chapter: 7,
  name: 'Sequenza di ispezione',
  level: 2,
  algo: 'hash',
  gen(r) {
    const m = r.pick([10, 11, 13])
    const k = r.int(10, 99)
    const meth = r.pick(['linear', 'quadratic', 'double'] as const)
    const s = [0, 1, 2, 3].map((i) => probeSeq(k, i, m, meth))
    const desc = meth === 'linear' ? `ispezione lineare h(k, i) = (k + i) mod ${m}` : meth === 'quadratic' ? `ispezione quadratica h(k, i) = (k + i²) mod ${m}` : `doppio hashing h(k, i) = (k mod ${m} + i·h₂(k)) mod ${m}, h₂(k) = (k mod ${m - 1}) + 1`
    return { prompt: `Con ${desc}, scrivi le prime **4 posizioni** ispezionate per la chiave **${k}** (i = 0, 1, 2, 3).`, kind: 'sequence', answer: s, explain: `Si calcola h(${k}, i) per i = 0..3 e viene ${seq(s)}.${meth === 'double' ? ` Qui h₂(${k}) = ${(k % (m - 1)) + 1}.` : ''}` }
  },
}

const chainLen: Generator = {
  id: 'chain-length',
  chapter: 7,
  name: 'Concatenamento, lunghezza delle liste',
  level: 1,
  gen(r) {
    const m = r.int(5, 8)
    const keys = distinctInts(r, r.int(7, 11), 1, 99)
    const L = Array(m).fill(0)
    keys.forEach((k) => L[k % m]++)
    const mx = Math.max(...L)
    return { prompt: `In una tabella hash con liste di trabocco e \`h(k) = k mod ${m}\` inserisci \`${keys.join(', ')}\`. Quanto è lunga la **lista più lunga**?`, kind: 'number', answer: mx, explain: `Dallo slot 0 allo slot ${m - 1} le lunghezze sono ${L.join(', ')}. La massima è **${mx}** e il fattore di carico è α = ${keys.length}/${m} ≈ ${(keys.length / m).toFixed(2)}.` }
  },
}

/* ================================================================ cap. 8 */
const dHeapInsert: Generator = {
  id: 'dheap-insert',
  chapter: 8,
  name: 'Insert in un d-heap minimo',
  level: 2,
  algo: 'd-heap',
  gen(r) {
    const d = r.pick([2, 3])
    const n = r.int(6, 9)
    // costruisco un d-heap minimo valido
    const a = distinctInts(r, n, 1, 60).sort((x, y) => x - y)
    const H = [...a]
    const k = r.int(1, 40)
    H.push(k)
    let i = H.length // 1-based
    const parent = (j: number) => Math.ceil((j - 1) / d)
    while (i > 1 && H[i - 1] < H[parent(i) - 1]) {
      const p = parent(i)
      ;[H[i - 1], H[p - 1]] = [H[p - 1], H[i - 1]]
      i = p
    }
    return { prompt: `Il ${d}-heap **minimo** è memorizzato nell'array qui sotto. Inserisci la chiave **${k}** (in fondo, poi MuoviAlto) e scrivi l'array finale.`, view: { kind: 'stack', views: [heapTree(toCells(a), a.length, d), { kind: 'array', cells: toCells(a) }] }, kind: 'sequence', answer: H, explain: `Il padre della posizione i è ⌈(i − 1)/${d}⌉. La nuova chiave risale finché è minore del padre e si ferma in posizione ${i}. L'array diventa ${seq(H)}.` }
  },
}

const heapHeight: Generator = {
  id: 'heap-height',
  chapter: 8,
  name: 'Altezza di uno heap',
  level: 1,
  gen(r) {
    const d = r.pick([2, 2, 3, 4])
    const n = r.int(5, 120)
    let h = 0
    let cap = 1
    let tot = 1
    while (tot < n) {
      cap *= d
      tot += cap
      h++
    }
    return { prompt: `Qual è l'altezza di un ${d === 2 ? 'heap binario' : `${d}-heap`} con **${n}** nodi? Con la sola radice l'altezza è 0.`, kind: 'number', answer: h, explain: `Un ${d}-heap è completo fino al penultimo livello. I livelli 0..${h - 1} contengono ${tot - cap} nodi e non bastano, quindi serve il livello ${h}. L'altezza è **${h}**, che è O(log_${d} n).` }
  },
}

/* ================================================================ cap. 9 */
const ufSets: Generator = {
  id: 'uf-sets',
  chapter: 9,
  name: 'Quanti insiemi restano',
  level: 1,
  algo: 'union-find',
  gen(r) {
    const n = r.int(6, 9)
    const ops = randomOps(r, n, r.int(4, 7)).filter((o) => o.t === 'u')
    const u = new UF(n, 'qu')
    ops.forEach((o) => {
      if (o.t !== 'u') return
      const A = u.find(o.a).root
      const B = u.find(o.b).root
      if (A !== B) u.union(A, B)
    })
    const roots = new Set(Array.from({ length: n }, (_, i) => u.find(i + 1).root))
    return { prompt: `Partendo da ${n} insiemi singoletto {1}, …, {${n}}, si eseguono \`${opsToString(ops)}\` (union(a, b) unisce gli insiemi che contengono a e b). Quanti insiemi restano?`, kind: 'number', answer: roots.size, explain: `Ogni union tra insiemi diversi ne toglie uno. Restano **${roots.size}** insiemi.` }
  },
}

const ufParents: Generator = {
  id: 'uf-parents',
  chapter: 9,
  name: 'Vettore dei padri dopo le union',
  level: 3,
  algo: 'union-find',
  gen(r) {
    const n = r.int(5, 7)
    const kind: UFKind = r.pick(['qu', 'qur'])
    const u = new UF(n, kind)
    const ops: string[] = []
    for (let k = 0; k < r.int(3, 5); k++) {
      const roots = [...new Set(Array.from({ length: n }, (_, i) => u.find(i + 1).root))]
      if (roots.length < 2) break
      const [A, B] = r.sample(roots, 2)
      u.union(A, B)
      ops.push(`union(${A}, ${B})`)
    }
    const par = Array.from({ length: n }, (_, i) => u.parent[i + 1])
    return { prompt: `Usa QuickUnion${kind === 'qur' ? ' con **euristica sul rango**' : ''} su {1..${n}} ed esegui \`${ops.join(', ')}\`, dove ogni union riceve due **radici**. Scrivi il vettore dei padri p[1..${n}]. Una radice è padre di sé stessa.`, kind: 'sequence', answer: par, explain: kind === 'qur' ? `Con il rango la radice di rango minore va sotto l'altra. A parità resta la prima e il suo rango cresce di 1. Il risultato è ${seq(par)}.` : `Senza euristica union(A, B) mette B sotto A, cioè p[B] = A. Il risultato è ${seq(par)}.` }
  },
}

/* ================================================================ cap. 10 */
const hanoiKth: Generator = {
  id: 'hanoi-kth',
  chapter: 10,
  name: 'Hanoi, la k-esima mossa',
  level: 3,
  algo: 'hanoi',
  gen(r) {
    const n = r.int(3, 4)
    const moves: [number, number, number][] = []
    const go = (k: number, from: number, to: number, via: number) => {
      if (k === 0) return
      go(k - 1, from, via, to)
      moves.push([k, from, to])
      go(k - 1, via, to, from)
    }
    go(n, 1, 3, 2)
    const k = r.int(1, moves.length)
    const [disk, f, t] = moves[k - 1]
    return { prompt: `Sposta una Torre di Hanoi di **${n}** dischi dal piolo 1 al piolo 3. Qual è la mossa numero **${k}** su ${moves.length}? Scrivila come \`da-a\`, per esempio \`1-3\`.`, kind: 'text', answer: `${f}-${t}`, placeholder: 'es. 1-3', explain: `Le mosse sono 2ⁿ − 1 = ${moves.length}. La numero ${k} sposta il disco ${disk} dal piolo ${f} al piolo ${t}. La sequenza completa è ${moves.map((m) => `${m[1]}-${m[2]}`).join(', ')}.` }
  },
}

const greedyCoins: Generator = {
  id: 'greedy-coins',
  chapter: 10,
  name: 'Il greedy del resto è ottimo?',
  level: 2,
  algo: 'resto',
  gen(r) {
    const systems = [
      [1, 3, 4],
      [1, 5, 6, 9],
      [1, 2, 5, 10],
      [1, 7, 10],
      [1, 5, 10, 25],
      [1, 4, 6],
    ]
    const coins = r.pick(systems)
    const R = r.int(6, 19)
    let g = 0
    let left = R
    for (const c of [...coins].sort((a, b) => b - a)) {
      g += Math.floor(left / c)
      left %= c
    }
    const dp = Array(R + 1).fill(Infinity)
    dp[0] = 0
    for (let x = 1; x <= R; x++) for (const c of coins) if (c <= x) dp[x] = Math.min(dp[x], dp[x - c] + 1)
    const ok = g === dp[R]
    return { prompt: `Hai monete da \`${coins.join(', ')}\`, quante ne vuoi di ogni tipo, e devi dare **${R}** di resto. L'algoritmo greedy, che prende sempre la moneta più grande possibile, usa il numero minimo di monete?`, kind: 'choice', options: ['Sì, è ottimo', 'No'], answer: ok ? 0 : 1, explain: `Il greedy usa ${g} monete, l'ottimo trovato con la programmazione dinamica ne usa ${dp[R]}. ${ok ? 'Qui coincidono.' : 'Qui il greedy sbaglia, perché la scelta migliore del momento non porta all’ottimo.'}` }
  },
}

const karatsubaCount: Generator = {
  id: 'karatsuba-count',
  chapter: 10,
  name: 'Karatsuba, quante moltiplicazioni',
  level: 2,
  algo: 'karatsuba',
  gen(r) {
    const k = r.int(1, 5)
    const n = 2 ** k
    const kar = r.next() < 0.6
    return { prompt: `Moltiplicando due numeri di **${n}** cifre con ${kar ? "l'algoritmo di **Karatsuba**" : 'il divide-et-impera **classico** (4 sottoprodotti)'}, quante moltiplicazioni tra singole cifre si eseguono (dividendo fino a 1 cifra)?`, kind: 'number', answer: kar ? 3 ** k : 4 ** k, explain: kar ? `Ogni livello fa 3 sottoprodotti di metà dimensione. In tutto 3^${k} = **${3 ** k}**, cioè Θ(n^log₂3) ≈ Θ(n^1.585).` : `Ogni livello fa 4 sottoprodotti. In tutto 4^${k} = **${4 ** k}** = n², come con la moltiplicazione che si impara a scuola.` }
  },
}

/* ================================================================ cap. 11 */
const degreeSum: Generator = {
  id: 'edges-degree',
  chapter: 11,
  name: 'Archi, gradi e grafi completi',
  level: 1,
  gen(r) {
    const t = r.int(0, 2)
    if (t === 0) {
      const n = r.int(4, 30)
      const dir = r.next() < 0.4
      return { prompt: `Quanti archi ha un grafo ${dir ? 'orientato' : 'non orientato'} **completo** (senza cappi) con **${n}** vertici?`, kind: 'number', answer: dir ? n * (n - 1) : (n * (n - 1)) / 2, explain: dir ? `C'è un arco per ogni coppia ordinata (u, v) con u ≠ v, quindi n(n − 1) = **${n * (n - 1)}**.` : `C'è un arco per ogni coppia non ordinata, quindi n(n − 1)/2 = **${(n * (n - 1)) / 2}**.` }
    }
    const g = toGraph(randomGraph(r, { weighted: false, n: r.int(5, 7) }))
    if (t === 1) return { prompt: 'Qual è la **somma dei gradi** di tutti i vertici di questo grafo non orientato?', view: graphView(g, { weighted: false }), kind: 'number', answer: 2 * g.edges.length, explain: `Ogni arco conta 2 nella somma dei gradi, uno per estremo. Quindi 2m = 2·${g.edges.length} = **${2 * g.edges.length}**.` }
    const A = adj(g)
    const v = r.int(1, g.n)
    const row = Array.from({ length: g.n }, (_, j) => (A[v].some((x) => x.v === j + 1) ? 1 : 0))
    return { prompt: `Scrivi la **riga ${v}** della matrice di adiacenza (colonne 1..${g.n}, valori 0/1).`, view: graphView(g, { weighted: false }), kind: 'sequence', answer: row, explain: `Il vertice ${v} è adiacente a ${A[v].map((x) => x.v).join(', ') || 'nessuno'}, quindi la riga è ${seq(row)}.` }
  },
}

/* ================================================================ cap. 12 */
function reach(g: G, s: number, rev = false) {
  const out = new Set([s])
  const st = [s]
  while (st.length) {
    const u = st.pop()!
    for (const e of g.edges) {
      const [a, b] = rev ? [e.v, e.u] : [e.u, e.v]
      if (a === u && !out.has(b)) {
        out.add(b)
        st.push(b)
      }
    }
  }
  return out
}

const sccOf: Generator = {
  id: 'scc-of',
  chapter: 12,
  name: 'Componente fortemente connessa',
  level: 3,
  gen(r) {
    let g = toGraph(randomGraph(r, { directed: true, weighted: false, n: r.int(5, 7), extra: 4 }))
    let x = r.int(1, g.n)
    let comp: number[] = []
    for (let t = 0; t < 12; t++) {
      x = r.int(1, g.n)
      const f = reach(g, x)
      const b = reach(g, x, true)
      comp = [...f].filter((v) => b.has(v)).sort((a, c) => a - c)
      if (comp.length >= 2) break
      g = toGraph(randomGraph(r, { directed: true, weighted: false, n: r.int(5, 7), extra: 5 }))
    }
    return { prompt: `Scrivi in ordine crescente i vertici della **componente fortemente connessa** che contiene **${x}**.`, view: graphView(g, { weighted: false, nodeTones: { [x]: 'active' } }), kind: 'sequence', answer: comp, explain: `Sono i vertici raggiungibili da ${x} (visita su G) che a loro volta raggiungono ${x} (visita sul trasposto Gᵀ). Il risultato è ${seq(comp)}.` }
  },
}

const bfsParents: Generator = {
  id: 'bfs-parents',
  chapter: 12,
  name: "Albero BFS, il vettore dei padri",
  level: 2,
  algo: 'bfs',
  gen(r) {
    const g = toGraph(randomGraph(r, { weighted: false, n: r.int(5, 7) }))
    const s = r.int(1, g.n)
    const A = adj(g)
    const par: (number | string)[] = Array(g.n + 1).fill('/')
    const seen = new Set([s])
    const q = [s]
    while (q.length) {
      const u = q.shift()!
      for (const { v } of A[u])
        if (!seen.has(v)) {
          seen.add(v)
          par[v] = u
          q.push(v)
        }
    }
    const ans = par.slice(1)
    return { prompt: `Esegui la BFS da **${s}** guardando i vicini in ordine crescente. Scrivi il padre di ogni vertice 1..${g.n} nell'albero BFS. Per la sorgente e per i vertici non raggiunti scrivi \`/\`.`, view: graphView(g, { weighted: false, nodeTones: { [s]: 'active' } }), kind: 'sequence', answer: ans, explain: `Un vertice prende come padre chi lo scopre per primo. Viene ${ans.map((p, i) => `${i + 1}←${p}`).join('  ')}.` }
  },
}

/* ================================================================ cap. 13 */
function mstOf(g: G) {
  const order = g.edges.map((e, i) => ({ ...e, i })).sort((a, b) => a.w - b.w || a.u - b.u || a.v - b.v)
  const u = new UF(g.n, 'qu')
  const out: typeof order = []
  for (const e of order) {
    const A = u.find(e.u).root
    const B = u.find(e.v).root
    if (A !== B) {
      u.union(A, B)
      out.push(e)
    }
  }
  return out
}

const mstWeight: Generator = {
  id: 'mst-weight',
  chapter: 13,
  name: 'Peso del minimo albero di copertura',
  level: 1,
  algo: 'kruskal',
  gen(r) {
    const g = toGraph(randomGraph(r, { weighted: true, n: r.int(5, 7), extra: 4 }))
    const t = mstOf(g)
    const w = t.reduce((s, e) => s + e.w, 0)
    return { prompt: "Qual è il **peso totale** di un minimo albero di copertura di questo grafo?", view: graphView(g), kind: 'number', answer: w, explain: `Un MST ha n − 1 = ${g.n - 1} archi. Qui sono ${t.map((e) => `{${e.u},${e.v}} di peso ${e.w}`).join(', ')}, in tutto **${w}**. L'MST può non essere unico, ma il peso minimo sì.` }
  },
}

const cutLight: Generator = {
  id: 'cut-light',
  chapter: 13,
  name: "Regola del taglio, l'arco leggero",
  level: 2,
  gen(r) {
    for (;;) {
      const g = toGraph(randomGraph(r, { weighted: true, n: r.int(5, 7), extra: 4, minW: 1, maxW: 15 }))
      const S = new Set(r.sample(Array.from({ length: g.n }, (_, i) => i + 1), r.int(2, Math.max(2, g.n - 2))))
      const cross = g.edges.map((e, i) => ({ ...e, i })).filter((e) => S.has(e.u) !== S.has(e.v))
      if (!cross.length) continue
      const min = Math.min(...cross.map((e) => e.w))
      const light = cross.filter((e) => e.w === min)
      if (light.length !== 1) continue
      const e = light[0]
      const tones: Record<number, 'pivot'> = {}
      S.forEach((v) => (tones[v] = 'pivot'))
      return { prompt: `Considera il taglio con **S = {${[...S].sort((a, b) => a - b).join(', ')}}** (vertici viola) e V \\ S. Qual è l'**arco leggero** del taglio? Scrivilo come \`u-v\` o tocca i suoi estremi.`, view: graphView(g, { nodeTones: tones }), kind: 'sequence', edges: true, answer: [`${e.u}-${e.v}`], placeholder: 'es. 2-5', explain: `Il taglio è attraversato da ${cross.map((c) => `{${c.u},${c.v}} di peso ${c.w}`).join(', ')}. Il più leggero è {${e.u},${e.v}} di peso ${e.w}, che per la regola del taglio appartiene a un MST.` }
    }
  },
}

/* ================================================================ cap. 14 */
const negCycle: Generator = {
  id: 'neg-cycle',
  chapter: 14,
  name: 'Ciclo negativo?',
  level: 2,
  algo: 'bellman-ford',
  gen(r) {
    const g = toGraph(randomGraph(r, { directed: true, weighted: true, n: r.int(4, 6), minW: -4, maxW: 8, extra: 3 }))
    const D = Array(g.n + 1).fill(Infinity)
    D[1] = 0
    for (let k = 1; k < g.n; k++) for (const e of g.edges) if (D[e.u] + e.w < D[e.v]) D[e.v] = D[e.u] + e.w
    const neg = g.edges.some((e) => D[e.u] !== Infinity && D[e.u] + e.w < D[e.v])
    return { prompt: "Esiste un **ciclo di peso negativo raggiungibile dal vertice 1**?", view: graphView(g), kind: 'choice', options: ['Sì', 'No'], answer: neg ? 0 : 1, explain: neg ? 'Dopo n − 1 passate di Bellman-Ford qualche arco si può ancora rilassare. C’è un ciclo negativo raggiungibile e le distanze non sono definite.' : `Dopo n − 1 passate nessun arco si rilassa più, quindi non ci sono cicli negativi raggiungibili. Le distanze da 1 sono ${D.slice(1).map((d) => (d === Infinity ? '∞' : d)).join(', ')}.` }
  },
}

const spPath: Generator = {
  id: 'sp-path',
  chapter: 14,
  name: 'Ricostruisci il cammino minimo',
  level: 2,
  algo: 'dijkstra',
  gen(r) {
    for (;;) {
      const g = toGraph(randomGraph(r, { weighted: true, n: r.int(5, 7), extra: 3 }))
      const s = 1
      const A = adj(g)
      const D = Array(g.n + 1).fill(Infinity)
      const P = Array(g.n + 1).fill(-1)
      const cnt = Array(g.n + 1).fill(0)
      D[s] = 0
      cnt[s] = 1
      const done = new Set<number>()
      while (done.size < g.n) {
        let u = -1
        for (let v = 1; v <= g.n; v++) if (!done.has(v) && (u < 0 || D[v] < D[u])) u = v
        if (D[u] === Infinity) break
        done.add(u)
        for (const { v, w } of A[u]) {
          if (D[u] + w < D[v]) {
            D[v] = D[u] + w
            P[v] = u
            cnt[v] = cnt[u]
          } else if (D[u] + w === D[v]) cnt[v] += cnt[u]
        }
      }
      const candidates = Array.from({ length: g.n }, (_, i) => i + 1).filter((v) => v !== s && cnt[v] === 1 && D[v] !== Infinity)
      const far = candidates.filter((v) => P[v] !== s)
      if (!far.length) continue
      const t = r.pick(far)
      const path: number[] = []
      for (let v = t; v !== -1; v = P[v]) path.unshift(v)
      return { prompt: `Scrivi (o tocca) il **cammino minimo** da **${s}** a **${t}**, vertice per vertice.`, view: graphView(g, { nodeTones: { [s]: 'active', [t]: 'pivot' } }), kind: 'sequence', answer: path, explain: `Con Dijkstra D[${t}] = ${D[t]}. Seguendo pred[] all'indietro da ${t} si trova il cammino ${path.join(' → ')}.` }
    }
  },
}

export const gens3: Generator[] = [bigOTF, loopCount, recLeaves, recValue, insertionK, inversions, mergePairs, quickCalls, stableInPlace, circularQueue, listCosts, bstHeight, bstPath, isBST, fibNodes, avlRotations, nodeBF, hashDelete, probeSequence, chainLen, dHeapInsert, heapHeight, ufSets, ufParents, hanoiKth, greedyCoins, karatsubaCount, degreeSum, sccOf, bfsParents, mstWeight, cutLight, negCycle, spPath]

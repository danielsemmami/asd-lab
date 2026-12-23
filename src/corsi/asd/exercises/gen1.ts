// Generatori per i capitoli 1–7
import type { Tone, View } from '../../../lib/types'
import { distinctInts, ints } from '../../../lib/rng'
import { BST, avlInsert, imbalanceType, predecessor, preorderKeys, recomputeHeights, snapshot, successor, type BNode } from '../algorithms/trees'
import { hashInsertAll, type Probe } from '../algorithms/hash'
import { choice, seq, type Exercise, type Generator } from '../../../exercises/types'

const arrView = (a: (number | string)[], title?: string): View => ({ kind: 'array', cells: a.map((v, i) => ({ id: `x${i}`, v })), showIndex: true, title })

/* =============================== Cap. 1 ================================== */
interface Fn {
  t: string
  r: number // rango di crescita
}
const FN: Fn[] = [
  { t: '7', r: 0 }, { t: '1000', r: 0 },
  { t: 'log n', r: 1 }, { t: 'log₂(n³)', r: 1 }, { t: '5 log n + 3', r: 1 },
  { t: '(log n)²', r: 1.5 },
  { t: '√n', r: 2 }, { t: 'n^0.5 + log n', r: 2 },
  { t: 'n', r: 3 }, { t: '3n + 2', r: 3 }, { t: 'n + √n', r: 3 }, { t: 'n/100', r: 3 },
  { t: 'n log n', r: 4 }, { t: 'log(n!)', r: 4 }, { t: '2n log n + n', r: 4 },
  { t: 'n^1.5', r: 4.5 },
  { t: 'n²', r: 5 }, { t: '3n² + 5n', r: 5 }, { t: 'n(n−1)/2', r: 5 },
  { t: 'n² log n', r: 5.5 },
  { t: 'n³', r: 6 }, { t: 'n³ − n²', r: 6 },
  { t: '2ⁿ', r: 7 }, { t: '2ⁿ⁺¹', r: 7 },
  { t: '3ⁿ', r: 7.5 },
  { t: 'n!', r: 8 },
]

const asymCompare: Generator = {
  id: 'asym-compare',
  chapter: 1,
  name: 'O, Ω, Θ tra due funzioni',
  level: 1,
  gen(r) {
    const f = r.pick(FN)
    let g = r.pick(FN)
    if (r.next() < 0.35) g = r.pick(FN.filter((x) => x.r === f.r && x.t !== f.t).concat([g]))
    const opts = ['f(n) = Θ(g(n))', 'f(n) = O(g(n)) ma non Θ', 'f(n) = Ω(g(n)) ma non Θ']
    const ans = f.r === g.r ? 0 : f.r < g.r ? 1 : 2
    return {
      prompt: `Siano \`f(n) = ${f.t}\` e \`g(n) = ${g.t}\`. Quale relazione vale?`,
      kind: 'choice',
      options: opts,
      answer: ans,
      explain: f.r === g.r ? `Crescono allo stesso modo. Le costanti moltiplicative, i termini di ordine inferiore e la base del logaritmo non contano.` : `${f.r < g.r ? 'f cresce più lentamente di g' : 'f cresce più velocemente di g'}. L’ordine da ricordare è 1 < log n < √n < n < n log n < n² < n³ < 2ⁿ < 3ⁿ < n!. Attenzione a log(n!) = Θ(n log n) e 2ⁿ⁺¹ = 2·2ⁿ = Θ(2ⁿ).`,
    }
  },
}

const asymOrder: Generator = {
  id: 'asym-order',
  chapter: 1,
  name: 'Ordina per crescita asintotica',
  level: 2,
  gen(r) {
    const byRank = new Map<number, Fn[]>()
    FN.forEach((f) => byRank.set(f.r, [...(byRank.get(f.r) ?? []), f]))
    const ranks = r.sample([...byRank.keys()], 5)
    const fs = r.shuffle(ranks.map((k) => r.pick(byRank.get(k)!)))
    const sorted = [...fs].sort((a, b) => a.r - b.r)
    return {
      prompt: `Trascina le funzioni in ordine di crescita asintotica, **dalla più lenta (in alto) alla più veloce (in basso)**.`,
      kind: 'order',
      items: fs.map((f) => `\`${f.t}\``),
      answer: sorted.map((f) => `\`${f.t}\``),
      explain: `L’ordine giusto è ${sorted.map((f) => `\`${f.t}\``).join(' < ')}.`,
    }
  },
}

const CODE: { code: string; ans: string; why: string }[] = [
  { code: 'for i = 1 to n do\n  for j = 1 to n do\n    x = x + 1', ans: 'Θ(n²)', why: 'I due cicli annidati fanno n iterazioni ciascuno, in tutto n · n.' },
  { code: 'for i = 1 to n do\n  for j = 1 to i do\n    x = x + 1', ans: 'Θ(n²)', why: 'Σ i = n(n+1)/2 = Θ(n²).' },
  { code: 'i = n\nwhile i > 1 do\n  i = ⌊i / 2⌋', ans: 'Θ(log n)', why: 'i si dimezza a ogni passo, quindi le iterazioni sono log₂ n.' },
  { code: 'for i = 1 to n do\n  j = 1\n  while j < n do\n    j = 2 · j', ans: 'Θ(n log n)', why: 'Il ciclo interno raddoppia j e fa log n iterazioni, ripetute n volte.' },
  { code: 'for i = 1 to n do\n  for j = 1 to n do\n    for k = 1 to n do\n      x = x + 1', ans: 'Θ(n³)', why: 'Tre cicli annidati da n.' },
  { code: 'i = 1\nwhile i · i ≤ n do\n  i = i + 1', ans: 'Θ(√n)', why: 'Si ferma quando i supera √n.' },
  { code: 'for i = 1 to n do\n  x = x + 1\nfor j = 1 to n do\n  y = y + 1', ans: 'Θ(n)', why: 'I cicli uno dopo l’altro si sommano, n + n = Θ(n).' },
  { code: 'for i = 1 to n do\n  for j = i to n step i do\n    x = x + 1', ans: 'Θ(n log n)', why: 'Σ n/i = n·Hₙ = Θ(n log n) (serie armonica).' },
  { code: 'i = 1\nwhile i < n do\n  i = 3 · i', ans: 'Θ(log n)', why: 'i triplica, quindi le iterazioni sono log₃ n, e la base non conta.' },
  { code: 'for i = 1 to 100 do\n  x = x + i', ans: 'Θ(1)', why: 'Il numero di iterazioni non dipende da n.' },
  { code: 'for i = 1 to n do\n  for j = 1 to n · n do\n    x = x + 1', ans: 'Θ(n³)', why: 'n · n² iterazioni.' },
  { code: 'for i = 1 to n do\n  j = n\n  while j > 1 do\n    j = ⌊j / 2⌋', ans: 'Θ(n log n)', why: 'n volte un ciclo logaritmico.' },
]
const COMPLEX = ['Θ(1)', 'Θ(log n)', 'Θ(√n)', 'Θ(n)', 'Θ(n log n)', 'Θ(n²)', 'Θ(n³)', 'Θ(2ⁿ)']

const codeCost: Generator = {
  id: 'code-cost',
  chapter: 1,
  name: 'Costo di un frammento di codice',
  level: 1,
  gen(r) {
    const c = r.pick(CODE)
    return choice(r, c.ans, r.sample(COMPLEX, 6), `Qual è il costo del seguente frammento?\n\n\`\`\`\n${c.code}\n\`\`\``, c.why)
  },
}

/* =============================== Cap. 2 ================================== */
const SUP: Record<string, string> = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵' }
const powTxt = (e: number) => {
  if (Math.abs(e) < 1e-9) return '1'
  if (Math.abs(e - 1) < 1e-9) return 'n'
  if (Math.abs(e - 0.5) < 1e-9) return '√n'
  if (Number.isInteger(e)) return `n${SUP[e] ?? `^${e}`}`
  return `n^${e.toFixed(2)}`
}
const fTxt = (beta: number) => (beta === 0 ? 'c' : beta === 1 ? 'n' : beta === 0.5 ? '√n' : `n${SUP[beta] ?? `^${beta}`}`)

const masterTheorem: Generator = {
  id: 'master',
  chapter: 2,
  name: 'Master Theorem',
  level: 1,
  algo: 'binary-search',
  gen(r) {
    const b = r.pick([2, 2, 2, 3, 4])
    const beta = r.pick([0, 0.5, 1, 1, 2, 2, 3])
    // scegli a in modo da ottenere spesso α = β
    const aEq = Math.round(b ** beta)
    const a = r.next() < 0.4 && Number.isInteger(b ** beta) && aEq >= 1 ? aEq : r.pick([1, 2, 3, 4, 7, 8, 9])
    const alpha = Math.log(a) / Math.log(b)
    const eq = Math.abs(alpha - beta) < 1e-9
    const res = eq ? `Θ(${powTxt(alpha) === '1' ? 'log n' : `${powTxt(alpha)} log n`})` : alpha > beta ? `Θ(${powTxt(alpha)})` : `Θ(${powTxt(beta)})`
    const alphaTxt = Number.isInteger(alpha) ? String(alpha) : `log${b === 2 ? '₂' : b === 3 ? '₃' : '₄'}${a} ≈ ${alpha.toFixed(2)}`
    const d = [`Θ(${powTxt(alpha)})`, `Θ(${powTxt(beta)})`, `Θ(${powTxt(beta) === '1' ? 'log n' : `${powTxt(beta)} log n`})`, `Θ(${powTxt(Math.max(alpha, beta) + 1)})`, 'Θ(n log n)', 'Θ(n²)', 'Θ(log n)']
    return choice(r, res, d, `Risolvi questa ricorrenza con il Master Theorem.\n\n\`T(n) = ${a === 1 ? '' : a}T(n/${b}) + ${fTxt(beta)}\``, `a = ${a}, b = ${b}, α = log_b a = ${alphaTxt}, β = ${beta}. ${eq ? 'α = β → Θ(n^α log n)' : alpha > beta ? 'α > β → Θ(n^α)' : 'α < β → Θ(n^β)'} = ${res}.`)
  },
}

const REC: { t: string; ans: string; why: string }[] = [
  { t: 'T(n) = T(n − 1) + 1', ans: 'Θ(n)', why: 'Iterando si ha T(n) = T(n − k) + k, e servono n passi.' },
  { t: 'T(n) = T(n − 1) + n', ans: 'Θ(n²)', why: 'T(n) = n + (n−1) + … + 1 = n(n+1)/2 (è il caso pessimo di QuickSort).' },
  { t: 'T(n) = 2T(n − 1) + 1', ans: 'Θ(2ⁿ)', why: 'È la Torre di Hanoi, dove T(n) = 2ⁿ − 1.' },
  { t: 'T(n) = T(n − 1) + T(n − 2) + 1', ans: 'Θ(φⁿ)', why: 'È Fibonacci ricorsivo e cresce come i numeri di Fibonacci, φ ≈ 1.618. Il Master Theorem non si applica.' },
  { t: 'T(n) = T(n/2) + 1', ans: 'Θ(log n)', why: 'È la ricerca binaria, con α = 0 = β.' },
  { t: 'T(n) = 2T(n/2) + n', ans: 'Θ(n log n)', why: 'È MergeSort, con α = 1 = β.' },
  { t: 'T(n) = T(n − 1) + log n', ans: 'Θ(n log n)', why: 'Σ log k = log(n!) = Θ(n log n).' },
  { t: 'T(n) = 3T(n/2) + n', ans: 'Θ(n^1.58)', why: 'È Karatsuba, con α = log₂3 ≈ 1.58 > 1.' },
  { t: 'T(n) = 4T(n/2) + n', ans: 'Θ(n²)', why: 'È la moltiplicazione divide-et-impera ingenua, con α = 2 > 1.' },
  { t: 'T(n) = 2T(n/2) + log n', ans: 'Θ(n)', why: 'È Heapify, dove log n cresce meno di n^α = n.' },
]
const recurrence: Generator = {
  id: 'recurrence',
  chapter: 2,
  name: 'Ricorrenze notevoli',
  level: 2,
  gen(r) {
    const c = r.pick(REC)
    return choice(r, c.ans, ['Θ(n)', 'Θ(n²)', 'Θ(log n)', 'Θ(n log n)', 'Θ(2ⁿ)', 'Θ(φⁿ)', 'Θ(n^1.58)'], `Qual è la soluzione di \`${c.t}\` (con T(1) costante)?`, c.why)
  },
}

const binSearchSteps: Generator = {
  id: 'binsearch',
  chapter: 2,
  name: 'Passi della ricerca binaria',
  level: 1,
  algo: 'binary-search',
  gen(r) {
    const A = distinctInts(r, r.int(9, 15), 1, 99).sort((a, b) => a - b)
    const x = r.next() < 0.7 ? r.pick(A) : r.int(1, 99)
    const checked: number[] = []
    let i = 0
    let j = A.length - 1
    while (i <= j) {
      const m = Math.floor((i + j) / 2)
      checked.push(A[m])
      if (A[m] === x) break
      if (A[m] > x) j = m - 1
      else i = m + 1
    }
    return {
      prompt: `Applica BinSearch per cercare **${x}**. Scrivi, in ordine, i valori \`A[m]\` confrontati con x (indici da 1, m = ⌊(i+j)/2⌋).`,
      view: arrView(A, 'A'),
      kind: 'sequence',
      answer: checked,
      explain: `I valori confrontati sono ${seq(checked)}. ${A.includes(x) ? 'Trovato.' : 'Non resta niente da guardare e la funzione restituisce −1.'}`,
    }
  },
}

/* =============================== Cap. 3 ================================== */
function selPass(a: number[], k: number) {
  const b = [...a]
  for (let i = 0; i < k && i < b.length - 1; i++) {
    let m = i
    for (let j = i + 1; j < b.length; j++) if (b[j] < b[m]) m = j
    ;[b[i], b[m]] = [b[m], b[i]]
  }
  return b
}
function insPass(a: number[], k: number) {
  const b = [...a]
  for (let i = 1; i <= k && i < b.length; i++) {
    let j = i
    while (j > 0 && b[j] < b[j - 1]) {
      ;[b[j], b[j - 1]] = [b[j - 1], b[j]]
      j--
    }
  }
  return b
}
export function partition(a: number[], p: number, r: number) {
  const b = [...a]
  const x = b[r]
  let i = p - 1
  for (let j = p; j < r; j++)
    if (b[j] <= x) {
      i++
      ;[b[i], b[j]] = [b[j], b[i]]
    }
  ;[b[i + 1], b[r]] = [b[r], b[i + 1]]
  return { b, q: i + 1 }
}

const sortPasses: Generator = {
  id: 'sort-passes',
  chapter: 3,
  name: 'Stato dopo k iterazioni (Selection/Insertion)',
  level: 1,
  algo: 'insertion-sort',
  gen(r) {
    const a = ints(r, r.int(6, 8), 1, 40)
    const kind = r.pick(['SelectionSort', 'InsertionSort'])
    const k = r.int(2, 4)
    const res = kind === 'SelectionSort' ? selPass(a, k) : insPass(a, k)
    return {
      prompt: `Applica **${kind}** all'array e scrivi il suo contenuto dopo le prime **${k}** iterazioni del ciclo esterno${kind === 'InsertionSort' ? ' (i = 2, …, ' + (k + 1) + ')' : ''}.`,
      view: arrView(a, 'A'),
      kind: 'sequence',
      answer: res,
      explain: kind === 'SelectionSort' ? `Dopo k iterazioni le prime k posizioni contengono i k minimi, in ordine (definitivi). Il risultato è ${seq(res)}.` : `Dopo k iterazioni i primi k+1 elementi sono ordinati tra loro, il resto è invariato. Il risultato è ${seq(res)}.`,
    }
  },
}

const partitionEx: Generator = {
  id: 'partition',
  chapter: 3,
  name: 'Partition di QuickSort',
  level: 2,
  algo: 'quick-sort',
  gen(r) {
    const a = ints(r, r.int(7, 9), 1, 30)
    const { b, q } = partition(a, 0, a.length - 1)
    return {
      prompt: `Applica \`Partition(A, 1, ${a.length})\` (pivot = ultimo elemento, schema di Lomuto) e scrivi l'array risultante.`,
      view: arrView(a, 'A'),
      kind: 'sequence',
      answer: b,
      explain: `Pivot x = ${a[a.length - 1]}. Gli elementi ≤ x vengono spostati in testa nell'ordine in cui li incontra j, poi Swap(A, i+1, r). Il pivot finisce in posizione q = ${q + 1}. Il risultato è ${seq(b)}.`,
    }
  },
}

const mergeCompare: Generator = {
  id: 'merge-cmp',
  chapter: 3,
  name: 'Confronti nel Merge',
  level: 1,
  algo: 'merge-sort',
  gen(r) {
    const L = ints(r, r.int(3, 5), 1, 40).sort((a, b) => a - b)
    const Rr = ints(r, r.int(3, 5), 1, 40).sort((a, b) => a - b)
    let i = 0
    let j = 0
    let c = 0
    while (i < L.length && j < Rr.length) {
      c++
      if (L[i] <= Rr[j]) i++
      else j++
    }
    return {
      prompt: `Quanti confronti \`A[i] ≤ A[j]\` esegue Merge per fondere [${L.join(', ')}] e [${Rr.join(', ')}]?`,
      kind: 'number',
      answer: c,
      explain: `Si confronta finché una delle due sequenze finisce, poi il resto si copia senza confronti. In tutto i confronti sono ${c}, e al massimo potevano essere n₁ + n₂ − 1 = ${L.length + Rr.length - 1}.`,
    }
  },
}

const countingPrefix: Generator = {
  id: 'counting',
  chapter: 3,
  name: 'CountingSort per chiavi, array B',
  level: 2,
  algo: 'counting-sort',
  gen(r) {
    const lo = r.int(0, 3)
    const A = ints(r, r.int(7, 9), lo, lo + r.int(3, 5))
    const a = Math.min(...A)
    const b = Math.max(...A)
    const B = new Array(b - a + 1).fill(0)
    A.forEach((x) => B[x - a]++)
    const pref = r.next() < 0.5
    if (pref) for (let i = 1; i < B.length; i++) B[i] += B[i - 1]
    return {
      prompt: pref ? `In CountingSort2, scrivi l'array \`B\` **dopo le somme prefisse** (B[i] = numero di chiavi ≤ i + a − 1).` : `In CountingSort, scrivi l'array dei contatori \`B[1..k]\` dopo la fase di conteggio.`,
      view: arrView(A, 'A'),
      kind: 'sequence',
      answer: B,
      explain: `a = ${a}, b = ${b}, k = ${b - a + 1}. ${pref ? 'Prima conti, poi B[i] = B[i] + B[i−1].' : 'B[i] = occorrenze del valore i + a − 1.'} Il risultato è ${seq(B)}.`,
    }
  },
}

const radixPass: Generator = {
  id: 'radix',
  chapter: 3,
  name: 'Passate di RadixSort',
  level: 1,
  algo: 'radix-sort',
  gen(r) {
    const A = distinctInts(r, r.int(6, 8), 100, 999)
    const k = r.int(1, 2)
    let b = [...A]
    for (let i = 0; i < k; i++) b = b.slice().sort((x, y) => (Math.floor(x / 10 ** i) % 10) - (Math.floor(y / 10 ** i) % 10))
    return {
      prompt: `Applica RadixSort (base 10, ordinamento stabile per cifra) e scrivi l'array dopo **${k === 1 ? 'la prima passata (unità)' : 'le prime due passate (unità e decine)'}**.`,
      view: arrView(A, 'A'),
      kind: 'sequence',
      answer: b,
      explain: `Ogni passata ordina stabilmente sulla cifra corrente. A parità di cifra resta l'ordine di prima. Il risultato è ${seq(b)}.`,
    }
  },
}

const SORTS = [
  { n: 'SelectionSort', best: 'Θ(n²)', worst: 'Θ(n²)', stable: false, inplace: true },
  { n: 'InsertionSort', best: 'Θ(n)', worst: 'Θ(n²)', stable: true, inplace: true },
  { n: 'MergeSort', best: 'Θ(n log n)', worst: 'Θ(n log n)', stable: true, inplace: false },
  { n: 'QuickSort', best: 'Θ(n log n)', worst: 'Θ(n²)', stable: false, inplace: true },
  { n: 'HeapSort', best: 'Θ(n log n)', worst: 'Θ(n log n)', stable: false, inplace: true },
  { n: 'CountingSort', best: 'Θ(n + k)', worst: 'Θ(n + k)', stable: true, inplace: false },
]
const sortProps: Generator = {
  id: 'sort-props',
  chapter: 3,
  name: 'Proprietà degli ordinamenti',
  level: 1,
  gen(r) {
    const q = r.int(0, 4)
    if (q === 0) {
      const s = r.pick(SORTS)
      return choice(r, s.worst, ['Θ(n)', 'Θ(n log n)', 'Θ(n²)', 'Θ(n + k)', 'Θ(log n)'], `Costo nel **caso pessimo** di ${s.n}?`, `${s.n} costa ${s.best} nel caso ottimo e ${s.worst} nel pessimo.`)
    }
    if (q === 1) {
      const s = r.pick(SORTS)
      return choice(r, s.best, ['Θ(n)', 'Θ(n log n)', 'Θ(n²)', 'Θ(n + k)', 'Θ(1)'], `Costo nel **caso ottimo** di ${s.n}?`, `${s.n} nel caso ottimo costa ${s.best}. InsertionSort è l'unico adattivo che scende a Θ(n) su array già ordinato.`)
    }
    if (q === 2) {
      const yes = r.pick(SORTS.filter((s) => s.stable))
      return choice(r, yes.n, SORTS.filter((s) => !s.stable).map((s) => s.n), 'Quale di questi algoritmi è **stabile**?', 'Sono stabili InsertionSort, MergeSort, CountingSort nella versione per chiavi e RadixSort. Non lo sono SelectionSort, QuickSort e HeapSort.')
    }
    if (q === 3) {
      const no = SORTS.find((s) => s.n === 'MergeSort')!
      return choice(r, no.n, SORTS.filter((s) => s.inplace).map((s) => s.n), 'Quale di questi algoritmi **non** è in place?', 'MergeSort usa l’array ausiliario B di dimensione Θ(n).')
    }
    const scen = r.pick([
      { q: 'QuickSort (pivot = ultimo elemento) su un array **già ordinato**', a: 'Θ(n²)', w: 'Le partizioni sono sbilanciate a ogni chiamata, e T(n) = T(n−1) + Θ(n).' },
      { q: 'InsertionSort su un array **ordinato al contrario**', a: 'Θ(n²)', w: 'Ogni elemento scorre fino in testa, con Σ(i−1) scambi.' },
      { q: 'InsertionSort su un array **già ordinato**', a: 'Θ(n)', w: 'Il while fa un solo confronto per iterazione.' },
      { q: 'MergeSort su un array **già ordinato**', a: 'Θ(n log n)', w: 'MergeSort divide sempre a metà, indipendentemente dai valori.' },
      { q: 'SelectionSort su un array **già ordinato**', a: 'Θ(n²)', w: 'La ricerca del minimo scorre comunque tutta la parte non ordinata.' },
    ])
    return choice(r, scen.a, ['Θ(n)', 'Θ(n log n)', 'Θ(n²)', 'Θ(log n)'], `Costo di ${scen.q}?`, scen.w)
  },
}

/* =============================== Cap. 4 ================================== */
const stackQueueEx: Generator = {
  id: 'stack-queue',
  chapter: 4,
  name: 'Pile e code, valori restituiti',
  level: 1,
  algo: 'stack-queue',
  gen(r) {
    const kind = r.pick(['pila', 'coda'])
    const ops: string[] = []
    const ds: number[] = []
    const out: number[] = []
    let pushes = 0
    for (let i = 0; i < 10; i++) {
      if (ds.length && (r.next() < 0.4 || pushes > 6)) {
        ops.push(kind === 'pila' ? 'pop()' : 'dequeue()')
        out.push(kind === 'pila' ? ds.pop()! : ds.shift()!)
      } else {
        const v = r.int(1, 50)
        pushes++
        ops.push(kind === 'pila' ? `push(${v})` : `enqueue(${v})`)
        ds.push(v)
      }
    }
    if (!out.length) {
      ops.push(kind === 'pila' ? 'pop()' : 'dequeue()')
      out.push(kind === 'pila' ? ds.pop()! : ds.shift()!)
    }
    return {
      prompt: `Parti da una ${kind} vuota ed esegui queste operazioni.\n\n\`${ops.join(', ')}\`\n\nScrivi, in ordine, i valori restituiti dalle ${kind === 'pila' ? 'pop' : 'dequeue'}.`,
      kind: 'sequence',
      answer: out,
      explain: `${kind === 'pila' ? 'Dalla pila esce l’ultimo entrato.' : 'Dalla coda esce il primo entrato.'} I valori sono ${seq(out)}.`,
    }
  },
}

const DICT = [
  { s: 'array non ordinato', search: 'O(n)', insert: 'O(1)', del: 'O(n)' },
  { s: 'array ordinato', search: 'O(log n)', insert: 'O(n)', del: 'O(n)' },
  { s: 'lista concatenata', search: 'O(n)', insert: 'O(1)', del: 'O(n)' },
  { s: 'BST (caso pessimo)', search: 'O(n)', insert: 'O(n)', del: 'O(n)' },
  { s: 'albero AVL', search: 'O(log n)', insert: 'O(log n)', del: 'O(log n)' },
  { s: 'tabella hash (caso medio)', search: 'O(1)', insert: 'O(1)', del: 'O(1)' },
]
const dictCosts: Generator = {
  id: 'dict-costs',
  chapter: 4,
  name: 'Costi dei dizionari',
  level: 1,
  gen(r) {
    const d = r.pick(DICT)
    const op = r.pick(['search', 'insert', 'del'] as const)
    const name = { search: 'search', insert: 'insert', del: 'delete' }[op]
    return choice(r, d[op], ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'], `Costo (caso pessimo, salvo diversa indicazione) di **${name}** in un dizionario realizzato con **${d.s}**?`, `Nel caso di ${d.s} search costa ${d.search}, insert ${d.insert} e delete ${d.del}. Nell'array ordinato chi inserisce deve spostare gli elementi. Nella lista e nell'array non ordinato si inserisce in testa o in coda, senza controllare i duplicati.`)
  },
}

const dynArrayEx: Generator = {
  id: 'dyn-array',
  chapter: 4,
  name: 'Array dinamico, costo delle copie',
  level: 2,
  algo: 'dynamic-array',
  gen(r) {
    const n = r.int(5, 40)
    let cap = 1
    let copies = 0
    for (let k = 1; k <= n; k++) {
      if (k - 1 === cap) {
        copies += cap
        cap *= 2
      }
    }
    return {
      prompt: `Un array dinamico parte con capacità 1 e **raddoppia** quando è pieno (copiando tutti gli elementi). Quanti elementi vengono copiati in totale con **${n}** push consecutive?`,
      kind: 'number',
      answer: copies,
      explain: `Le copie avvengono alle capacità 1, 2, 4, … e in tutto sono ${copies}, meno del doppio delle ${n} push. Per questo il costo ammortizzato è O(1).`,
    }
  },
}

/* =============================== Cap. 5 ================================== */
function buildBST(keys: number[]) {
  const T = new BST()
  keys.forEach((k) => T.insert(k))
  return T
}
function orderOf(T: BST, kind: string): number[] {
  const out: number[] = []
  const go = (t: BNode | null) => {
    if (!t) return
    if (kind === 'pre') out.push(t.key)
    go(t.left)
    if (kind === 'in') out.push(t.key)
    go(t.right)
    if (kind === 'post') out.push(t.key)
  }
  if (kind === 'bfs') {
    const Q = T.root ? [T.root] : []
    while (Q.length) {
      const x = Q.shift()!
      out.push(x.key)
      if (x.left) Q.push(x.left)
      if (x.right) Q.push(x.right)
    }
  } else go(T.root)
  return out
}
const VNAME: Record<string, string> = { pre: 'pre-ordine', in: 'in-ordine', post: 'post-ordine', bfs: 'ampiezza (BFS)' }

const traversalEx: Generator = {
  id: 'traversal',
  chapter: 5,
  name: 'Visite di un albero',
  level: 1,
  algo: 'tree-visits',
  gen(r) {
    const T = buildBST(distinctInts(r, r.int(7, 10), 1, 50))
    const kind = r.pick(['pre', 'post', 'bfs', 'pre', 'post'])
    const ans = orderOf(T, kind)
    return { prompt: `Scrivi la visita in **${VNAME[kind]}** dell'albero.`, view: snapshot(T), kind: 'sequence', answer: ans, explain: `${kind === 'pre' ? 'Radice, sinistro, destro.' : kind === 'post' ? 'Sinistro, destro, radice.' : 'Livello per livello, da sinistra.'} Il risultato è ${seq(ans)}.` }
  },
}

const bstBuild: Generator = {
  id: 'bst-build',
  chapter: 5,
  name: 'BST da sequenza di inserimenti',
  level: 2,
  algo: 'bst-insert',
  gen(r) {
    const keys = distinctInts(r, r.int(7, 10), 1, 60)
    const T = buildBST(keys)
    const ask = r.pick(['pre', 'post', 'height'])
    if (ask === 'height') {
      const h = recomputeHeights(T.root)
      return { prompt: `Inserisci in un BST inizialmente vuoto le chiavi ${keys.join(', ')}. Qual è l'altezza dell'albero (un solo nodo = altezza 0)?`, kind: 'number', answer: h, explain: `Se disegni l'albero, il cammino più lungo dalla radice a una foglia ha ${h} archi.` }
    }
    const ans = orderOf(T, ask)
    return { prompt: `Parti da un BST vuoto e inserisci le chiavi in quest'ordine.\n\n\`${keys.join(', ')}\`\n\nScrivi la visita in **${VNAME[ask]}** dell'albero ottenuto.`, kind: 'sequence', answer: ans, explain: `La prima chiave (${keys[0]}) è la radice. Ogni altra chiave scende a sinistra se è minore, a destra se è maggiore. La visita in ${VNAME[ask]} è ${seq(ans)}.` }
  },
}

const bstDeleteEx: Generator = {
  id: 'bst-delete',
  chapter: 5,
  name: 'Cancellazione da BST',
  level: 2,
  algo: 'bst-delete',
  gen(r) {
    const keys = distinctInts(r, r.int(8, 11), 1, 60)
    const T = buildBST(keys)
    const twoKids = T.all().filter((n) => n.left && n.right)
    const v = twoKids.length && r.next() < 0.75 ? r.pick(twoKids) : r.pick(T.all())
    const view = snapshot(T)
    const k = v.key
    let target = v
    if (v.left && v.right) {
      const u = predecessor(v)!
      v.key = u.key
      target = u
    }
    const p = target.parent
    const c = target.right ?? target.left
    if (c) c.parent = p
    if (!p) T.root = c
    else if (p.left === target) p.left = c
    else p.right = c
    const ans = preorderKeys(T.root)
    return { prompt: `Cancella **${k}** dal BST (se ha due figli usa il **predecessore**) e scrivi la visita in pre-ordine del risultato.`, view, kind: 'sequence', answer: ans, explain: `${twoKids.includes(v) ? `${k} ha due figli. Al suo posto va il predecessore, cioè il massimo del sottoalbero sinistro, che poi si stacca.` : `${k} ha al più un figlio, che prende il suo posto.`} In pre-ordine si legge ${seq(ans)}.` }
  },
}

const bstSuccPred: Generator = {
  id: 'bst-succ',
  chapter: 5,
  name: 'Successore e predecessore',
  level: 1,
  algo: 'bst-search',
  gen(r) {
    const T = buildBST(distinctInts(r, r.int(8, 11), 1, 60))
    const nodes = T.all()
    const which = r.pick(['successore', 'predecessore'])
    const cand = nodes.filter((n) => (which === 'successore' ? successor(n) : predecessor(n)))
    const v = r.pick(cand)
    const ans = (which === 'successore' ? successor(v) : predecessor(v))!.key
    return { prompt: `Qual è il **${which}** di ${v.key} nel BST?`, view: snapshot(T, { [v.id]: 'active' as Tone }), kind: 'number', answer: ans, explain: which === 'successore' ? (v.right ? 'Ha un figlio destro, quindi è il minimo del sottoalbero destro.' : 'Non ha un figlio destro, quindi risali finché arrivi da un figlio sinistro.') + ` È ${ans}.` : (v.left ? 'Ha un figlio sinistro, quindi è il massimo del sottoalbero sinistro.' : 'Non ha un figlio sinistro, quindi risali finché arrivi da un figlio destro.') + ` È ${ans}.` }
  },
}

const reconstruct: Generator = {
  id: 'reconstruct',
  chapter: 5,
  name: 'Ricostruisci da pre-ordine e in-ordine',
  level: 3,
  algo: 'tree-visits',
  gen(r) {
    const T = buildBST(distinctInts(r, r.int(6, 8), 1, 40))
    const pre = orderOf(T, 'pre')
    // etichette non ordinate: rinomina con lettere per non poter usare la proprietà BST
    const letters = 'ABCDEFGHIJ'.split('')
    const perm = r.shuffle(letters.slice(0, pre.length))
    const name = new Map(T.all().map((n) => [n.key, '']))
    let k = 0
    for (const key of pre) name.set(key, perm[k++])
    const lab = (arr: number[]) => arr.map((x) => name.get(x)!)
    const post = lab(orderOf(T, 'post'))
    return { prompt: `Di un albero binario (non di ricerca) conosci due visite.\n\n- in pre-ordine \`${lab(pre).join(' ')}\`\n- in in-ordine \`${lab(orderOf(T, 'in')).join(' ')}\`\n\nScrivi la visita in **post-ordine**.`, kind: 'sequence', answer: post, explain: `Il primo del pre-ordine è la radice, che nell'in-ordine separa i due sottoalberi. Poi si ripete su ciascuno. In post-ordine viene ${seq(post)}.` }
  },
}

/* =============================== Cap. 6 ================================== */
const avlImbalance: Generator = {
  id: 'avl-imb',
  chapter: 6,
  name: 'Tipo di sbilanciamento AVL',
  level: 2,
  algo: 'avl',
  gen(r) {
    for (let tries = 0; tries < 200; tries++) {
      const keys = distinctInts(r, r.int(4, 7), 1, 60)
      const T = new BST()
      let ok = true
      for (let i = 0; i < keys.length - 1; i++) {
        let rotated = false
        avlInsert(T, keys[i], (k) => { if (k === 'unbalanced') rotated = true })
        if (rotated && i === keys.length - 2) ok = ok && true
      }
      const before = snapshot(T, {}, { badges: 'bf' })
      let type = ''
      avlInsert(T, keys[keys.length - 1], (k, d) => { if (k === 'unbalanced') type = imbalanceType(d) })
      if (!type || !ok) continue
      return choice(r, type, ['SS', 'SD', 'DS', 'DD'], `Nell'AVL in figura (i numeri sono i fattori di bilanciamento) si inserisce **${keys[keys.length - 1]}**. Che sbilanciamento si crea?`, `Dopo l'inserimento il primo antenato con |β| = 2 ha uno sbilanciamento ${type}, e serve una ${type === 'SS' ? 'rotazione destra' : type === 'DD' ? 'rotazione sinistra' : type === 'SD' ? 'rotazione sinistra sul figlio, poi destra' : 'rotazione destra sul figlio, poi sinistra'}.`, before)
    }
    return choice(r, 'SS', ['SD', 'DS', 'DD'], 'Inserendo 30, 20, 10 in un AVL vuoto, che sbilanciamento si crea?', 'β(30) = 2 e β(20) = 1: SS.')
  },
}

const avlFinal: Generator = {
  id: 'avl-final',
  chapter: 6,
  name: 'AVL dopo una sequenza di inserimenti',
  level: 3,
  algo: 'avl',
  gen(r) {
    const keys = distinctInts(r, r.int(6, 8), 1, 60)
    const T = new BST()
    keys.forEach((k) => avlInsert(T, k))
    const ans = preorderKeys(T.root)
    return { prompt: `Parti da un AVL vuoto e inserisci \`${keys.join(', ')}\`. Scrivi la visita in **pre-ordine** dell'albero finale.`, kind: 'sequence', answer: ans, explain: `Dopo ogni inserimento risali e bilancia il primo nodo con |β| = 2. Alla fine il pre-ordine è ${seq(ans)}.` }
  },
}

const fibTree: Generator = {
  id: 'fib-tree',
  chapter: 6,
  name: 'Alberi di Fibonacci (minimo numero di nodi)',
  level: 2,
  gen(r) {
    const h = r.int(2, 7)
    const N = [1, 2]
    for (let i = 2; i <= h; i++) N.push(N[i - 1] + N[i - 2] + 1)
    const q = r.next() < 0.5
    if (q) return { prompt: `Qual è il **minimo** numero di nodi di un albero AVL di altezza **${h}**?`, kind: 'number', answer: N[h], explain: `N(0) = 1, N(1) = 2, N(h) = N(h−1) + N(h−2) + 1 → ${N.slice(0, h + 1).join(', ')}.` }
    while (N.length < 14) N.push(N[N.length - 1] + N[N.length - 2] + 1)
    const n = r.int(N[h], N[h + 1] - 1)
    let maxH = 0
    while (N[maxH + 1] <= n) maxH++
    return { prompt: `Qual è l'altezza **massima** che può avere un AVL con **${n}** nodi?`, kind: 'number', answer: maxH, explain: `Serve la massima h con N(h) ≤ ${n}, dove N(h) = N(h−1) + N(h−2) + 1. I valori sono ${N.slice(0, maxH + 2).join(', ')}, quindi h = ${maxH}.` }
  },
}

/* =============================== Cap. 7 ================================== */
const METHODS: { m: Probe; name: string }[] = [
  { m: 'linear', name: 'ispezione lineare h(k, i) = (k mod m + i) mod m' },
  { m: 'quadratic', name: 'ispezione quadratica h(k, i) = (k mod m + i²) mod m' },
  { m: 'double', name: 'doppio hashing h(k, i) = (k mod m + i·h₂(k)) mod m, h₂(k) = (k mod (m−1)) + 1' },
]
const hashFinal: Generator = {
  id: 'hash-final',
  chapter: 7,
  name: 'Tabella hash dopo gli inserimenti',
  level: 2,
  algo: 'hash',
  gen(r) {
    const m = r.pick([7, 10, 11])
    const meth = r.pick(METHODS)
    for (;;) {
      const keys = distinctInts(r, r.int(5, Math.min(8, m - 2)), 10, 99)
      const { T } = hashInsertAll(keys, m, meth.m)
      if (T.filter((x) => x !== null).length !== keys.length) continue
      const ans = T.map((x) => (x === null ? '/' : x))
      return { prompt: `Tabella di dimensione m = ${m} con ${meth.name}. Inserisci in ordine \`${keys.join(', ')}\` e scrivi il contenuto degli slot 0..${m - 1} (usa / per gli slot vuoti).`, kind: 'sequence', answer: ans, placeholder: 'es. 10, /, /, 53, …', explain: `Alla fine la tabella è ${seq(ans)}.` }
    }
  },
}

const hashSlot: Generator = {
  id: 'hash-slot',
  chapter: 7,
  name: 'In quale slot finisce la chiave',
  level: 1,
  algo: 'hash',
  gen(r) {
    const m = r.pick([7, 10, 11, 13])
    const meth = r.pick(METHODS)
    const keys = distinctInts(r, r.int(4, 6), 10, 99)
    const { T, pos, probes } = hashInsertAll(keys, m, meth.m)
    const last = keys.length - 1
    const prev: (number | null)[] = hashInsertAll(keys.slice(0, last), m, meth.m).T
    void T
    return { prompt: `Tabella con m = ${m} e ${meth.name}. Lo stato attuale è in figura. In quale slot viene inserita la chiave **${keys[last]}**?`, view: { kind: 'hash', slots: prev }, kind: 'number', answer: pos[last], explain: `h'(${keys[last]}) = ${keys[last] % m}${meth.m === 'double' ? `, h₂ = ${(keys[last] % (m - 1)) + 1}` : ''}. ${probes[last] === 1 ? 'Basta 1 ispezione' : `Servono ${probes[last]} ispezioni`} e si arriva allo slot ${pos[last]}.` }
  },
}

const hashLoad: Generator = {
  id: 'hash-load',
  chapter: 7,
  name: 'Fattore di carico e costo atteso',
  level: 2,
  gen(r) {
    const m = r.pick([10, 20, 50, 100])
    const n = Math.round(m * r.pick([0.5, 0.75, 0.8, 0.9]))
    const a = n / m
    if (r.next() < 0.5) return { prompt: `Una tabella hash a indirizzamento aperto ha m = ${m} e n = ${n} chiavi. Con hashing uniforme, qual è il limite superiore al numero medio di ispezioni per una **ricerca senza successo**? (arrotonda a 1 decimale)`, kind: 'number', answer: Math.round((1 / (1 - a)) * 10) / 10, tolerance: 0.051, explain: `α = ${a} e 1/(1 − α) = ${(1 / (1 - a)).toFixed(2)}.` }
    return { prompt: `Concatenamento con m = ${m} liste e n = ${n} chiavi. Qual è il fattore di carico α? (2 decimali)`, kind: 'number', answer: a, tolerance: 0.006, explain: `α = n/m = ${a.toFixed(2)} è la lunghezza media di una lista. In media una ricerca costa Θ(1 + α).` }
  },
}

const hashFn: Generator = {
  id: 'hash-fn',
  chapter: 7,
  name: 'Funzioni hash e Horner',
  level: 1,
  gen(r) {
    if (r.next() < 0.5) {
      const k = r.int(100, 9999)
      const m = r.pick([7, 11, 13, 17, 31])
      return { prompt: `Con il metodo della divisione, quanto vale h(${k}) se m = ${m}?`, kind: 'number', answer: k % m, explain: `${k} mod ${m} = ${k % m}.` }
    }
    const s = r.pick(['CANE', 'SOLE', 'ALGO', 'HASH', 'DATI', 'NODO'])
    const b = r.pick([10, 26, 31])
    const m = r.pick([97, 101, 13])
    const val = (c: string) => c.charCodeAt(0) - 64
    let h = 0
    for (const c of s) h = (h * b + val(c)) % m
    return { prompt: `Usa la codifica algebrica con la regola di Horner, dove A=1, B=2, …, Z=26, la base è ${b} e il modulo è ${m}. Calcola h("${s}") = (Σ val(cᵢ)·${b}^(L−i)) mod ${m}.`, kind: 'number', answer: h, explain: `Con Horner si parte da h = 0 e per ogni lettera h = (h·${b} + val) mod ${m}. I valori delle lettere sono ${s.split('').map(val).join(', ')} e si arriva a ${h}.` }
  },
}

export const gens1: Generator[] = [asymCompare, asymOrder, codeCost, masterTheorem, recurrence, binSearchSteps, sortPasses, partitionEx, mergeCompare, countingPrefix, radixPass, sortProps, stackQueueEx, dictCosts, dynArrayEx, traversalEx, bstBuild, bstDeleteEx, bstSuccPred, reconstruct, avlImbalance, avlFinal, fibTree, hashFinal, hashSlot, hashLoad, hashFn]
export type { Exercise }

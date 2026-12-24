import type { Algorithm, ArrayView, Cell, Tone } from '../../../lib/types'
import { distinctInts, ints } from '../../../lib/rng'
import { Rec, cellsClone, nums, toCells, deposito, insieme } from './common'

const arrField = { key: 'A', label: 'Array A (valori separati da virgola)', type: 'numbers' as const, maxLen: 14 }

function av(cells: Cell[], t: Record<number, Tone> = {}, pointers: { i: number; label: string }[] = [], extra: Partial<ArrayView> = {}): ArrayView {
  // indici interni 0-based → tones/pointers già convertiti dal chiamante (0-based nell'array)
  return { kind: 'array', cells: cellsClone(cells), tones: { ...t }, pointers: pointers.map((p) => ({ ...p })), bars: true, showIndex: true, ...extra }
}

const swap = (a: Cell[], i: number, j: number) => {
  const t = a[i]
  a[i] = a[j]
  a[j] = t
}

const sortedTones = (from: number, to: number, base: Record<number, Tone> = {}) => {
  const t = { ...base }
  for (let k = from; k <= to; k++) if (!t[k]) t[k] = 'done'
  return t
}

/* ----------------------------- SelectionSort ----------------------------- */
export const selectionSort: Algorithm = {
  id: 'selection-sort',
  name: 'SelectionSort',
  chapter: 3,
  important: true,
  blurb: 'A ogni passo cerca il minimo nella parte non ordinata e lo porta in testa.',
  pseudo: [
    'function SelectionSort(Int A[1…n])',
    '  for i = 1, …, n − 1 do',
    '    m = Min(A, i)            ▷ minimo in A[i..n]',
    '    if m ≠ i then',
    '      Swap(A, i, m)',
    '    end if',
    '  end for',
    'function Min(Int A[1…n], Int i) → Int',
    '  for j = i + 1, …, n do',
    '    if A[j] < A[i] then',
    '      i = j',
    '    end if',
    '  end for',
    '  return i',
  ],
  fields: [arrField],
  defaults: { A: [29, 10, 14, 37, 13, 5, 22] },
  random: (r) => ({ A: ints(r, r.int(6, 9), 1, 50) }),
  run({ A }) {
    const a = toCells(nums(A, [5, 3, 1]))
    const n = a.length
    const R = new Rec()
    R.push(av(a), 'Array iniziale. La parte ordinata crescerà da sinistra.', 1)
    for (let i = 0; i < n - 1; i++) {
      let m = i
      for (let j = i + 1; j < n; j++) if ((a[j].v as number) < (a[m].v as number)) m = j
      const ans = m
      m = i
      R.push(
        av(a, sortedTones(0, i - 1, { [i]: 'active' }), [{ i, label: 'i' }]),
        `Siamo a i = ${i + 1} e cerchiamo il minimo in A[${i + 1}..${n}].`,
        3,
        { i: i + 1 },
        { type: 'pick', target: 'cell', prompt: `Quale elemento verrà portato in posizione ${i + 1}? Tocca sul minimo di A[${i + 1}..${n}].`, answer: [`A:${ans}`], hint: 'Cerca il valore più piccolo nella parte non ancora ordinata (a destra di i, i compreso).' },
      )
      for (let j = i + 1; j < n; j++) {
        const less = (a[j].v as number) < (a[m].v as number)
        R.push(av(a, sortedTones(0, i - 1, { [m]: 'active', [j]: 'compare' }), [{ i, label: 'i' }, { i: m, label: 'm' }, { i: j, label: 'j' }]), `Confronto A[${j + 1}] = ${a[j].v} con il minimo corrente ${a[m].v}${less ? ', è il nuovo minimo.' : '.'}`, 10, { i: i + 1, j: j + 1, m: m + 1 })
        if (less) m = j
      }
      if (m !== i) {
        R.push(av(a, sortedTones(0, i - 1, { [i]: 'swap', [m]: 'swap' }), [{ i, label: 'i' }, { i: m, label: 'm' }]), `Scambio A[${i + 1}] = ${a[i].v} con A[${m + 1}] = ${a[m].v}.`, 5, { i: i + 1, m: m + 1 })
        swap(a, i, m)
      } else R.push(av(a, sortedTones(0, i - 1, { [i]: 'active' })), `Il minimo è già in posizione ${i + 1}, non serve scambiare.`, 4)
      R.push(av(a, sortedTones(0, i)), `A[1..${i + 1}] è ordinato e definitivo.`, 7)
    }
    R.push(av(a, sortedTones(0, n - 1)), 'Array ordinato! Θ(n²) confronti in ogni caso.', 7)
    return R.frames
  },
  costs: [{ op: 'SelectionSort', best: 'Θ(n²)', avg: 'Θ(n²)', worst: 'Θ(n²)', note: 'non stabile, in place, ≤ n−1 scambi' }],
  explain: `## Idea
Immagina di mettere in fila delle persone per altezza, chiamando ogni volta la più bassa tra quelle rimaste. A sinistra cresce la parte **già ordinata e definitiva**, a destra c'è il resto. A ogni iterazione \`i\` cerchi il **minimo** in \`A[i..n]\` e lo scambi con \`A[i]\`.

## Perché funziona
Dopo l'iterazione \`i\` è sempre vero che \`A[1..i]\` contiene gli \`i\` elementi più piccoli, in ordine. Quindi alla fine l'array è ordinato.

## Costo
- La ricerca del minimo su \`n−i+1\` elementi fa \`n−i\` confronti, in totale \`Σ(n−i) = n(n−1)/2 = Θ(n²)\`.
- Il costo **non dipende** dall'input, quindi caso ottimo, medio e pessimo sono tutti \`Θ(n²)\`.
- Fa al massimo \`n−1\` scambi, ed è comodo quando scrivere in memoria costa molto.

## Proprietà
- **Non è stabile**. Lo scambio può portare un elemento oltre un altro con la stessa chiave, per esempio [2a, 2b, 1] diventa [1, 2b, 2a].
- È **in place**, usa solo \`O(1)\` di memoria in più.`,
}

/* ----------------------------- InsertionSort ----------------------------- */
export const insertionSort: Algorithm = {
  id: 'insertion-sort',
  name: 'InsertionSort',
  chapter: 3,
  important: true,
  blurb: 'Inserisce ogni elemento al suo posto nella parte già ordinata, come le carte in mano.',
  pseudo: [
    'function InsertionSort(Int A[1…n])',
    '  for i = 2, …, n do',
    '    j = i',
    '    while j > 1 and A[j] < A[j − 1] do',
    '      Swap(A, j, j − 1)',
    '      j = j − 1',
    '    end while',
    '  end for',
  ],
  fields: [arrField],
  defaults: { A: [31, 41, 59, 26, 41, 58, 12] },
  random: (r) => ({ A: ints(r, r.int(6, 9), 1, 50) }),
  run({ A }) {
    const a = toCells(nums(A, [5, 3, 1]))
    const n = a.length
    const R = new Rec()
    const sortedPart = (k: number, extra: Record<number, Tone> = {}) => {
      const t: Record<number, Tone> = {}
      for (let x = 0; x <= k; x++) t[x] = 'done'
      return { ...t, ...extra }
    }
    R.push(av(a, { 0: 'done' }), 'A[1] da solo è già una sequenza ordinata.', 1)
    for (let i = 1; i < n; i++) {
      // posizione finale
      let pos = i
      while (pos > 0 && (a[pos - 1].v as number) > (a[i].v as number)) pos--
      R.push(av(a, sortedPart(i - 1, { [i]: 'active' }), [{ i, label: 'i' }]), `Con i = ${i + 1} inseriamo ${a[i].v} nella parte ordinata A[1..${i}].`, 3, { i: i + 1 }, {
        type: 'pick',
        target: 'cell',
        prompt: `In quale posizione finirà ${a[i].v} dopo questa iterazione? Tocca la cella di destinazione.`,
        answer: [`A:${pos}`],
        hint: `Scorre verso sinistra finché trova un elemento ≤ ${a[i].v}. Gli uguali non si superano, ed è questo che lo rende stabile.`,
      })
      let j = i
      while (j > 0) {
        const lt = (a[j].v as number) < (a[j - 1].v as number)
        R.push(av(a, sortedPart(i, { [j]: 'active', [j - 1]: 'compare' }), [{ i: j, label: 'j' }]), `A[${j + 1}] = ${a[j].v} < A[${j}] = ${a[j - 1].v}? ${lt ? 'Sì → scambio.' : 'No → stop.'}`, 4, { i: i + 1, j: j + 1 })
        if (!lt) break
        swap(a, j, j - 1)
        R.push(av(a, sortedPart(i, { [j - 1]: 'swap', [j]: 'swap' }), [{ i: j - 1, label: 'j' }]), `Scambiato. Ora j = ${j}.`, 5, { i: i + 1, j })
        j--
      }
      R.push(av(a, sortedPart(i)), `A[1..${i + 1}] è ordinato, ma non ancora definitivo.`, 8)
    }
    R.push(av(a, sortedPart(n - 1)), 'Array ordinato.', 8)
    return R.frames
  },
  costs: [{ op: 'InsertionSort', best: 'Θ(n)', avg: 'Θ(n²)', worst: 'Θ(n²)', note: 'stabile, in place, adattivo' }],
  explain: `## Idea
È il modo in cui si ordinano le carte in mano. Prendi la prossima carta e la fai scivolare a sinistra finché trovi una carta più piccola o uguale.

## Differenza con SelectionSort
Qui \`A[1..i]\` è **ordinato ma non definitivo**, perché un elemento più piccolo che arriva dopo può ancora spostare tutto.

## Costo
- Nel **caso ottimo** l'array è già ordinato. Il while fa un solo confronto per iterazione e il costo è \`Θ(n)\`.
- Nel **caso pessimo** l'array è ordinato al contrario. L'elemento i fa \`i−1\` scambi, in tutto \`Σ(i−1) = Θ(n²)\`.
- Nel **caso medio** è ancora \`Θ(n²)\`.

## Proprietà
- È **stabile**. La condizione è \`A[j] < A[j−1]\` (stretta), quindi gli uguali non si scavalcano.
- È **in place** e **adattivo**, quindi va benissimo su array quasi ordinati.`,
}

/* ------------------------------- MergeSort ------------------------------- */
export const mergeSort: Algorithm = {
  id: 'merge-sort',
  name: 'MergeSort',
  chapter: 3,
  important: true,
  blurb: 'Divide a metà, ordina ricorsivamente le due metà e le fonde.',
  pseudo: [
    'function MergeSort(Int A[1…n], Int p, Int r)',
    '  if p < r then',
    '    q = ⌊(p + r)/2⌋',
    '    MergeSort(A, p, q)',
    '    MergeSort(A, q + 1, r)',
    '    Merge(A, p, q, r)',
    '  end if',
    'function Merge(Int A[1…n], Int p, Int q, Int r)',
    '  i = p, j = q + 1, k = 1',
    '  while i ≤ q and j ≤ r do',
    '    if A[i] ≤ A[j] then B[k] = A[i], i = i + 1',
    '    else B[k] = A[j], j = j + 1',
    '    k = k + 1',
    '  end while',
    '  copia la parte rimasta di A[i..q] o A[j..r] in B',
    '  copia B[1..r − p + 1] in A[p..r]',
  ],
  fields: [arrField],
  defaults: { A: [38, 27, 43, 3, 9, 82, 10, 15] },
  random: (r) => ({ A: ints(r, r.int(6, 9), 1, 60) }),
  run({ A }) {
    const a = toCells(nums(A, [5, 3, 1]))
    const n = a.length
    const R = new Rec()
    let asks = 0
    const aperte: string[] = []
    const rangeTones = (p: number, r: number, extra: Record<number, Tone> = {}) => {
      const t: Record<number, Tone> = {}
      for (let x = 0; x < n; x++) if (x < p || x > r) t[x] = 'muted'
      return { ...t, ...extra }
    }
    const view = (p: number, r: number, b: Cell[], extra: Record<number, Tone> = {}, ptr: { i: number; label: string }[] = []) => ({
      kind: 'stack' as const,
      views: [
        av(a, rangeTones(p, r, extra), ptr, { title: 'A' }),
        { kind: 'array' as const, title: 'B (array ausiliario)', cells: cellsClone(b), key: 'B', showIndex: true, bars: false },
        deposito('Chiamate aperte, con p e r', 'pila', aperte, 'nessuna'),
      ],
    })
    R.push(view(0, n - 1, []), 'Chiamata MergeSort(A, 1, n).', 1)
    const ms = (p: number, r: number, depth: number) => {
      aperte.push(`${p + 1}..${r + 1}`)
      if (p >= r) {
        R.push(view(p, r, [], { [p]: 'active' }), `MergeSort(A, ${p + 1}, ${r + 1}) ha un solo elemento, già ordinato.`, 2, { p: p + 1, r: r + 1 })
        aperte.pop()
        return
      }
      const q = Math.floor((p + r) / 2)
      R.push(view(p, r, [], {}, [{ i: p, label: 'p' }, { i: q, label: 'q' }, { i: r, label: 'r' }]), `Divido A[${p + 1}..${r + 1}] in A[${p + 1}..${q + 1}] e A[${q + 2}..${r + 1}].`, 3, { p: p + 1, q: q + 1, r: r + 1, livello: depth })
      ms(p, q, depth + 1)
      ms(q + 1, r, depth + 1)
      // merge
      const b: Cell[] = []
      let i = p
      let j = q + 1
      while (i <= q && j <= r) {
        const takeLeft = (a[i].v as number) <= (a[j].v as number)
        const ask = r - p >= 2 && asks < 10
        if (ask) asks++
        R.push(
          view(p, r, b, { [i]: 'compare', [j]: 'compare' }, [{ i, label: 'i' }, { i: j, label: 'j' }]),
          `Nel Merge di A[${p + 1}..${q + 1}] e A[${q + 2}..${r + 1}] confronto ${a[i].v} e ${a[j].v}.`,
          11,
          { i: i + 1, j: j + 1, k: b.length + 1 },
          ask ? { type: 'pick', target: 'cell', prompt: `Quale elemento viene copiato in B[${b.length + 1}]?`, answer: [`A:${takeLeft ? i : j}`], hint: 'Si prende il più piccolo tra A[i] e A[j]. A parità si prende quello di sinistra, così resta stabile.' } : undefined,
        )
        if (takeLeft) b.push({ ...a[i++] })
        else b.push({ ...a[j++] })
      }
      while (i <= q) b.push({ ...a[i++] })
      while (j <= r) b.push({ ...a[j++] })
      R.push(view(p, r, b), 'Copio la parte rimasta. Ora B contiene la fusione ordinata.', 15)
      for (let k = 0; k < b.length; k++) a[p + k] = b[k]
      const t: Record<number, Tone> = {}
      for (let x = p; x <= r; x++) t[x] = 'done'
      R.push(view(p, r, [], t), `Ricopio B in A[${p + 1}..${r + 1}], ora ordinato.`, 16)
      aperte.pop()
    }
    ms(0, n - 1, 0)
    const t: Record<number, Tone> = {}
    for (let x = 0; x < n; x++) t[x] = 'done'
    R.push(view(0, n - 1, [], t), 'Array ordinato! T(n) = 2T(n/2) + Θ(n) = Θ(n log n).', 7)
    return R.frames
  },
  costs: [{ op: 'MergeSort', best: 'Θ(n log n)', avg: 'Θ(n log n)', worst: 'Θ(n log n)', note: 'stabile, NON in place (Θ(n) extra)' }],
  explain: `## Come funziona
È come dividere un mazzo di carte tra due amici, farsi restituire le due metà già in ordine e poi riunirle guardando solo le due carte in cima. Questo modo di procedere si chiama divide-et-impera.
1. Spezza \`A[p..r]\` a metà in \`q = ⌊(p+r)/2⌋\` (**divide**).
2. Ordina ricorsivamente le due metà (**impera**).
3. Con \`Merge\` (**combina**) fonde due sequenze ordinate in tempo lineare usando l'array ausiliario \`B\`.

## Ricorrenza
\`T(n) = 2T(n/2) + Θ(n)\`. Con il Master Theorem si ha \`a = 2, b = 2, α = log₂2 = 1 = β\`, quindi \`Θ(n log n)\`.

## Proprietà
- Il costo è \`Θ(n log n)\` **in ogni caso**, perché la divisione non dipende dai valori.
- È **stabile** grazie a \`A[i] ≤ A[j]\` nel Merge (a parità vince la metà sinistra).
- **Non è in place**, serve l'array \`B\` di dimensione \`Θ(n)\`.
- È ottimo asintoticamente tra gli ordinamenti per confronto (limite inferiore \`Ω(n log n)\`).`,
}

/* ------------------------------- QuickSort ------------------------------- */
export const quickSort: Algorithm = {
  id: 'quick-sort',
  name: 'QuickSort',
  chapter: 3,
  important: true,
  blurb: 'Partiziona attorno a un pivot (l’ultimo elemento) e ordina ricorsivamente le due parti.',
  pseudo: [
    'function QuickSort(Int A[1…n], Int p, Int r)',
    '  if p < r then',
    '    q = Partition(A, p, r)',
    '    QuickSort(A, p, q − 1)',
    '    QuickSort(A, q + 1, r)',
    '  end if',
    'function Partition(Int A[1…n], Int p, Int r) → Int',
    '  x = A[r]                  ▷ pivot',
    '  i = p − 1',
    '  for j = p, …, r − 1 do',
    '    if A[j] ≤ x then',
    '      Swap(A, i + 1, j)',
    '      i = i + 1',
    '    end if',
    '  end for',
    '  Swap(A, i + 1, r)',
    '  return i + 1',
  ],
  fields: [arrField],
  defaults: { A: [2, 8, 7, 1, 3, 5, 6, 4] },
  random: (r) => ({ A: ints(r, r.int(6, 9), 1, 50) }),
  run({ A }) {
    const a = toCells(nums(A, [5, 3, 1]))
    const n = a.length
    const R = new Rec()
    const fixed = new Set<number>()
    const aperte: string[] = []
    const sc = (...x: Parameters<typeof av>) => insieme([av(...x), deposito('Chiamate aperte, con p e r', 'pila', aperte, 'nessuna')])
    const base = (p: number, r: number, extra: Record<number, Tone> = {}) => {
      const t: Record<number, Tone> = {}
      for (let x = 0; x < n; x++) {
        if (fixed.has(x)) t[x] = 'done'
        else if (x < p || x > r) t[x] = 'muted'
      }
      return { ...t, ...extra }
    }
    R.push(sc(a), 'Chiamata QuickSort(A, 1, n).', 1)
    const qs = (p: number, r: number) => {
      if (p > r) return
      aperte.push(`${p + 1}..${r + 1}`)
      if (p === r) {
        fixed.add(p)
        R.push(sc(a, base(p, r)), `QuickSort(A, ${p + 1}, ${r + 1}) ha un elemento, già al suo posto.`, 2)
        aperte.pop()
        return
      }
      const x = a[r].v as number
      // posizione finale del pivot
      let cnt = 0
      for (let k = p; k < r; k++) if ((a[k].v as number) <= x) cnt++
      R.push(sc(a, base(p, r, { [r]: 'pivot' }), [{ i: r, label: 'x' }]), `In Partition(A, ${p + 1}, ${r + 1}) il pivot è x = A[${r + 1}] = ${x}.`, 8, { p: p + 1, r: r + 1, x }, {
        type: 'pick',
        target: 'cell',
        prompt: `In quale posizione finirà il pivot ${x} alla fine di Partition? (conta quanti elementi di A[${p + 1}..${r}] sono ≤ ${x})`,
        answer: [`A:${p + cnt}`],
        hint: `Gli elementi ≤ ${x} sono ${cnt}, e il pivot va subito dopo di loro.`,
      })
      let i = p - 1
      for (let j = p; j < r; j++) {
        const le = (a[j].v as number) <= x
        const t: Record<number, Tone> = { [r]: 'pivot', [j]: 'compare' }
        for (let k = p; k <= i; k++) t[k] = 'frontier'
        R.push(sc(a, base(p, r, t), [{ i: Math.max(i, p - 1), label: i >= p ? 'i' : '' }, { i: j, label: 'j' }].filter((z) => z.label)), `A[${j + 1}] = ${a[j].v} ≤ ${x}? ${le ? 'Sì → va nella parte sinistra.' : 'No → resta a destra.'}`, 11, { i: i + 1, j: j + 1, x })
        if (le) {
          swap(a, i + 1, j)
          i++
          const t2: Record<number, Tone> = { [r]: 'pivot' }
          for (let k = p; k <= i; k++) t2[k] = 'frontier'
          t2[i] = 'swap'
          if (j !== i) t2[j] = 'swap'
          R.push(sc(a, base(p, r, t2), [{ i, label: 'i' }, { i: j, label: 'j' }]), `Swap(A, ${i + 1}, ${j + 1}) e i diventa ${i + 1}.`, 12, { i: i + 1, j: j + 1, x })
        }
      }
      swap(a, i + 1, r)
      const q = i + 1
      fixed.add(q)
      R.push(sc(a, base(p, r, { [q]: 'pivot' }), [{ i: q, label: 'q' }]), `Il pivot ${x} va in posizione q = ${q + 1}. A sinistra sono tutti ≤, a destra tutti >.`, 16, { q: q + 1 })
      qs(p, q - 1)
      qs(q + 1, r)
      aperte.pop()
    }
    qs(0, n - 1)
    R.push(sc(a, sortedTones(0, n - 1)), 'Array ordinato!', 6)
    return R.frames
  },
  costs: [{ op: 'QuickSort', best: 'Θ(n log n)', avg: 'Θ(n log n)', worst: 'Θ(n²)', note: 'non stabile, in place' }],
  explain: `## Idea
Scegli un **pivot** (qui l'ultimo elemento \`A[r]\`), **partiziona** l'array così che a sinistra ci siano gli elementi \`≤ pivot\` e a destra quelli \`>\`, metti il pivot in mezzo (posizione definitiva) e ricorri sulle due parti. Alla fine non c'è niente da ricombinare.

## Partition (Lomuto)
\`i\` indica l'ultima posizione della zona "≤ pivot". \`j\` scorre da \`p\` a \`r−1\` e se \`A[j] ≤ x\` lo scambi in \`i+1\`. Alla fine c'è \`Swap(A, i+1, r)\`. Il costo è \`Θ(r−p+1)\`.

## Costo
- Nel caso **ottimo** le partizioni sono bilanciate e \`T(n) = 2T(n/2) + Θ(n) = Θ(n log n)\`.
- Nel caso **pessimo** sono sbilanciate e \`T(n) = T(n−1) + Θ(n) = Θ(n²)\`. Succede con un array **già ordinato** o ordinato al contrario.
- Nel caso **medio** è \`O(n log n)\`. Con \`RPartition\`, che sceglie il pivot a caso, il caso pessimo diventa molto improbabile.

## Proprietà
- Non stabile, in place.
- Ogni algoritmo per confronti richiede \`Ω(n log n)\` confronti nel caso pessimo (albero di decisione).`,
}

/* ------------------------------ CountingSort ----------------------------- */
export const countingSort: Algorithm = {
  id: 'counting-sort',
  name: 'CountingSort',
  chapter: 3,
  important: true,
  blurb: 'Conta quante volte compare ogni valore in [a, b] e riscrive l’array, senza fare confronti.',
  pseudo: [
    'function CountingSort(Int A[1…n])',
    '  a = Min(A), b = Max(A), k = b − a + 1',
    '  Let B[1…k] be a new array',
    '  for i = 1, …, k do B[i] = 0',
    '  for i = 1, …, n do',
    '    B[A[i] − a + 1] = B[A[i] − a + 1] + 1',
    '  end for',
    '  j = 1',
    '  for i = 1, …, k do',
    '    while B[i] > 0 do',
    '      A[j] = i + a − 1',
    '      B[i] = B[i] − 1, j = j + 1',
    '    end while',
    '  end for',
  ],
  fields: [{ ...arrField, label: 'Array A (interi piccoli)' }],
  defaults: { A: [3, 6, 4, 1, 3, 4, 1, 4] },
  random: (r) => {
    const a = r.int(0, 5)
    return { A: ints(r, r.int(7, 10), a, a + r.int(4, 7)) }
  },
  run({ A }) {
    const vals = nums(A, [3, 1, 2]).map((x) => Math.round(x))
    const n = vals.length
    const lo = Math.min(...vals)
    const hi = Math.max(...vals)
    const k = Math.min(hi - lo + 1, 40)
    const a = toCells(vals)
    const B = new Array(k).fill(0)
    const R = new Rec()
    let asks = 0
    const view = (ta: Record<number, Tone> = {}, tb: Record<number, Tone> = {}, pa: { i: number; label: string }[] = []) => ({
      kind: 'stack' as const,
      views: [
        { kind: 'array' as const, title: 'A', cells: cellsClone(a), tones: ta, pointers: pa, showIndex: true },
        {
          kind: 'array' as const,
          title: `B (contatori per i valori ${lo}..${hi})`,
          key: 'B',
          cells: B.map((c, i) => ({ id: `b${i}`, v: c })),
          tones: tb,
          showIndex: true,
          pointers: B.map((_, i) => ({ i, label: String(i + lo) })),
        },
      ],
    })
    R.push(view(), `a = ${lo}, b = ${hi}, k = ${k}. B[i] conterà quante volte compare il valore i + a − 1.`, 2, { a: lo, b: hi, k })
    for (let i = 0; i < n; i++) {
      const idx = (a[i].v as number) - lo
      const ask = asks < 3
      if (ask) asks++
      R.push(view({ [i]: 'active' }, {}), `Leggo A[${i + 1}] = ${a[i].v}.`, 6, { i: i + 1 }, ask ? { type: 'pick', target: 'cell', prompt: `Quale contatore di B viene incrementato per A[${i + 1}] = ${a[i].v}?`, answer: [`B:${idx}`], hint: `L'indice è A[i] − a + 1 = ${a[i].v} − ${lo} + 1 = ${idx + 1}.` } : undefined)
      B[idx]++
      R.push(view({ [i]: 'done' }, { [idx]: 'active' }), `B[${idx + 1}]++ → ${B[idx]}.`, 6, { i: i + 1 })
    }
    let j = 0
    const total = [...B]
    for (let i = 0; i < k; i++) {
      if (B[i] > 0 && asks < 5) {
        asks++
        R.push(view({}, { [i]: 'active' }), `Ora si riscrive. Il valore ${i + lo} compare ${B[i]} volte.`, 10, { i: i + 1, j: j + 1 }, { type: 'number', prompt: `In quale posizione j di A verrà scritta la prima copia di ${i + lo}?`, answer: j + 1, hint: 'Conta quanti elementi più piccoli ci sono. j è la somma dei contatori precedenti, più 1.' })
      }
      while (B[i] > 0) {
        a[j] = { id: a[j].id, v: i + lo }
        B[i]--
        const ta: Record<number, Tone> = {}
        for (let x = 0; x <= j; x++) ta[x] = 'done'
        ta[j] = 'active'
        R.push(view(ta, { [i]: 'active' }, [{ i: j, label: 'j' }]), `Scrivo A[${j + 1}] = ${i + lo} e B[${i + 1}] scende a ${B[i]}.`, 11, { i: i + 1, j: j + 1 })
        j++
      }
    }
    void total
    const ta: Record<number, Tone> = {}
    for (let x = 0; x < n; x++) ta[x] = 'done'
    R.push(view(ta), `Ordinato in Θ(n + k) = Θ(${n} + ${k}).`, 14)
    return R.frames
  },
  costs: [{ op: 'CountingSort', worst: 'Θ(n + k)', note: 'k = b − a + 1, lineare se k = O(n)' }],
  explain: `## Idea
Se le chiavi sono **interi in un intervallo piccolo** \`[a, b]\`, non serve confrontarle. Basta **contare** quante volte compare ciascun valore (array \`B\` di \`k = b − a + 1\` contatori) e poi riscriverle in ordine.

## Costo
Costa \`Θ(n + k)\`, con un passaggio per contare e uno per riscrivere. Se \`k = O(n)\` è **lineare**. Può scendere sotto il limite \`Ω(n log n)\` perché **non è un ordinamento per confronti**.

## Versione per chiavi (CountingSort2)
Serve per ordinare record (chiave e dati) in modo **stabile**.
1. Conta le occorrenze in \`B\`.
2. Fai le **somme prefisse** \`B[i] = B[i] + B[i−1]\`, così \`B[i]\` è il numero di chiavi \`≤ i + a − 1\`.
3. Scorri \`A\` **da destra a sinistra** e metti \`A[i]\` in \`C[B[A[i].key − a + 1]]\`, poi decrementa.

Scorrendo da destra l'ordinamento è stabile, e a RadixSort serve proprio questo.

## Quando non conviene
- Non va bene se \`k ≫ n\`, per esempio con chiavi fino a 10⁹.
- Usa spazio in più, \`Θ(k)\` nella versione semplice e \`Θ(n + k)\` in quella per chiavi.`,
}

/* ------------------------------- RadixSort ------------------------------- */
export const radixSort: Algorithm = {
  id: 'radix-sort',
  name: 'RadixSort',
  chapter: 3,
  blurb: 'Ordina cifra per cifra, dalla meno significativa, con un ordinamento stabile.',
  pseudo: ['function RadixSort(Int A[1…n])', '  d = max key length', '  for i = 1…d do', '    stable sort of A on the i-th digit of the keys', '  end for'],
  fields: [{ ...arrField, label: 'Array A (interi non negativi)' }],
  defaults: { A: [329, 457, 657, 839, 436, 720, 355] },
  random: (r) => ({ A: distinctInts(r, r.int(6, 8), 10, 999) }),
  run({ A }) {
    const vals = nums(A, [329, 457]).map((x) => Math.abs(Math.round(x)))
    const d = Math.max(...vals.map((v) => String(v).length))
    let a = toCells(vals)
    const R = new Rec()
    const pad = d
    R.push({ kind: 'array', cells: cellsClone(a), showIndex: true, pad }, `d = ${d} cifre. Ordiniamo partendo dalle unità.`, 2, { d })
    for (let i = 0; i < d; i++) {
      const dig = (v: number) => Math.floor(v / 10 ** i) % 10
      const sorted = a.slice().sort((x, y) => dig(x.v as number) - dig(y.v as number)) // sort JS è stabile
      const first = a.indexOf(sorted[0])
      const name = i === 0 ? 'unità' : i === 1 ? 'decine' : i === 2 ? 'centinaia' : `cifra ${i + 1}`
      R.push({ kind: 'array', cells: cellsClone(a), showIndex: true, digit: i, pad }, `Alla passata ${i + 1} ordiniamo stabilmente sulle ${name}.`, 4, { i: i + 1 }, {
        type: 'pick',
        target: 'cell',
        prompt: `Quale elemento sarà in prima posizione dopo l'ordinamento sulle ${name}?`,
        answer: [`A:${first}`],
        hint: 'Cerca la cifra evidenziata più piccola. A parità passa chi viene prima, perché l’ordinamento è stabile.',
      })
      a = sorted
      R.push({ kind: 'array', cells: cellsClone(a), showIndex: true, digit: i, pad, tones: { 0: 'active' } }, `Dopo la passata sulle ${name}. Gli elementi con la stessa cifra mantengono l'ordine precedente.`, 4, { i: i + 1 })
    }
    const t: Record<number, Tone> = {}
    a.forEach((_, k) => (t[k] = 'done'))
    R.push({ kind: 'array', cells: cellsClone(a), showIndex: true, tones: t, pad }, `Ordinato con ${d} passate di CountingSort. Il costo è Θ(d(n + k)), e qui k = 10.`, 5)
    return R.frames
  },
  costs: [{ op: 'RadixSort', worst: 'Θ(d(n + k))', note: 'd cifre in base k, con un ordinamento stabile' }],
  explain: `## Idea
Ordina le chiavi **una cifra alla volta**, dalla **meno significativa** alla più significativa, usando a ogni passata un ordinamento **stabile** (tipicamente CountingSort per chiavi, con \`k = 10\` in base decimale).

## Perché serve la stabilità
Dopo la passata sulla cifra \`i\`, le chiavi sono ordinate rispetto alle ultime \`i\` cifre. La passata successiva riordina sulla cifra \`i+1\`. A parità di quella cifra, la stabilità **conserva** l'ordine ottenuto prima.

## Costo
Sono \`d\` passate da \`Θ(n + k)\`, in tutto \`Θ(d(n + k))\`. Con \`d\` costante e \`k = O(n)\` è lineare.

## Negli esercizi
Di solito parti da un array e scrivi come diventa dopo ogni passata. I numeri con meno cifre si completano con zeri a sinistra.`,
}

/* ------------------------------ BinarySearch ----------------------------- */
export const binarySearch: Algorithm = {
  id: 'binary-search',
  name: 'Ricerca binaria',
  chapter: 2,
  important: true,
  blurb: 'È come cercare una parola nel dizionario. A ogni passo butta via metà delle pagine, quindi T(n) = T(n/2) + 1 = Θ(log n).',
  pseudo: [
    'function BinSearch(Array A[1…n], Int x, Int i, Int j) → Int',
    '  if i > j then',
    '    return −1',
    '  else',
    '    m = ⌊(i + j)/2⌋',
    '    if A[m] == x then',
    '      return m',
    '    else if A[m] > x then',
    '      return BinSearch(A, x, i, m − 1)',
    '    else',
    '      return BinSearch(A, x, m + 1, j)',
    '    end if',
    '  end if',
  ],
  fields: [
    { key: 'A', label: 'Array ordinato A', type: 'numbers', maxLen: 16 },
    { key: 'x', label: 'Valore cercato x', type: 'number' },
  ],
  defaults: { A: [2, 5, 8, 12, 16, 23, 38, 56, 72, 91], x: 23 },
  random: (r) => {
    const A = distinctInts(r, r.int(9, 14), 1, 99).sort((a, b) => a - b)
    return { A, x: r.next() < 0.8 ? r.pick(A) : r.int(1, 99) }
  },
  run({ A, x }) {
    const vals = nums(A, [1, 2, 3]).slice().sort((p, q) => p - q)
    const target = Number(x)
    const a = toCells(vals)
    const R = new Rec()
    let i = 0
    let j = vals.length - 1
    const tn = (lo: number, hi: number, extra: Record<number, Tone> = {}) => {
      const t: Record<number, Tone> = {}
      vals.forEach((_, k) => {
        if (k < lo || k > hi) t[k] = 'muted'
      })
      return { ...t, ...extra }
    }
    R.push({ kind: 'array', cells: a, showIndex: true, tones: {} }, `Cerchiamo x = ${target} in A[1..${vals.length}] (ordinato).`, 1, { x: target })
    for (;;) {
      if (i > j) {
        R.push({ kind: 'array', cells: a, showIndex: true, tones: tn(i, j) }, `i > j, non c’è più niente da guardare. ${target} non c’è e la risposta è −1.`, 3, { i: i + 1, j: j + 1 })
        break
      }
      const m = Math.floor((i + j) / 2)
      R.push({ kind: 'array', cells: a, showIndex: true, tones: tn(i, j), pointers: [{ i, label: 'i' }, { i: j, label: 'j' }] }, `Spazio di ricerca A[${i + 1}..${j + 1}].`, 5, { i: i + 1, j: j + 1 }, {
        type: 'pick',
        target: 'cell',
        prompt: `Quale elemento A[m] viene confrontato con x? (m = ⌊(i + j)/2⌋ con indici da 1)`,
        answer: [`A:${m}`],
        hint: `m = ⌊(${i + 1} + ${j + 1})/2⌋ = ${m + 1}.`,
      })
      const v = vals[m]
      if (v === target) {
        R.push({ kind: 'array', cells: a, showIndex: true, tones: tn(i, j, { [m]: 'done' }), pointers: [{ i: m, label: 'm' }] }, `A[${m + 1}] = ${v} = x. Trovato in posizione ${m + 1}.`, 7, { i: i + 1, j: j + 1, m: m + 1 })
        break
      }
      R.push({ kind: 'array', cells: a, showIndex: true, tones: tn(i, j, { [m]: 'compare' }), pointers: [{ i: m, label: 'm' }] }, `A[${m + 1}] = ${v} ${v > target ? '>' : '<'} ${target}, quindi proseguo a ${v > target ? 'sinistra' : 'destra'}.`, v > target ? 9 : 11, { i: i + 1, j: j + 1, m: m + 1 })
      if (v > target) j = m - 1
      else i = m + 1
    }
    return R.frames
  },
  costs: [{ op: 'BinSearch', best: 'O(1)', worst: 'Θ(log n)' }],
  explain: `## Idea
In un array **ordinato** confronta \`x\` con l'elemento centrale. Se è più piccolo cerca a sinistra, se è più grande a destra. Ogni passo **dimezza** lo spazio.

## Ricorrenza
\`T(n) = T(n/2) + 1\` nel caso pessimo, quando \`x\` non c'è. Con il Master Theorem semplificato \`a = 1, b = 2, α = log₂1 = 0 = β\`, quindi \`Θ(n⁰ log n) = Θ(log n)\`.

## Da ricordare
- Il caso ottimo è \`O(1)\`, quando x è proprio al centro.
- La base del logaritmo non conta, infatti \`Θ(log₂n) = Θ(log₁₀n)\`.
- Funziona solo su array **ordinati** con accesso diretto (non sulle liste concatenate).`,
}

export const sortingAlgorithms = [selectionSort, insertionSort, mergeSort, quickSort, countingSort, radixSort]

import type { Algorithm, Cell, Tone, TreeView, View } from '../../../lib/types'
import { ints } from '../../../lib/rng'
import { INF, Rec, fmt, nums, deposito, insieme, dati } from './common'

/* --------------------------------- Hanoi -------------------------------- */
export const hanoi: Algorithm = {
  id: 'hanoi',
  name: 'Torre di Hanoi',
  chapter: 10,
  blurb: 'Sposta n−1 dischi, poi il più grande, poi di nuovo gli altri n−1. È divide-et-impera.',
  pseudo: ['function Hanoi(Stack p1, Stack p2, Stack p3, Int n)', '  if n = 1 then', '    p3.Push(p1.Pop())', '  else', '    Hanoi(p1, p3, p2, n − 1)', '    p3.Push(p1.Pop())', '    Hanoi(p2, p1, p3, n − 1)', '  end if'],
  fields: [{ key: 'n', label: 'Numero di dischi', type: 'number', min: 1, max: 6 }],
  defaults: { n: 4 },
  random: (r) => ({ n: r.int(3, 5) }),
  run({ n }) {
    const N = Math.max(1, Math.min(6, Number(n) || 3))
    const pegs: number[][] = [Array.from({ length: N }, (_, i) => N - i), [], []]
    const R = new Rec()
    let moves = 0
    const v = (moving?: number): View => ({ kind: 'pegs', pegs: pegs.map((p) => [...p]), n: N, moving })
    R.push(v(), `${N} dischi sul primo piolo. Servono 2^${N} − 1 = ${2 ** N - 1} mosse.`, 1, { n: N })
    const go = (a: number, b: number, c: number, k: number) => {
      if (k === 1) {
        const d = pegs[a][pegs[a].length - 1]
        if (moves < 3 || moves === 2 ** N - 2) {
          R.push(v(), `Mossa ${moves + 1}.`, 3, { mosse: moves }, { type: 'choice', prompt: `Su quale piolo va il disco ${d} (ora sul piolo ${a + 1})?`, options: ['Piolo 1', 'Piolo 2', 'Piolo 3'], answer: c, hint: 'Con n dispari il primo disco va sul piolo di destinazione, con n pari su quello di appoggio.' })
        }
        pegs[c].push(pegs[a].pop()!)
        moves++
        R.push(v(d), `Il disco ${d} va dal piolo ${a + 1} al piolo ${c + 1}.`, 3, { mosse: moves })
        return
      }
      go(a, c, b, k - 1)
      const d = pegs[a][pegs[a].length - 1]
      pegs[c].push(pegs[a].pop()!)
      moves++
      R.push(v(d), `Il disco ${d}, il più grande del sottoproblema, va dal piolo ${a + 1} al piolo ${c + 1}.`, 6, { mosse: moves })
      go(b, a, c, k - 1)
    }
    go(0, 1, 2, N)
    R.push(v(), `Finito in ${moves} mosse. T(n) = 2T(n−1) + 1 = 2ⁿ − 1.`, 8)
    return R.frames
  },
  costs: [{ op: 'Hanoi', worst: 'Θ(2ⁿ)', note: 'T(n) = 2T(n−1) + 1' }],
  explain: `## Problema
Spostare \`n\` dischi dal piolo 1 al 3, uno alla volta, senza mai mettere un disco più grande su uno più piccolo.

## Soluzione divide-et-impera
1. Sposta \`n−1\` dischi da 1 a 2 (usando 3 come appoggio).
2. Sposta il disco più grande da 1 a 3.
3. Sposta \`n−1\` dischi da 2 a 3.

## Costo
\`T(1) = 1\`, \`T(n) = 2T(n−1) + 1\`. Per iterazione si trova \`T(n) = 2ⁿ − 1\`. Il Master Theorem **non si applica** (il sottoproblema è \`n−1\`, non \`n/b\`). Si dimostra che \`2ⁿ − 1\` mosse sono anche il minimo.`,
}

/* ------------------------------ Resto greedy ----------------------------- */
export const restoGreedy: Algorithm = {
  id: 'resto',
  name: 'Problema del resto (greedy)',
  chapter: 10,
  blurb: 'Prende sempre la moneta più grande possibile. Dà il resto migliore solo con i sistemi canonici.',
  pseudo: ['function RestoGreedy(Int R, Int T[1…n]) → Integer', '  OrdinaDecrescente(T)', '  nm = 0, i = 1', '  while R > 0 and i ≤ n do', '    if R ≥ T[i] then', '      R = R − T[i]', '      nm = nm + 1', '    else', '      i = i + 1', '    end if', '  end while', '  if R > 0 then Error("resto non erogabile")', '  else return nm'],
  fields: [
    { key: 'R', label: 'Resto R (centesimi)', type: 'number', min: 1, max: 999 },
    { key: 'T', label: 'Tagli disponibili', type: 'numbers', maxLen: 8 },
  ],
  defaults: { R: 389, T: [200, 100, 50, 20, 10, 5, 2, 1] },
  random: (r) => (r.next() < 0.6 ? { R: r.int(30, 499), T: [200, 100, 50, 20, 10, 5, 2, 1] } : { R: r.int(10, 40), T: r.pick([[6, 5, 4, 3], [10, 6, 1], [12, 5, 1], [8, 5, 4]]) }),
  run({ R: R0, T }) {
    const coins = dati(T, [5, 2, 1], (x) => x > 0).slice().sort((a, b) => b - a)
    let R = Number(R0) || 1
    const cnt = new Array(coins.length).fill(0)
    const Rr = new Rec()
    const view = (tn: Record<number, Tone> = {}): View => ({
      kind: 'stack',
      views: [
        { kind: 'array', title: 'Tagli (ordinati)', cells: coins.map((c, i) => ({ id: `t${i}`, v: c })), tones: tn, showIndex: true },
        { kind: 'array', title: 'Monete usate per taglio', key: 'N', cells: cnt.map((c, i) => ({ id: `n${i}`, v: c })), showIndex: true },
      ],
    })
    Rr.push(view(), `Devo dare ${R} di resto.`, 2, { R })
    let nm = 0
    let i = 0
    let asks = 0
    while (R > 0 && i < coins.length) {
      if (R >= coins[i]) {
        const k = Math.floor(R / coins[i])
        if (asks++ < 4) Rr.push(view({ [i]: 'active' }), `R = ${R}, taglio corrente ${coins[i]}.`, 5, { R, i: i + 1, nm }, { type: 'number', prompt: `Quante monete da ${coins[i]} userà il greedy?`, answer: k, hint: `⌊${R} / ${coins[i]}⌋` })
        R -= k * coins[i]
        nm += k
        cnt[i] += k
        Rr.push(view({ [i]: 'done' }), `Prendo ${k} × ${coins[i]} e resta ${R}.`, 7, { R, i: i + 1, nm })
      }
      i++
    }
    Rr.push(view(), R > 0 ? `Resta ${R}, e il greedy non riesce a darlo.` : `In tutto le monete sono ${nm}.`, R > 0 ? 12 : 13, { nm })
    return Rr.frames
  },
  explain: `## Strategia greedy
A ogni passo fai la scelta che **sembra migliore adesso** e non torni mai indietro. Qui è la moneta più grande che non supera il resto.

## Quando funziona
Con l'euro (200, 100, 50, 20, 10, 5, 2, 1) il greedy è ottimo, perché è un **sistema monetario canonico**. In generale **no**. Con tagli \`[6, 5, 4, 3]\` e \`R = 13\` il greedy prende 6 + 6 e resta 1 (fallisce), mentre 5 + 4 + 4 funziona. Per questi casi serve la **programmazione dinamica** (vedi Imbianchino preciso).`,
}

/* ---------------------------- Imbianchino preciso ------------------------- */
export const imbianchino: Algorithm = {
  id: 'imbianchino',
  name: 'Imbianchino preciso (min barattoli)',
  chapter: 10,
  important: true,
  blurb: 'Vuoi comprare la vernice giusta con meno barattoli possibile. Si calcola m[L] = min su i di 1 + m[L − vol[i]], e la stessa idea risolve il resto con tagli qualsiasi.',
  pseudo: ['function MinBarattoli(Int L, Int vol[1…n]) → Int', '  m[0] = 0', '  for l = 1, …, L do', '    m[l] = ∞', '    for i = 1, …, n do', '      if vol[i] ≤ l and 1 + m[l − vol[i]] < m[l] then', '        m[l] = 1 + m[l − vol[i]]', '      end if', '    end for', '  end for', '  return m[L]          ▷ ∞ = impossibile'],
  fields: [
    { key: 'L', label: 'Litri L', type: 'number', min: 1, max: 24 },
    { key: 'vol', label: 'Capacità barattoli vol[]', type: 'numbers', maxLen: 6 },
  ],
  defaults: { L: 13, vol: [6, 5, 4, 3] },
  random: (r) => ({ L: r.int(8, 20), vol: [...new Set(ints(r, r.int(2, 4), 2, 9))] }),
  run({ L, vol }) {
    const Lm = Math.max(1, Math.min(24, Number(L) || 10))
    const v = dati(vol, [3, 2], (x) => x > 0)
    const m: number[] = new Array(Lm + 1).fill(INF)
    const from: number[] = new Array(Lm + 1).fill(-1)
    m[0] = 0
    const R = new Rec()
    const view = (tn: Record<number, Tone> = {}): View => ({
      kind: 'stack',
      views: [
        { kind: 'array', title: 'vol', key: 'V', cells: v.map((x, i) => ({ id: `v${i}`, v: x })), showIndex: true },
        { kind: 'array', title: 'm[l] = minimo numero di barattoli per l litri', key: 'M', cells: m.map((x, i) => ({ id: `m${i}`, v: fmt(x) })), tones: tn, indexBase: 0, showIndex: true },
      ],
    })
    R.push(view({ 0: 'done' }), 'Il caso base è m[0] = 0, cioè zero litri e zero barattoli.', 2)
    let asks = 0
    for (let l = 1; l <= Lm; l++) {
      let best = INF
      let arg = -1
      for (let i = 0; i < v.length; i++) if (v[i] <= l && 1 + m[l - v[i]] < best) { best = 1 + m[l - v[i]]; arg = i }
      const deps: Record<number, Tone> = {}
      v.forEach((x) => { if (x <= l) deps[l - x] = 'compare' })
      const ask = asks < 6 && l >= 3 && (l % 2 === 1 || l === Lm)
      if (ask) asks++
      R.push(view({ ...deps, [l]: 'active' }), `Per m[${l}] guardo m[${l} − vol[i]] per ogni barattolo che ci sta.`, 6, { l }, ask ? { type: 'number', prompt: `Quanto vale m[${l}]? (scrivi -1 se impossibile)`, answer: best === INF ? -1 : best, hint: `min tra ${v.filter((x) => x <= l).map((x) => `1 + m[${l - x}]`).join(', ') || 'nessuna opzione'}` } : undefined)
      m[l] = best
      from[l] = arg
      R.push(view({ [l]: best === INF ? 'bad' : 'done' }), best === INF ? `m[${l}] = ∞, con questi barattoli non si può.` : `m[${l}] = ${best} (ultimo barattolo da ${v[arg]}).`, 7, { l })
    }
    const path: Record<number, Tone> = {}
    const used: number[] = []
    if (m[Lm] < INF) {
      let l = Lm
      while (l > 0) {
        path[l] = 'path'
        used.push(v[from[l]])
        l -= v[from[l]]
      }
      path[0] = 'path'
    }
    R.push(view(path), m[Lm] === INF ? `Impossibile ottenere esattamente ${Lm} litri.` : `Bastano ${m[Lm]} barattoli (${used.join(' + ')} = ${Lm}).`, 11)
    return R.frames
  },
  costs: [{ op: 'MinBarattoli (DP)', worst: 'Θ(L · n)', note: 'pseudo-polinomiale, la versione ricorsiva è esponenziale' }],
  explain: `## Sottostruttura ottima
\`m(0) = 0\`, e se nessun barattolo ci sta \`m(L) = ∞\`. Altrimenti
\`m(L) = min { 1 + m(L − vol[i]) : vol[i] ≤ L }\`.

## Perché non divide-et-impera puro
La ricorsione diretta ricalcola gli stessi sottoproblemi moltissime volte (albero esponenziale). Ma i sottoproblemi distinti sono solo \`L + 1\`, e li calcoliamo **una volta sola**, dal più piccolo al più grande, in una tabella. Questa è la **programmazione dinamica**.

## Costo
\`Θ(L · n)\` tempo, \`Θ(L)\` spazio. È **pseudo-polinomiale**, cioè polinomiale nel valore \`L\`, non nella sua dimensione in bit.

## Ricostruire la soluzione
Si memorizza quale barattolo ha dato il minimo e si risale da \`L\`.`,
}

/* ------------------------------- Knapsack -------------------------------- */
export function knapsackTable(p: number[], v: number[], P: number) {
  const n = p.length
  const V = Array.from({ length: n + 1 }, () => new Array(P + 1).fill(0))
  for (let i = 1; i <= n; i++)
    for (let j = 0; j <= P; j++) {
      V[i][j] = V[i - 1][j]
      if (p[i - 1] <= j) V[i][j] = Math.max(V[i][j], V[i - 1][j - p[i - 1]] + v[i - 1])
    }
  return V
}

export const knapsack: Algorithm = {
  id: 'knapsack',
  name: 'Problema dello zaino 0/1',
  chapter: 10,
  important: true,
  blurb: 'Hai uno zaino che regge un certo peso e devi scegliere cosa portare. Per ogni oggetto ci si chiede se conviene prenderlo o lasciarlo, con V[i, j] = max(V[i−1, j], V[i−1, j − p[i]] + v[i]).',
  pseudo: ['function Zaino(Int p[1..n], Int v[1..n], Int P) → Int', '  for j = 0, …, P do V[0, j] = 0', '  for i = 1, …, n do', '    for j = 0, …, P do', '      V[i, j] = V[i − 1, j]                    ▷ non prendo i', '      if p[i] ≤ j and V[i − 1, j − p[i]] + v[i] > V[i, j] then', '        V[i, j] = V[i − 1, j − p[i]] + v[i]      ▷ prendo i', '        K[i, j] = true', '      end if', '  return V[n, P]'],
  fields: [
    { key: 'p', label: 'Pesi p[]', type: 'numbers', maxLen: 6 },
    { key: 'v', label: 'Valori v[]', type: 'numbers', maxLen: 6 },
    { key: 'P', label: 'Capacità P', type: 'number', min: 1, max: 12 },
  ],
  defaults: { p: [2, 3, 4, 5], v: [3, 4, 5, 6], P: 7 },
  random: (r) => {
    const n = r.int(3, 5)
    return { p: ints(r, n, 1, 6), v: ints(r, n, 1, 12), P: r.int(5, 10) }
  },
  run({ p, v, P }) {
    let pp = dati(p, [1, 2]).map((x) => Math.max(1, Math.round(x)))
    let vv = dati(v, [1, 2])
    const n = Math.min(pp.length, vv.length, 6)
    pp = pp.slice(0, n)
    vv = vv.slice(0, n)
    const Pm = Math.max(1, Math.min(12, Number(P) || 5))
    const V: (number | null)[][] = Array.from({ length: n + 1 }, (_, i) => new Array(Pm + 1).fill(i === 0 ? 0 : null))
    const R = new Rec()
    const rowHeads = ['∅', ...pp.map((x, i) => `${i + 1} (p${x}, v${vv[i]})`)]
    const colHeads = Array.from({ length: Pm + 1 }, (_, j) => j)
    const view = (tn: Record<string, Tone> = {}): View => ({ kind: 'matrix', cells: V.map((r) => [...r]), rowHeads, colHeads, tones: tn, corner: 'i \\ j' })
    R.push(view(), 'Nella riga 0, senza oggetti, il valore è 0 per ogni capacità.', 2)
    let asks = 0
    for (let i = 1; i <= n; i++) {
      for (let j = 0; j <= Pm; j++) {
        const no = V[i - 1][j] as number
        const yes = pp[i - 1] <= j ? (V[i - 1][j - pp[i - 1]] as number) + vv[i - 1] : -1
        const val = Math.max(no, yes)
        const tn: Record<string, Tone> = { [`${i},${j}`]: 'active', [`${i - 1},${j}`]: 'compare' }
        if (yes >= 0) tn[`${i - 1},${j - pp[i - 1]}`] = 'compare'
        const ask = asks < 8 && j >= 2 && (i + j) % 3 === 0
        if (ask) asks++
        if (ask || j === pp[i - 1] || j === Pm) {
          R.push(view(tn), yes >= 0 ? `Per V[${i},${j}], se non lo prendo ho ${no}, se lo prendo ho V[${i - 1},${j - pp[i - 1]}] + ${vv[i - 1]} = ${yes}.` : `Per V[${i},${j}] l’oggetto ${i} pesa ${pp[i - 1]} e non ci sta, quindi resta ${no}.`, yes >= 0 ? 6 : 5, { i, j }, ask ? { type: 'number', prompt: `Quanto vale V[${i}, ${j}]?`, answer: val, hint: `max(V[${i - 1},${j}]${yes >= 0 ? `, V[${i - 1},${j - pp[i - 1]}] + ${vv[i - 1]}` : ''})` } : undefined)
        }
        V[i][j] = val
      }
      R.push(view(Object.fromEntries(Array.from({ length: Pm + 1 }, (_, j) => [`${i},${j}`, 'done' as Tone]))), `Riga ${i} completata.`, 3, { i })
    }
    // ricostruzione
    const path: Record<string, Tone> = {}
    const chosen: number[] = []
    let j = Pm
    for (let i = n; i > 0; i--) {
      path[`${i},${j}`] = 'path'
      if (V[i][j] !== V[i - 1][j]) {
        chosen.push(i)
        j -= pp[i - 1]
      }
    }
    path[`0,${j}`] = 'path'
    R.push(view(path), `Il valore massimo è V[${n},${Pm}] = ${V[n][Pm]}. Gli oggetti scelti sono {${chosen.reverse().join(', ')}}.`, 10)
    return R.frames
  },
  costs: [{ op: 'Zaino 0/1 (DP)', worst: 'Θ(n · P)', note: 'pseudo-polinomiale' }],
  explain: `## Problema
\`n\` oggetti con peso \`p[i]\` e valore \`v[i]\`, zaino di capacità \`P\`. Ogni oggetto si prende **al massimo una volta**. Massimizza il valore senza superare \`P\`.

## Il greedy fallisce
Né "prendi il più prezioso" né "prendi il miglior rapporto valore/peso" garantiscono l'ottimo (il secondo funziona solo per lo zaino **frazionario**).

## Sottoproblemi
\`V[i, j]\` è il valore massimo usando i primi \`i\` oggetti con capacità \`j\`.
- \`V[0, j] = 0\`
- se \`p[i] > j\` allora \`V[i, j] = V[i−1, j]\`
- altrimenti \`V[i, j] = max(V[i−1, j], V[i−1, j − p[i]] + v[i])\`

## Ricostruzione
Parti da \`V[n, P]\`. Se \`V[i, j] ≠ V[i−1, j]\` l'oggetto \`i\` è stato preso e \`j = j − p[i]\` (oppure usa la matrice \`K\`).

## Costo
\`Θ(nP)\`, quindi è pseudo-polinomiale.`,
}

/* ------------------------ Sottovettore somma massima ---------------------- */
export const maxSubarray: Algorithm = {
  id: 'max-subarray',
  name: 'Sottovettore di somma massima',
  chapter: 10,
  important: true,
  blurb: 'Trova il tratto di numeri vicini con la somma più grande. Provandoli tutti costa Θ(n³), con divide-et-impera Θ(n log n), con la programmazione dinamica Θ(n) grazie a S[i] = max(S[i−1] + V[i], V[i]).',
  pseudo: ['function SottovettoreMax(Real V[1…n]) → Real', '  S[1] = V[1]', '  imax = 1', '  for i = 2, …, n do', '    if S[i − 1] + V[i] ≥ V[i] then', '      S[i] = S[i − 1] + V[i]', '    else', '      S[i] = V[i]', '    end if', '    if S[i] > S[imax] then', '      imax = i', '    end if', '  end for', '  return S[imax]'],
  fields: [{ key: 'V', label: 'Vettore V (anche negativi)', type: 'numbers', maxLen: 14 }],
  defaults: { V: [3, -5, 10, 2, -3, 1, 4, -8, 7, -6, -1] },
  random: (r) => ({ V: ints(r, r.int(8, 12), -9, 9) }),
  run({ V }) {
    const v = dati(V, [1, -2, 3])
    const n = v.length
    const S: (number | null)[] = new Array(n).fill(null)
    const R = new Rec()
    const view = (tv: Record<number, Tone> = {}, ts: Record<number, Tone> = {}): View => ({
      kind: 'stack',
      views: [
        { kind: 'array', title: 'V', cells: v.map((x, i) => ({ id: `v${i}`, v: x })), tones: tv, showIndex: true },
        { kind: 'array', title: 'S[i] = somma massima di un sottovettore che finisce in i', key: 'S', cells: S.map((x, i) => ({ id: `s${i}`, v: x ?? '' })), tones: ts, showIndex: true },
      ],
    })
    S[0] = v[0]
    let imax = 0
    R.push(view({ 0: 'active' }, { 0: 'done' }), 'S[1] = V[1].', 2, { imax: 1 })
    let asks = 0
    for (let i = 1; i < n; i++) {
      const ext = (S[i - 1] as number) + v[i]
      const val = ext >= v[i] ? ext : v[i]
      const ask = asks < 6 && i % 2 === 1
      if (ask) asks++
      R.push(view({ [i]: 'active' }, { [i - 1]: 'compare' }), `Per S[${i + 1}], estendo (S[${i}] + V[${i + 1}] = ${ext}) o riparto da V[${i + 1}] = ${v[i]}?`, 5, { i: i + 1, imax: imax + 1 }, ask ? { type: 'number', prompt: `Quanto vale S[${i + 1}]?`, answer: val, hint: `max(${S[i - 1]} + ${v[i]}, ${v[i]})` } : undefined)
      S[i] = val
      if (val > (S[imax] as number)) imax = i
      R.push(view({}, { [i]: ext >= v[i] ? 'done' : 'swap', [imax]: 'path' }), ext >= v[i] ? `Estendo, S[${i + 1}] = ${val}.` : `Riparto, S[${i + 1}] = ${val}.`, ext >= v[i] ? 6 : 8, { i: i + 1, imax: imax + 1 })
    }
    let start = imax
    while (S[start] !== v[start]) start--
    const tv: Record<number, Tone> = {}
    for (let k = start; k <= imax; k++) tv[k] = 'path'
    R.push(view(tv, { [imax]: 'path' }), `La somma massima è ${S[imax]}, con il sottovettore V[${start + 1}..${imax + 1}]. L’inizio si trova risalendo finché S[i] = V[i].`, 14)
    return R.frames
  },
  costs: [
    { op: 'Forza bruta (3 cicli)', worst: 'Θ(n³)' },
    { op: 'Forza bruta con somme incrementali', worst: 'Θ(n²)' },
    { op: 'Divide-et-impera', worst: 'Θ(n log n)', note: 'T(n) = 2T(n/2) + Θ(n)' },
    { op: 'Programmazione dinamica (Kadane)', worst: 'Θ(n)' },
  ],
  explain: `## Problema
Dato \`V[1..n]\` (anche negativi), trova il sottovettore **non vuoto** di elementi contigui con somma massima.

## Quattro soluzioni
1. In **Θ(n³)**, per ogni \`(i, j)\` si ricalcola la somma.
2. In **Θ(n²)**, per ogni \`i\` si accumula la somma mentre \`j\` avanza.
3. In **Θ(n log n)** con divide-et-impera, perché la soluzione sta tutta a sinistra di \`m\`, tutta a destra, oppure **attraversa** \`m\` (si calcola con due scansioni lineari).
4. In **Θ(n)** con la programmazione dinamica, dove \`S[i]\` è la miglior somma di un sottovettore che **termina in i**. Conviene estendere quello che termina in \`i−1\` solo se \`S[i−1] ≥ 0\`, cioè \`S[i] = max(S[i−1] + V[i], V[i])\`. La risposta è \`max S[i]\`.

Con la versione ottimizzata bastano due variabili (\`cur\`, \`best\`) e lo spazio è \`O(1)\`.`,
}

/* ------------------------------- Fibonacci ------------------------------- */
export const fibonacci: Algorithm = {
  id: 'fibonacci',
  name: 'Fibonacci, con ricorsione e con memoization',
  chapter: 10,
  blurb: 'Con la ricorsione semplice costa Θ(φⁿ). Se salvi i risultati già calcolati scende a Θ(n).',
  pseudo: (inp) =>
    inp.mode === 'memo'
      ? ['function FibMem(Int n) → Int', '  if cache[n] ≠ −1 then return cache[n]', '  if n = 1 or n = 2 then', '    cache[n] = 1', '  else', '    cache[n] = FibMem(n − 1) + FibMem(n − 2)', '  end if', '  return cache[n]']
      : ['function FibRic(Int n) → Int', '  if n = 1 or n = 2 then', '    return 1', '  else', '    return FibRic(n − 1) + FibRic(n − 2)', '  end if'],
  fields: [
    { key: 'mode', label: 'Versione', type: 'select', options: [{ value: 'ric', label: 'Ricorsiva (esponenziale)' }, { value: 'memo', label: 'Con memoization (lineare)' }] },
    { key: 'n', label: 'n', type: 'number', min: 1, max: 7 },
  ],
  defaults: { mode: 'ric', n: 6 },
  random: (r) => ({ mode: r.pick(['ric', 'memo']), n: r.int(4, 7) }),
  run({ mode, n }) {
    const N = Math.max(1, Math.min(7, Number(n) || 5))
    const nodes: TreeView['nodes'] = {}
    let id = 0
    const cache: number[] = new Array(N + 1).fill(-1)
    const R = new Rec()
    let calls = 0
    const view = (): View => ({ kind: 'stack', views: [{ kind: 'tree', nodes: JSON.parse(JSON.stringify(nodes)), roots: nodes.f0 ? ['f0'] : [] }, ...(mode === 'memo' ? [{ kind: 'array' as const, title: 'cache', key: 'C', cells: cache.slice(1).map((c, i) => ({ id: `c${i}`, v: c })), showIndex: true }] : [])] })
    let asked = false
    const go = (k: number, parent: string | null): number => {
      const me = `f${id++}`
      calls++
      nodes[me] = { id: me, label: `F(${k})`, children: [], tone: 'active' }
      if (parent) nodes[parent].children.push(me)
      if (mode === 'memo' && cache[k] !== -1) {
        nodes[me].tone = 'path'
        nodes[me].sub = `= ${cache[k]} (cache)`
        R.push(view(), `F(${k}) è già in cache, non serve ricalcolarlo.`, 2, { chiamate: calls })
        return cache[k]
      }
      R.push(view(), `Chiamata F(${k}).`, mode === 'memo' ? 3 : 2, { chiamate: calls })
      let res: number
      if (k <= 2) res = 1
      else res = go(k - 1, me) + go(k - 2, me)
      if (mode === 'memo') cache[k] = res
      nodes[me].tone = 'done'
      nodes[me].sub = `= ${res}`
      if (!asked && k >= 3) {
        asked = true
        R.push(view(), `F(${k}) restituisce.`, 5, { chiamate: calls }, { type: 'number', prompt: `Quanto vale F(${k})?`, answer: res })
      } else R.push(view(), `F(${k}) = ${res}.`, mode === 'memo' ? 6 : 5, { chiamate: calls })
      return res
    }
    const total = (() => {
      const f = (k: number): number => (k <= 2 ? 1 : f(k - 1) + f(k - 2) + 1)
      return f(N)
    })()
    R.push({ kind: 'text', lines: [`Calcoliamo F(${N}).`] }, 'Inizio.', 1, {}, mode === 'ric' && N >= 4 ? { type: 'number', prompt: `Quante chiamate totali farà FibRic(${N})?`, answer: total, hint: 'C(n) = C(n−1) + C(n−2) + 1, con C(1) = C(2) = 1.' } : undefined)
    const res = go(N, null)
    R.push(view(), `F(${N}) = ${res} con ${calls} chiamate${mode === 'ric' ? ' (crescono come φⁿ ≈ 1.618ⁿ)' : ' (lineari in n)'}.`, mode === 'memo' ? 8 : 5)
    return R.frames
  },
  costs: [
    { op: 'FibRic', worst: 'Θ(φⁿ)', note: 'T(n) = T(n−1) + T(n−2) + 1' },
    { op: 'FibMemoization / FibIter', worst: 'Θ(n)', note: 'spazio Θ(n)' },
    { op: 'Fib con 3 variabili', worst: 'Θ(n)', note: 'spazio Θ(1)' },
  ],
  explain: `## Il problema della ricorsione
\`FibRic(n)\` richiama \`FibRic(n−1)\` e \`FibRic(n−2)\`, che a loro volta ricalcolano gli stessi valori. L'albero delle chiamate ha \`Θ(φⁿ)\` nodi, con \`φ ≈ 1.618\`.

## Memoization (top-down)
Si salva ogni risultato in \`cache[]\`, così ogni \`F(k)\` viene calcolato **una sola volta**. Il tempo è \`Θ(n)\`.

## Iterativa (bottom-up)
Riempie \`f[1..n]\` da sinistra. Poiché servono solo gli ultimi due valori, bastano **3 variabili** e lo spazio è \`O(1)\`.

## Quando si usa la programmazione dinamica
Quando gli stessi sottoproblemi tornano più volte, come qui. Se il problema chiede un massimo o un minimo serve anche la **sottostruttura ottima**.`,
}

/* ------------------------------ Seam Carving ----------------------------- */
export const seamCarving: Algorithm = {
  id: 'seam-carving',
  name: 'Seam Carving',
  chapter: 10,
  blurb: 'Serve a stringere una foto senza rovinare le parti importanti. Si cerca la cucitura verticale di peso minimo con W[i, j] = E[i, j] + min dei tre vicini sopra.',
  pseudo: ['function CalcolaW(Real E[1..M, 1..N])', '  for j = 1, …, N do W[1, j] = E[1, j]', '  for i = 2, …, M do', '    for j = 1, …, N do', '      m = W[i − 1, j]', '      if j > 1 and W[i − 1, j − 1] < m then m = W[i − 1, j − 1]', '      if j < N and W[i − 1, j + 1] < m then m = W[i − 1, j + 1]', '      W[i, j] = E[i, j] + m', '  return W', 'Per trovare la cucitura parti dal minimo dell’ultima riga e risali scegliendo il vicino minimo'],
  fields: [{ key: 'E', label: 'Matrice E (righe separate da punto e virgola)', type: 'text' }],
  defaults: { E: '1 0 2 9 8; 9 2 8 4 7; 8 8 1 7 8; 1 0 6 5 7' },
  random: (r) => {
    const M = r.int(4, 5)
    const N = r.int(4, 6)
    return { E: Array.from({ length: M }, () => ints(r, N, 0, 9).join(' ')).join('; ') }
  },
  run({ E }) {
    let rows = String(E)
      .split(';')
      .map((r) => nums(r, []))
      .filter((r) => r.length)
    if (!rows.length) rows = [[1, 2], [3, 4]]
    const N = Math.min(...rows.map((r) => r.length))
    rows = rows.map((r) => r.slice(0, N))
    const M = rows.length
    const W: (number | null)[][] = rows.map(() => new Array(N).fill(null))
    const R = new Rec()
    const view = (tn: Record<string, Tone> = {}): View => ({
      kind: 'stack',
      row: true,
      views: [
        { kind: 'matrix', title: 'E (importanza)', cells: rows, rowHeads: rows.map((_, i) => i + 1), colHeads: rows[0].map((_, j) => j + 1) },
        { kind: 'matrix', title: 'W (peso minimo di una cucitura fino a qui)', cells: W.map((r) => [...r]), rowHeads: rows.map((_, i) => i + 1), colHeads: rows[0].map((_, j) => j + 1), tones: tn },
      ],
    })
    for (let j = 0; j < N; j++) W[0][j] = rows[0][j]
    R.push(view(Object.fromEntries(rows[0].map((_, j) => [`0,${j}`, 'done' as Tone]))), 'Nella prima riga W[1, j] = E[1, j].', 2)
    let asks = 0
    for (let i = 1; i < M; i++) {
      for (let j = 0; j < N; j++) {
        const cand = [j - 1, j, j + 1].filter((c) => c >= 0 && c < N)
        const m = Math.min(...cand.map((c) => W[i - 1][c] as number))
        const val = rows[i][j] + m
        const tn: Record<string, Tone> = { [`${i},${j}`]: 'active' }
        cand.forEach((c) => (tn[`${i - 1},${c}`] = 'compare'))
        const ask = asks < 6 && (i * N + j) % 3 === 1
        if (ask) asks++
        R.push(view(tn), `W[${i + 1},${j + 1}] = E[${i + 1},${j + 1}] + min(${cand.map((c) => W[i - 1][c]).join(', ')}).`, 8, { i: i + 1, j: j + 1 }, ask ? { type: 'number', prompt: `Quanto vale W[${i + 1}, ${j + 1}]?`, answer: val, hint: `${rows[i][j]} + ${m}` } : undefined)
        W[i][j] = val
      }
    }
    // cucitura
    let j = 0
    for (let c = 1; c < N; c++) if ((W[M - 1][c] as number) < (W[M - 1][j] as number)) j = c
    const path: Record<string, Tone> = { [`${M - 1},${j}`]: 'path' }
    const seam = [j]
    for (let i = M - 1; i > 0; i--) {
      const cand = [j - 1, j, j + 1].filter((c) => c >= 0 && c < N)
      let b = cand[0]
      for (const c of cand) if ((W[i - 1][c] as number) < (W[i - 1][b] as number)) b = c
      j = b
      seam.unshift(j)
      path[`${i - 1},${j}`] = 'path'
    }
    R.push(view(path), `La cucitura di peso minimo vale ${Math.min(...(W[M - 1] as number[]))} e passa per le colonne ${seam.map((c) => c + 1).join(' → ')}.`, 10)
    return R.frames
  },
  costs: [{ op: 'Forza bruta', worst: 'O(N · 3^M)' }, { op: 'DP (CalcolaW + TrovaCucitura)', worst: 'Θ(M · N)' }],
  explain: `## Problema
Ridimensionare un'immagine togliendo una **cucitura verticale**, cioè un pixel per riga, ciascuno nella stessa colonna del precedente o in una adiacente. Si vuole quella di **peso (importanza) minimo**.

## DP
\`W[i, j]\` è il peso minimo di una cucitura che parte dalla prima riga e arriva al pixel \`(i, j)\`.
\`W[1, j] = E[1, j]\`, \`W[i, j] = E[i, j] + min(W[i−1, j−1], W[i−1, j], W[i−1, j+1])\`.

La cucitura ottima termina nel minimo dell'ultima riga. Si ricostruisce **risalendo** e scegliendo ogni volta il vicino minimo nella riga sopra.

## Costo
\`Θ(MN)\` contro le \`O(3^M)\` cuciture possibili.`,
}

/* ------------------------------ Levenshtein ------------------------------ */
export function levTable(a: string, b: string) {
  const L = Array.from({ length: a.length + 1 }, (_, i) => Array.from({ length: b.length + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)))
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++) L[i][j] = Math.min(L[i - 1][j] + 1, L[i][j - 1] + 1, L[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
  return L
}

export const levenshtein: Algorithm = {
  id: 'levenshtein',
  name: 'Distanza di Levenshtein',
  chapter: 10,
  important: true,
  blurb: 'Minimo numero di inserimenti, cancellazioni e sostituzioni per trasformare S in T.',
  pseudo: ['function Levenshtein(Char S[1..n], Char T[1..m]) → Int', '  for i = 0, …, n do L[i, 0] = i', '  for j = 0, …, m do L[0, j] = j', '  for i = 1, …, n do', '    for j = 1, …, m do', '      if S[i] = T[j] then c = 0 else c = 1', '      L[i, j] = min{ L[i − 1, j] + 1,        ▷ cancello S[i]', '                     L[i, j − 1] + 1,        ▷ inserisco T[j]', '                     L[i − 1, j − 1] + c }   ▷ sostituisco / copio', '  return L[n, m]'],
  fields: [
    { key: 'S', label: 'Stringa S', type: 'text', maxLen: 8 },
    { key: 'T', label: 'Stringa T', type: 'text', maxLen: 8 },
  ],
  defaults: { S: 'GATTO', T: 'GELATO' },
  random: (r) => {
    const pairs = [['CASA', 'COSA'], ['LIBRO', 'LIBRA'], ['SOLE', 'SALE'], ['PANE', 'PIANO'], ['ALBERO', 'LABBRO'], ['MARE', 'AMARO'], ['RETE', 'TRENO'], ['FIORE', 'FERRO'], ['NAVE', 'AVENA'], ['CANE', 'PANCIA'], ['DADO', 'DATO'], ['LUNA', 'LANA']]
    return (([S, T]) => ({ S, T }))(r.pick(pairs))
  },
  run({ S, T }) {
    const a = String(S || 'A').toUpperCase().slice(0, 8)
    const b = String(T || 'B').toUpperCase().slice(0, 8)
    const n = a.length
    const m = b.length
    const L: (number | null)[][] = Array.from({ length: n + 1 }, (_, i) => Array.from({ length: m + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : null)))
    const R = new Rec()
    const view = (tn: Record<string, Tone> = {}): View => ({ kind: 'matrix', cells: L.map((r) => [...r]), rowHeads: ['ε', ...a.split('')], colHeads: ['ε', ...b.split('')], tones: tn, corner: 'S \\ T' })
    R.push(view(), 'Si parte dai casi base. Trasformare un prefisso nella stringa vuota (e viceversa) costa la sua lunghezza.', 2)
    let asks = 0
    for (let i = 1; i <= n; i++)
      for (let j = 1; j <= m; j++) {
        const c = a[i - 1] === b[j - 1] ? 0 : 1
        const val = Math.min((L[i - 1][j] as number) + 1, (L[i][j - 1] as number) + 1, (L[i - 1][j - 1] as number) + c)
        const ask = asks < 8 && (i * 7 + j * 3) % 4 === 0
        if (ask) asks++
        R.push(view({ [`${i},${j}`]: 'active', [`${i - 1},${j}`]: 'compare', [`${i},${j - 1}`]: 'compare', [`${i - 1},${j - 1}`]: 'compare' }), `Per L[${i},${j}] ${c ? `${a[i - 1]} e ${b[j - 1]} sono diverse` : `le lettere sono tutte e due ${a[i - 1]}`}, quindi c = ${c}.`, 7, { i, j, c }, ask ? { type: 'number', prompt: `Quanto vale L[${i}, ${j}]?`, answer: val, hint: `min(${L[i - 1][j]} + 1, ${L[i][j - 1]} + 1, ${L[i - 1][j - 1]} + ${c})` } : undefined)
        L[i][j] = val
      }
    // cammino
    const path: Record<string, Tone> = {}
    let i = n
    let j = m
    const ops: string[] = []
    while (i > 0 || j > 0) {
      path[`${i},${j}`] = 'path'
      if (i > 0 && j > 0 && L[i][j] === (L[i - 1][j - 1] as number) + (a[i - 1] === b[j - 1] ? 0 : 1)) {
        if (a[i - 1] !== b[j - 1]) ops.unshift(`sostituisci ${a[i - 1]}→${b[j - 1]}`)
        i--
        j--
      } else if (i > 0 && L[i][j] === (L[i - 1][j] as number) + 1) {
        ops.unshift(`cancella ${a[i - 1]}`)
        i--
      } else {
        ops.unshift(`inserisci ${b[j - 1]}`)
        j--
      }
    }
    path['0,0'] = 'path'
    R.push(view(path), `La distanza è ${L[n][m]}. ${ops.length ? `Le operazioni sono ${ops.join(', ')}` : 'Non serve nessuna operazione'}.`, 10)
    return R.frames
  },
  costs: [{ op: 'Levenshtein (DP)', worst: 'Θ(n · m)', note: 'spazio riducibile a Θ(min(n, m))' }],
  explain: `## Problema
È la distanza di edit tra \`S\` e \`T\`, cioè il minimo numero di **inserimenti**, **cancellazioni** e **sostituzioni** di un carattere.

## Sottoproblemi
\`L[i, j]\` è la distanza tra i prefissi \`S[1..i]\` e \`T[1..j]\`.
- \`L[i, 0] = i\` (cancello tutto), \`L[0, j] = j\` (inserisco tutto)
- \`L[i, j] = min(L[i−1, j] + 1, L[i, j−1] + 1, L[i−1, j−1] + c)\` con \`c = 0\` se \`S[i] = T[j]\`, altrimenti 1.

Ogni cella dipende da **sopra**, **sinistra** e **diagonale**. Si riempie riga per riga.

## Costo
\`Θ(nm)\` tempo. Per la sola distanza bastano due righe.`,
}

/* -------------------------------- Huffman -------------------------------- */
export function huffmanCodes(chars: string[], freq: number[]) {
  type H = { id: string; f: number; c?: string; l?: H; r?: H; order: number }
  let ord = 0
  let Q: H[] = chars.map((c, i) => ({ id: `h${i}`, f: freq[i], c, order: ord++ }))
  let k = chars.length
  const merges: [H, H, H][] = []
  const sortQ = () => Q.sort((a, b) => a.f - b.f || a.order - b.order)
  while (Q.length > 1) {
    sortQ()
    const a = Q.shift()!
    const b = Q.shift()!
    const z: H = { id: `h${k++}`, f: a.f + b.f, l: a, r: b, order: ord++ }
    merges.push([a, b, z])
    Q.push(z)
  }
  const codes: Record<string, string> = {}
  const walk = (t: H, s: string) => {
    if (t.c !== undefined) codes[t.c] = s || '0'
    if (t.l) walk(t.l, s + '0')
    if (t.r) walk(t.r, s + '1')
  }
  if (Q[0]) walk(Q[0], '')
  return { codes, merges, root: Q[0] }
}

export const huffman: Algorithm = {
  id: 'huffman',
  name: 'Codifica di Huffman',
  chapter: 10,
  important: true,
  blurb: 'Fonde ogni volta i due alberi di frequenza minima, e ottiene un codice prefisso ottimo.',
  pseudo: ['function Huffman(Real f[1..n], Char c[1..n]) → Tree', '  Q = MinPriorityQueue', '  for i = 1, …, n do Q.Insert(f[i], new TreeNode(f[i], c[i]))', '  for i = 1, …, n − 1 do', '    z1 = Q.FindMin(); Q.DeleteMin()', '    z2 = Q.FindMin(); Q.DeleteMin()', '    z = new TreeNode(z1.f + z2.f, "")', '    z.left = z1; z.right = z2', '    Q.Insert(z1.f + z2.f, z)', '  end for', '  return Q.FindMin()'],
  fields: [
    { key: 'c', label: 'Caratteri', type: 'text', maxLen: 8 },
    { key: 'f', label: 'Frequenze', type: 'numbers', maxLen: 8 },
  ],
  defaults: { c: 'abcdef', f: [45, 13, 12, 16, 9, 5] },
  random: (r) => {
    const n = r.int(4, 7)
    return { c: 'abcdefgh'.slice(0, n), f: ints(r, n, 2, 40) }
  },
  run({ c, f }) {
    const chars = String(c || 'ab').replace(/[\s,]/g, '').split('').slice(0, 8)
    const fr = nums(f, chars.map(() => 1)).slice(0, chars.length)
    while (fr.length < chars.length) fr.push(1)
    const { codes, merges } = huffmanCodes(chars, fr)
    const nodes: TreeView['nodes'] = {}
    let roots: string[] = chars.map((ch, i) => {
      nodes[`h${i}`] = { id: `h${i}`, label: fr[i], sub: ch, children: [] }
      return `h${i}`
    })
    const R = new Rec()
    const view = (tm: Record<string, Tone> = {}): View => {
      const nn: TreeView['nodes'] = {}
      for (const k in nodes) nn[k] = { ...nodes[k], children: [...nodes[k].children], tone: tm[k] }
      const sorted = [...roots].sort((a, b) => Number(nodes[a].label) - Number(nodes[b].label))
      return insieme([
        { kind: 'tree', nodes: nn, roots: sorted, binary: true },
        deposito('Coda di priorità', 'priorita', sorted.map((x) => (nodes[x].sub ? [nodes[x].label, nodes[x].sub] : nodes[x].label))),
      ])
    }
    R.push(view(), 'Ogni carattere è un albero con un solo nodo, pesato con la sua frequenza.', 3)
    let asks = 0
    for (const [a, b, z] of merges) {
      if (asks++ < 4) R.push(view(), 'Prossima fusione.', 5, undefined, { type: 'pick', target: 'node', prompt: 'Quale albero viene estratto per primo dalla coda (z1)?', answer: [a.id], hint: 'La radice con frequenza minima (a parità, quello inserito prima).' })
      R.push(view({ [a.id]: 'active', [b.id]: 'compare' }), `Estraggo z1 = ${a.f}${a.c ? ` (${a.c})` : ''} e z2 = ${b.f}${b.c ? ` (${b.c})` : ''}.`, 6)
      nodes[z.id] = { id: z.id, label: z.f, children: [a.id, b.id] }
      roots = roots.filter((x) => x !== a.id && x !== b.id).concat(z.id)
      R.push(view({ [z.id]: 'done' }), `Nasce il nodo ${z.f} = ${a.f} + ${b.f}. A sinistra si scrive 0, a destra 1.`, 9)
    }
    const total = chars.reduce((s, ch, i) => s + fr[i] * codes[ch].length, 0)
    R.push({ kind: 'stack', views: [view(), { kind: 'text', title: 'Codici', lines: chars.map((ch, i) => `${ch}: ${codes[ch]}  (f = ${fr[i]})`).concat(`In tutto i bit sono Σ f·|codice| = ${total}`) }] }, 'Codici ottenuti leggendo i cammini radice-foglia.', 11)
    return R.frames
  },
  costs: [{ op: 'Huffman', worst: 'O(n log n)', note: 'con coda di priorità a heap' }],
  explain: `## Codici prefissi
Nessun codice è prefisso di un altro, quindi la decodifica è univoca. Si scende nell'albero (0 = sinistra, 1 = destra) fino a una foglia e si riparte dalla radice.

## Algoritmo greedy
Metti tutti i caratteri in una **coda di priorità** min per frequenza. Per \`n−1\` volte estrai i due alberi con frequenza minima, fondili sotto un nuovo nodo con la somma delle frequenze e reinserisci.

## Ottimalità
Huffman minimizza \`Σ f(c) · profondità(c)\`. Per dimostrarlo si osserva che i due caratteri meno frequenti possono sempre stare come fratelli al livello più profondo di un albero ottimo.

## Costo
\`O(n log n)\` con un heap.`,
}

/* ------------------------------- SJF ------------------------------------- */
export const sjf: Algorithm = {
  id: 'sjf',
  name: 'Shortest Job First',
  chapter: 10,
  blurb: 'Esegue prima i lavori più brevi, così il tempo medio di attesa è il minimo possibile.',
  pseudo: ['function ShortestJobFirst(Int t[1..n]) → Int[1..n]', '  π = OrdinaIndiciCrescente(t)', '  att = 0', '  tot = 0', '  for k = 1, …, n do', '    tot = tot + att', '    att = att + t[π[k]]', '  end for', '  return π'],
  fields: [{ key: 't', label: 'Durate t[]', type: 'numbers', maxLen: 8 }],
  defaults: { t: [6, 2, 8, 3, 5] },
  random: (r) => ({ t: ints(r, r.int(4, 7), 1, 12) }),
  run({ t }) {
    const T = dati(t, [3, 1, 2])
    const order = T.map((_, i) => i).sort((a, b) => T[a] - T[b] || a - b)
    const R = new Rec()
    const items = (k: number, ord: number[]) => ord.map((i, idx) => ({ id: `j${i}`, label: `J${i + 1}`, len: T[i], tone: (idx < k ? 'done' : idx === k ? 'active' : 'idle') as Tone }))
    const totFor = (ord: number[]) => {
      let att = 0
      let tot = 0
      for (const i of ord) {
        tot += att
        att += T[i]
      }
      return tot
    }
    const naive = T.map((_, i) => i)
    R.push({ kind: 'stack', views: [{ kind: 'timeline', title: 'Ordine di arrivo', items: items(-1, naive) }, { kind: 'text', lines: [`Nell’ordine di arrivo l’attesa totale sarebbe ${totFor(naive)}`] }] }, 'Lavori nell’ordine dato.', 1)
    R.push({ kind: 'timeline', title: 'Ordine di arrivo', items: items(-1, naive) }, 'Quale eseguire per primo?', 2, undefined, { type: 'choice', prompt: 'Quale lavoro esegue per primo SJF?', options: T.map((x, i) => `J${i + 1} (durata ${x})`), answer: order[0] })
    let att = 0
    let tot = 0
    for (let k = 0; k < order.length; k++) {
      const wait = att
      tot += att
      att += T[order[k]]
      R.push({ kind: 'timeline', title: 'Ordine SJF', items: items(k, order) }, `Eseguo J${order[k] + 1}, che dura ${T[order[k]]} e ha atteso ${wait}. L’attesa totale sale a ${tot}.`, 6, { k: k + 1, att, tot })
    }
    R.push({ kind: 'stack', views: [{ kind: 'timeline', title: 'Ordine SJF', items: items(order.length, order) }, { kind: 'text', lines: [`Con SJF l’attesa totale è ${tot} (media ${(tot / T.length).toFixed(2)})`, `Nell’ordine di arrivo era ${totFor(naive)}`] }] }, 'SJF è ottimo.', 9)
    return R.frames
  },
  costs: [{ op: 'SJF', worst: 'Θ(n log n)', note: 'domina l’ordinamento' }],
  explain: `## Problema
\`n\` lavori con durate \`t[i]\` su un'unica risorsa. Il tempo di attesa di un lavoro è la somma delle durate di quelli eseguiti prima. Si vuole l'attesa totale più piccola possibile, o quella media, che è lo stesso. È la fila alle poste, dove conviene far passare prima chi deve solo ritirare una busta.

## Greedy
Esegui i lavori in ordine di **durata crescente**. Il lavoro in posizione \`k\` contribuisce \`t·(n−k)\` all'attesa totale. Conviene che i lavori lunghi abbiano un coefficiente piccolo, cioè vengano eseguiti tardi.

## Dimostrazione (scambio)
Se in una soluzione un lavoro più lungo precede uno più corto, scambiarli non aumenta l'attesa totale. Ripetendo si arriva all'ordine SJF.`,
}

/* ------------------------------- Karatsuba ------------------------------- */
export const karatsuba: Algorithm = {
  id: 'karatsuba',
  name: 'Moltiplicazione di interi (Karatsuba)',
  chapter: 10,
  blurb: 'Un modo di moltiplicare numeri molto lunghi facendo tre prodotti al posto di quattro. Costa Θ(n^log₂3) ≈ Θ(n^1.59).',
  pseudo: ['function Karatsuba(Int X, Int Y, Int n) → Int', '  if n = 1 then return X · Y', '  X1, X0 = le n/2 cifre più e meno significative di X', '  Y1, Y0 = le n/2 cifre più e meno significative di Y', '  P2 = Karatsuba(X1, Y1, n/2)', '  P3 = Karatsuba(X0, Y0, n/2)', '  P1 = Karatsuba(X1 + X0, Y1 + Y0, n/2)', '  return P2 · 10ⁿ + (P1 − P2 − P3) · 10^(n/2) + P3'],
  fields: [
    { key: 'X', label: 'X (fino a 4 cifre)', type: 'number', min: 0, max: 9999 },
    { key: 'Y', label: 'Y (fino a 4 cifre)', type: 'number', min: 0, max: 9999 },
  ],
  defaults: { X: 1234, Y: 5678 },
  random: (r) => (r.next() < 0.5 ? { X: r.int(10, 99), Y: r.int(10, 99) } : { X: r.int(1000, 9999), Y: r.int(1000, 9999) }),
  run({ X, Y }) {
    const x0 = Math.abs(Math.round(Number(X) || 0)) % 10000
    const y0 = Math.abs(Math.round(Number(Y) || 0)) % 10000
    const digits = Math.max(String(x0).length, String(y0).length)
    let n = 1
    while (n < digits) n *= 2
    const nodes: TreeView['nodes'] = {}
    let id = 0
    const R = new Rec()
    const view = (): View => ({ kind: 'tree', nodes: JSON.parse(JSON.stringify(nodes)), roots: nodes.k0 ? ['k0'] : [] })
    let asks = 0
    const go = (a: number, b: number, len: number, parent: string | null, tag: string): number => {
      const me = `k${id++}`
      nodes[me] = { id: me, label: `${a}·${b}`, sub: tag, children: [], tone: 'active' }
      if (parent) nodes[parent].children.push(me)
      if (len === 1 || (a < 10 && b < 10)) {
        const res = a * b
        if (asks++ < 2) R.push(view(), `Caso base ${a}·${b}.`, 2, { n: len }, { type: 'number', prompt: `Quanto vale ${a} · ${b}?`, answer: res })
        nodes[me].tone = 'done'
        nodes[me].sub = `${tag} = ${res}`
        R.push(view(), `È il caso base, ${a}·${b} = ${res}.`, 2, { n: len })
        return res
      }
      const half = len / 2
      const p = 10 ** half
      const a1 = Math.floor(a / p)
      const a0 = a % p
      const b1 = Math.floor(b / p)
      const b0 = b % p
      R.push(view(), `Divido e ottengo X1 = ${a1}, X0 = ${a0}, Y1 = ${b1}, Y0 = ${b0}.`, 3, { n: len })
      const P2 = go(a1, b1, half, me, 'P2')
      const P3 = go(a0, b0, half, me, 'P3')
      const P1 = go(a1 + a0, b1 + b0, half, me, 'P1')
      const res = P2 * 10 ** len + (P1 - P2 - P3) * p + P3
      nodes[me].tone = 'done'
      nodes[me].sub = `${tag} = ${res}`
      R.push(view(), `${P2}·10^${len} + (${P1} − ${P2} − ${P3})·10^${half} + ${P3} = ${res}.`, 8, { n: len })
      return res
    }
    const res = go(x0, y0, n, null, 'X·Y')
    R.push(view(), `${x0} × ${y0} = ${res}, con ${id} chiamate. Con 4 chiamate per livello sarebbero state Θ(n²).`, 8)
    return R.frames
  },
  costs: [
    { op: 'Moltiplicazione scolastica', worst: 'Θ(n²)' },
    { op: 'Divide-et-impera con 4 prodotti', worst: 'Θ(n²)', note: 'T(n) = 4T(n/2) + Θ(n)' },
    { op: 'Karatsuba (3 prodotti)', worst: 'Θ(n^log₂3) ≈ Θ(n^1.585)', note: 'T(n) = 3T(n/2) + Θ(n)' },
  ],
  explain: `## Divide-et-impera ingenuo
\`X = X1·10^(n/2) + X0\`, \`Y = Y1·10^(n/2) + Y0\`, quindi
\`XY = X1Y1·10ⁿ + (X1Y0 + X0Y1)·10^(n/2) + X0Y0\`. Sono 4 prodotti di metà dimensione. Da \`T(n) = 4T(n/2) + Θ(n)\` si ha \`α = log₂4 = 2 > 1\`, cioè \`Θ(n²)\`, e non si è guadagnato niente.

## Il trucco di Karatsuba
\`X1Y0 + X0Y1 = (X1 + X0)(Y1 + Y0) − X1Y1 − X0Y0\`. Bastano **3** prodotti, \`P2 = X1Y1\`, \`P3 = X0Y0\`, \`P1 = (X1+X0)(Y1+Y0)\`.

Da \`T(n) = 3T(n/2) + Θ(n)\` si ha \`α = log₂3 ≈ 1.585 > 1\`, quindi \`Θ(n^1.585)\`.`,
}

export const techniqueAlgorithms = [hanoi, restoGreedy, imbianchino, knapsack, maxSubarray, fibonacci, seamCarving, levenshtein, huffman, sjf, karatsuba]
export type { Cell }

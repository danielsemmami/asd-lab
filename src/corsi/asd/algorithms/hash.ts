import type { Algorithm, Tone, View } from '../../../lib/types'
import { distinctInts } from '../../../lib/rng'
import { Rec, deposito, insieme, nums } from './common'

export type Probe = 'linear' | 'quadratic' | 'double' | 'chain'

export function probeSeq(k: number, i: number, m: number, method: Probe, c1 = 0, c2 = 1, m2?: number) {
  const h1 = ((k % m) + m) % m
  if (method === 'linear') return (h1 + i) % m
  if (method === 'quadratic') return (((h1 + c1 * i + c2 * i * i) % m) + m) % m
  const h2 = (k % (m2 ?? m - 1)) + 1
  return (h1 + i * h2) % m
}

// Simula inserimenti; restituisce tabella finale e numero di ispezioni per chiave
export function hashInsertAll(keys: number[], m: number, method: Probe, c1 = 0, c2 = 1, m2?: number) {
  const T: (number | null)[] = new Array(m).fill(null)
  const chains: number[][] = Array.from({ length: m }, () => [])
  const probes: number[] = []
  const pos: number[] = []
  for (const k of keys) {
    if (method === 'chain') {
      const s = ((k % m) + m) % m
      chains[s].unshift(k) // inserimento in testa
      probes.push(1)
      pos.push(s)
      continue
    }
    let placed = -1
    let i = 0
    for (; i < m; i++) {
      const j = probeSeq(k, i, m, method, c1, c2, m2)
      if (T[j] === null) {
        T[j] = k
        placed = j
        break
      }
    }
    probes.push(i + 1)
    pos.push(placed)
  }
  return { T, chains, probes, pos }
}

export const hashTable: Algorithm = {
  id: 'hash',
  name: 'Tabelle hash',
  chapter: 7,
  important: true,
  blurb: 'Ogni chiave dice da sola in quale casella andare. Guarda cosa succede quando due chiavi scelgono la stessa, con le liste o cercando un’altra casella libera.',
  pseudo: (inp) =>
    inp.method === 'chain'
      ? ['function insert(HashTab T, Key k, Data d)', '  tmp = llsearch(T[h(k)], k)', '  if tmp ≠ NIL then', '    tmp.data = d', '  else', '    llinsert(T[h(k)], k, d)   ▷ in testa, O(1)', '  end if']
      : ['function Insert(HashTab T, Key k, Data d)', '  i = 0', '  repeat', '    j = h(k, i)', '    if T[j] == Nil or T[j].key == k or T[j] == Deleted then', '      T[j] = Node(k, d)', '      return', '    end if', '    i = i + 1', '  until i == T.size', '  error "overflow"'],
  fields: [
    { key: 'method', label: 'Metodo', type: 'select', options: [
      { value: 'linear', label: 'Ispezione lineare' },
      { value: 'quadratic', label: 'Ispezione quadratica (c1=0, c2=1)' },
      { value: 'double', label: 'Doppio hashing' },
      { value: 'chain', label: 'Concatenamento' },
    ] },
    { key: 'm', label: 'Dimensione m', type: 'number', min: 5, max: 17 },
    { key: 'keys', label: 'Chiavi da inserire', type: 'numbers', maxLen: 14 },
  ],
  defaults: { method: 'linear', m: 10, keys: [53, 75, 16, 73, 10, 33, 13, 76] },
  random: (r) => {
    const m = r.pick([7, 10, 11, 13])
    return { method: r.pick(['linear', 'quadratic', 'double', 'chain']), m, keys: distinctInts(r, r.int(5, Math.min(m - 1, 9)), 1, 99) }
  },
  run({ method, m, keys }) {
    const M = Math.max(3, Math.min(17, Number(m) || 10))
    const ks = nums(keys, [1, 2, 3])
    const meth = method as Probe
    const T: (number | null)[] = new Array(M).fill(null)
    const chains: number[][] = Array.from({ length: M }, () => [])
    const R = new Rec()
    const h2txt = `h₂(k) = (k mod ${M - 1}) + 1`
    const formula =
      meth === 'linear' ? `h(k, i) = (k mod ${M} + i) mod ${M}` : meth === 'quadratic' ? `h(k, i) = (k mod ${M} + i²) mod ${M}` : meth === 'double' ? `h(k, i) = (k mod ${M} + i·h₂(k)) mod ${M}, ${h2txt}` : `h(k) = k mod ${M}`
    let restano = ks
    let provate: number[] = []
    let chiave: number | null = null
    const view = (tn: Record<number, Tone> = {}): View =>
      insieme([
        meth === 'chain' ? { kind: 'hash', slots: new Array(M).fill(null), chains: chains.map((c) => [...c]), tones: tn } : { kind: 'hash', slots: [...T], tones: tn },
        ...(meth !== 'chain' && chiave !== null ? [deposito(`Caselle già provate per ${chiave}`, 'elenco', provate, 'nessuna')] : []),
        deposito('Ancora da inserire', 'elenco', restano, 'nessuna'),
      ])
    R.push(view(), `Tabella di ${M} slot. ${formula}.`, 1, { m: M })
    let asks = 0
    for (const [n, k] of ks.entries()) {
      restano = ks.slice(n + 1)
      provate = []
      chiave = k
      if (meth === 'chain') {
        const s = k % M
        const ask = asks < 5
        if (ask) asks++
        R.push(view(), `insert(${k}).`, 2, { k, 'h(k)': s }, ask ? { type: 'pick', target: 'slot', prompt: `In quale lista finirà ${k}? (${formula})`, answer: [`slot:${s}`], hint: `${k} mod ${M} = ${s}.` } : undefined)
        chains[s].unshift(k)
        R.push(view({ [s]: 'done' }), `${k} inserito in testa alla lista ${s}.`, 6, { k, 'h(k)': s })
        continue
      }
      // dove finirà
      let target = -1
      for (let i = 0; i < M; i++) {
        const j = probeSeq(k, i, M, meth)
        if (T[j] === null) {
          target = j
          break
        }
      }
      const ask = asks < 6 && target >= 0
      if (ask) asks++
      R.push(view(), `insert(${k}).`, 2, { k, "h'(k)": k % M, ...(meth === 'double' ? { 'h₂(k)': (k % (M - 1)) + 1 } : {}) }, ask ? { type: 'pick', target: 'slot', prompt: `In quale slot finirà ${k}? (${formula})`, answer: [`slot:${target}`], hint: `Parti da ${k} mod ${M} = ${k % M} e segui la sequenza di ispezione finché trovi uno slot vuoto.` } : undefined)
      const tried: Record<number, Tone> = {}
      for (let i = 0; i < M; i++) {
        const j = probeSeq(k, i, M, meth)
        if (T[j] === null) {
          T[j] = k
          R.push(view({ ...tried, [j]: 'done' }), `h(${k}, ${i}) = ${j}, lo slot è libero e ci metto ${k}.${i > 0 ? ` Sono servite ${i + 1} ispezioni.` : ''}`, 6, { k, i, j })
          break
        }
        tried[j] = 'bad'
        provate.push(j)
        R.push(view({ ...tried }), `h(${k}, ${i}) = ${j}, ma lì c’è già ${T[j]}. È una collisione.`, 9, { k, i, j })
        if (i === M - 1) R.push(view(tried), 'La tabella è piena, è un overflow.', 11)
      }
    }
    const n = ks.length
    R.push(view(), `Fattore di carico α = n/m = ${n}/${M} = ${(n / M).toFixed(2)}.`, 7)
    return R.frames
  },
  costs: [
    { op: 'Concatenamento, search', avg: 'Θ(1 + α)', worst: 'Θ(n)', note: 'α = n/m' },
    { op: 'Concatenamento, insert', worst: 'O(1)', note: 'in testa (se non serve controllare i duplicati)' },
    { op: 'Ind. aperto, ricerca senza successo', avg: '≤ 1/(1 − α)', worst: 'Θ(m)', note: 'hashing uniforme, α < 1' },
    { op: 'Ind. aperto, ricerca con successo', avg: '≤ (1/α) ln(1/(1 − α))', worst: 'Θ(m)' },
  ],
  explain: `## Perché
Le tabelle ad accesso diretto, in cui si va subito a \`T[k]\`, richiedono spazio \`|U|\`. Se le chiavi effettive \`|K| ≪ |U|\` usiamo una **funzione hash** \`h: U → {0, …, m−1}\`. Due chiavi con lo stesso hash **collidono**.

## Funzioni hash
- Con la **divisione** \`h(k) = k mod m\`, scegliendo m primo e lontano da potenze di 2.
- Con la **moltiplicazione** \`h(k) = ⌊m · (kA mod 1)⌋\`, con \`0 < A < 1\`.
- Per le stringhe si usa la **codifica algebrica**, calcolata con la **regola di Horner**.

## Concatenamento
Ogni slot è una lista. Il costo medio è \`Θ(1 + α)\`, dove \`α = n/m\` è il fattore di carico, sotto l'ipotesi di hashing uniforme semplice.

## Indirizzamento aperto
Le chiavi stanno tutte nell'array, e \`h(k, i)\` dice quale slot provare al tentativo \`i\`.
- L'ispezione **lineare** \`(h'(k) + i) mod m\` crea **clustering primario**.
- Quella **quadratica** \`(h'(k) + c₁i + c₂i²) mod m\` crea **clustering secondario**, perché chi parte dallo stesso slot segue la stessa sequenza.
- Il **doppio hashing** \`(h₁(k) + i·h₂(k)) mod m\` evita entrambi, purché \`h₂(k)\` non valga mai 0.

La cancellazione mette un marcatore **Deleted**, non Nil, altrimenti si interromperebbero le ricerche.`,
}

export const hashAlgorithms = [hashTable]

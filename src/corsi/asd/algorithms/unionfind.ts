import type { Algorithm, Tone, TreeView } from '../../../lib/types'
import type { Rng } from '../../../lib/types'
import { Rec, deposito, insieme } from './common'

export type UFKind = 'qf' | 'qfw' | 'qu' | 'qur'
export type UFOp = { t: 'u'; a: number; b: number } | { t: 'f'; a: number }

export function parseOps(s: string): UFOp[] {
  const out: UFOp[] = []
  const re = /(u(?:nion)?|f(?:ind)?)\s*\(?\s*(\d+)\s*(?:[,\s]\s*(\d+))?\s*\)?/gi
  let m
  while ((m = re.exec(String(s)))) {
    if (m[1][0].toLowerCase() === 'u' && m[3]) out.push({ t: 'u', a: Number(m[2]), b: Number(m[3]) })
    else if (m[1][0].toLowerCase() === 'f') out.push({ t: 'f', a: Number(m[2]) })
  }
  return out
}

export const opsToString = (ops: UFOp[]) => ops.map((o) => (o.t === 'u' ? `union(${o.a},${o.b})` : `find(${o.a})`)).join(' ')

// Struttura simulata: parent per QuickUnion; per QuickFind rep[x] = rappresentante
export class UF {
  parent: number[]
  rank: number[]
  size: number[]
  constructor(public n: number, public kind: UFKind) {
    this.parent = Array.from({ length: n + 1 }, (_, i) => i)
    this.rank = new Array(n + 1).fill(0)
    this.size = new Array(n + 1).fill(1)
  }
  find(x: number): { root: number; path: number[] } {
    const path = [x]
    if (this.kind === 'qf' || this.kind === 'qfw') return { root: this.parent[x], path: [x, this.parent[x]] }
    while (this.parent[x] !== x) {
      x = this.parent[x]
      path.push(x)
    }
    return { root: x, path }
  }
  // union di due rappresentanti; restituisce la nuova radice e il costo (puntatori cambiati)
  union(A: number, B: number): { root: number; changed: number } {
    if (A === B) return { root: A, changed: 0 }
    const k = this.kind
    if (k === 'qf' || k === 'qfw') {
      let [keep, drop] = [A, B]
      if (k === 'qfw' && this.size[B] > this.size[A]) [keep, drop] = [B, A]
      let changed = 0
      for (let x = 1; x <= this.n; x++)
        if (this.parent[x] === drop) {
          this.parent[x] = keep
          changed++
        }
      this.size[keep] += this.size[drop]
      return { root: keep, changed }
    }
    let [keep, drop] = [A, B]
    if (k === 'qur') {
      if (this.rank[B] > this.rank[A]) [keep, drop] = [B, A]
      else if (this.rank[A] === this.rank[B]) this.rank[A]++
    }
    this.parent[drop] = keep
    this.size[keep] += this.size[drop]
    return { root: keep, changed: 1 }
  }
}

export function ufView(u: UF, tones: Record<number, Tone> = {}, title?: string): TreeView {
  const nodes: TreeView['nodes'] = {}
  const roots: string[] = []
  if (u.kind === 'qf' || u.kind === 'qfw') {
    // radice "contenitore" con il nome del rappresentante + foglie
    for (let r = 1; r <= u.n; r++) {
      const members = []
      for (let x = 1; x <= u.n; x++) if (u.parent[x] === r) members.push(x)
      if (!members.length) continue
      roots.push(`s${r}`)
      nodes[`s${r}`] = { id: `s${r}`, label: r, children: members.map((x) => `e${x}`), tone: tones[-r] ?? 'idle', badge: u.kind === 'qfw' ? `w${members.length}` : undefined }
      for (const x of members) nodes[`e${x}`] = { id: `e${x}`, label: x, children: [], tone: tones[x] }
    }
  } else {
    const kids: number[][] = Array.from({ length: u.n + 1 }, () => [])
    for (let x = 1; x <= u.n; x++) if (u.parent[x] !== x) kids[u.parent[x]].push(x)
    for (let x = 1; x <= u.n; x++) {
      nodes[`e${x}`] = { id: `e${x}`, label: x, children: kids[x].map((c) => `e${c}`), tone: tones[x], badge: u.kind === 'qur' && u.parent[x] === x ? `r${u.rank[x]}` : undefined }
      if (u.parent[x] === x) roots.push(`e${x}`)
    }
  }
  return { kind: 'tree', nodes, roots, title }
}

export function randomOps(r: Rng, n: number, count: number): UFOp[] {
  const ops: UFOp[] = []
  for (let i = 0; i < count; i++) {
    if (r.next() < 0.75) {
      const a = r.int(1, n)
      let b = r.int(1, n)
      while (b === a) b = r.int(1, n)
      ops.push({ t: 'u', a, b })
    } else ops.push({ t: 'f', a: r.int(1, n) })
  }
  return ops
}

const names: Record<UFKind, string> = { qf: 'QuickFind', qfw: 'QuickFind con euristica sul peso', qu: 'QuickUnion', qur: 'QuickUnion con euristica sul rango' }

export const unionFind: Algorithm = {
  id: 'union-find',
  name: 'Union-Find',
  chapter: 9,
  important: true,
  blurb: 'Tanti gruppi che pian piano si uniscono. A ogni domanda risponde in fretta se due elementi stanno nello stesso gruppo.',
  pseudo: (inp) =>
    inp.kind === 'qf' || inp.kind === 'qfw'
      ? ['makeSet(x) crea un albero di altezza 1 con radice x e foglia x', 'find(x) risale al padre della foglia, O(1)', 'union(A, B):', inp.kind === 'qfw' ? '  appendi le foglie dell’insieme PIÙ PICCOLO alla radice dell’altro' : '  sposta tutte le foglie di B sotto la radice di A', '  la vecchia radice viene eliminata']
      : ['makeSet(x) crea un albero con il solo nodo x', 'find(x) risale i puntatori .parent fino alla radice', 'union(A, B):', inp.kind === 'qur' ? '  la radice di rango MINORE diventa figlia dell’altra' : '  B (radice) diventa figlia di A (radice) → O(1)', inp.kind === 'qur' ? '  a parità di rango B va sotto A e rank(A) = rank(A) + 1' : ''],
  fields: [
    { key: 'kind', label: 'Implementazione', type: 'select', options: (Object.keys(names) as UFKind[]).map((k) => ({ value: k, label: names[k] })) },
    { key: 'n', label: 'Numero di elementi n', type: 'number', min: 2, max: 12 },
    { key: 'ops', label: 'Operazioni (es. union(1,2) find(3))', type: 'text' },
  ],
  defaults: { kind: 'qur', n: 8, ops: 'union(1,2) union(3,4) union(1,3) union(5,6) union(7,8) union(5,7) find(4) union(1,5) find(8)' },
  random: (r) => {
    const n = r.int(6, 10)
    return { kind: r.pick(['qf', 'qfw', 'qu', 'qur']), n, ops: opsToString(randomOps(r, n, r.int(6, 9))) }
  },
  run({ kind, n, ops }) {
    const N = Math.max(2, Math.min(12, Number(n) || 8))
    const u = new UF(N, kind as UFKind)
    const R = new Rec()
    const list = parseOps(ops).filter((o) => o.a <= N && (o.t === 'f' || o.b <= N))
    let restano = list
    const sc = (tn: Record<number, Tone> = {}) => insieme([ufView(u, tn), deposito('Operazioni che restano', 'elenco', restano.map((o) => opsToString([o])), 'nessuna')])
    R.push(sc(), `${names[kind as UFKind]}, con makeSet(1..${N}). Le radici sono i rappresentanti.`, 1)
    let asks = 0
    for (const [n, o] of list.entries()) {
      restano = list.slice(n + 1)
      if (o.t === 'f') {
        const { root, path } = u.find(o.a)
        const tn: Record<number, Tone> = {}
        path.forEach((x) => (tn[x] = 'compare'))
        R.push(sc({ [o.a]: 'active' }), `find(${o.a})`, 2, {}, asks++ < 6 ? { type: 'pick', target: 'node', prompt: `Chi è il rappresentante dell'insieme di ${o.a}?`, answer: kind === 'qf' || kind === 'qfw' ? [`s${root}`] : [`e${root}`], hint: 'Risali fino alla radice.' } : undefined)
        R.push(sc({ ...tn, [root]: 'done', [-root]: 'done' }), `find(${o.a}) = ${root}${kind === 'qu' || kind === 'qur' ? ` (${path.length - 1} salti)` : ''}.`, 2)
        continue
      }
      const A = u.find(o.a).root
      const B = u.find(o.b).root
      if (A === B) {
        R.push(sc({ [o.a]: 'compare', [o.b]: 'compare' }), `Per union(${o.a},${o.b}) non c’è niente da fare, sono già nello stesso insieme, quello di ${A}.`, 3)
        continue
      }
      // previsione nuova radice
      const sim = new UF(N, u.kind)
      sim.parent = [...u.parent]
      sim.rank = [...u.rank]
      sim.size = [...u.size]
      const res = sim.union(A, B)
      R.push(sc({ [A]: 'active', [B]: 'active', [-A]: 'active', [-B]: 'active' }), `union(${o.a},${o.b}) = union(find(${o.a}), find(${o.b})) = union(${A}, ${B}).`, 3, { A, B }, asks++ < 6 ? { type: 'pick', target: 'node', prompt: `Quale sarà il rappresentante dopo union(${A}, ${B})?`, answer: kind === 'qf' || kind === 'qfw' ? [`s${res.root}`] : [`e${res.root}`], hint: kind === 'qfw' ? 'Resta la radice dell’insieme con più elementi. A parità resta la prima.' : kind === 'qur' ? 'Resta la radice con rango maggiore. A parità resta la prima.' : 'Per convenzione resta il rappresentante del primo insieme.' } : undefined)
      const r = u.union(A, B)
      R.push(sc({ [r.root]: 'done', [-r.root]: 'done' }), `Il nuovo rappresentante è ${r.root}. ${r.changed === 1 ? 'È cambiato un puntatore' : `Sono cambiati ${r.changed} puntatori`}.`, 4)
    }
    R.push(ufView(u), 'Fine delle operazioni.', 5)
    return R.frames
  },
  costs: [
    { op: 'QuickFind', worst: 'find O(1), union O(n)' },
    { op: 'QuickUnion', worst: 'find O(n), union O(1)' },
    { op: 'QuickFind + peso', worst: 'find O(1), union O(log n) ammortizzato' },
    { op: 'QuickUnion + rango', worst: 'find O(log n), union O(1)' },
  ],
  explain: `## Operazioni
- \`makeSet(x)\` crea \`{x}\`.
- \`find(x)\` restituisce il **rappresentante** dell'insieme di \`x\`.
- \`union(A, B)\` unisce gli insiemi di due **rappresentanti**.

## QuickFind, con alberi di altezza 1
\`find\` in \`O(1)\` (un salto), ma \`union\` deve spostare tutte le foglie del secondo insieme, in \`O(n)\`.
Con l'**euristica sul peso** si spostano le foglie dell'insieme **più piccolo**. Ogni elemento cambia padre al più \`log₂n\` volte (l'insieme almeno raddoppia), quindi \`n−1\` union costano \`O(n log n)\`, cioè **\`O(log n)\` ammortizzato** l'una.

## QuickUnion, con alberi qualsiasi
\`union\` attacca una radice sotto l'altra in \`O(1)\`, ma gli alberi possono degenerare in liste, e allora \`find\` costa \`O(n)\`.
Con l'**euristica sul rango** la radice di rango minore va sotto l'altra, e a parità il rango cresce di 1. Si dimostra \`n ≥ 2^rank\`, quindi l'altezza è \`≤ log₂n\` e **find costa \`O(log n)\`**.

## Dove si usa
Nell'algoritmo di **Kruskal** per capire se un arco chiude un ciclo.`,
}

export const ufAlgorithms = [unionFind]

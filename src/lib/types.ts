// Modello comune: ogni algoritmo produce una sequenza di "frame" (fotografie dello stato).
// Il Player li scorre; in modalità "Prova tu" alcuni frame contengono una domanda (ask).

export type Tone =
  | 'idle'
  | 'active' // evidenziatore giallo: elemento su cui si lavora
  | 'compare' // confronto in corso
  | 'swap' // scambio
  | 'pivot'
  | 'done' // sistemato / definitivo
  | 'muted' // fuori dall'area di lavoro
  | 'bad' // errore / sbilanciamento
  | 'path' // fa parte del risultato (cammino, MST, cucitura...)
  | 'frontier' // in coda / in frontiera

export interface Cell {
  id: string
  v: string | number
}

export interface ArrayView {
  kind: 'array'
  title?: string
  cells: Cell[]
  tones?: Record<number, Tone>
  pointers?: { i: number; label: string }[]
  indexBase?: number // 1 di default (pseudocodice 1-based come nel corso)
  bars?: boolean // visualizza come barre
  showIndex?: boolean
  pickable?: boolean
  key?: string // prefisso per l'identificativo di selezione: `${key}:${indice}` (default 'A')
  digit?: number // RadixSort: cifra evidenziata (0 = unità)
  pad?: number
}

export interface TreeNode {
  id: string
  label: string | number
  children: (string | null)[] // per alberi binari: [left, right]
  tone?: Tone
  badge?: string // es. fattore di bilanciamento, rango
  sub?: string // testo piccolo sotto
}

export interface TreeView {
  kind: 'tree'
  title?: string
  nodes: Record<string, TreeNode>
  roots: string[]
  binary?: boolean
  edgeTones?: Record<string, Tone> // chiave `${parent}-${child}`
  pickable?: boolean
  emptyText?: string
}

export interface GNode {
  id: string
  label: string
  x: number // 0..100
  y: number // 0..100
  tone?: Tone
  badge?: string
}
export interface GEdge {
  u: string
  v: string
  w?: number
  tone?: Tone
}
export interface GraphView {
  kind: 'graph'
  title?: string
  nodes: GNode[]
  edges: GEdge[]
  directed?: boolean
  weighted?: boolean
  pickable?: boolean
}

export interface MatrixView {
  kind: 'matrix'
  title?: string
  rowHeads?: (string | number)[]
  colHeads?: (string | number)[]
  cells: (string | number | null)[][]
  tones?: Record<string, Tone> // chiave `${r},${c}`
  corner?: string
  pickable?: boolean
}

export interface HashView {
  kind: 'hash'
  title?: string
  slots: (string | number | null)[] // indirizzamento aperto
  chains?: (string | number)[][] // concatenamento
  tones?: Record<number, Tone>
  deleted?: number[]
  pickable?: boolean
}

export interface TextView {
  kind: 'text'
  title?: string
  lines: string[]
}

export interface PegsView {
  kind: 'pegs'
  pegs: number[][] // dischi dal basso verso l'alto
  n: number
  moving?: number
}

export interface BarsView {
  kind: 'timeline'
  title?: string
  items: { id: string; label: string; len: number; tone?: Tone }[]
}

export interface StackView {
  kind: 'stack'
  views: View[]
  row?: boolean
}

export type View = ArrayView | TreeView | GraphView | MatrixView | HashView | TextView | StackView | PegsView | BarsView

export type Ask =
  | { type: 'pick'; target: 'cell' | 'node' | 'slot' | 'matrix'; prompt: string; answer: (string | number)[]; hint?: string }
  | { type: 'choice'; prompt: string; options: string[]; answer: number; hint?: string }
  | { type: 'number'; prompt: string; answer: number; hint?: string; tolerance?: number }
  | { type: 'text'; prompt: string; answer: string; hint?: string }

export interface Frame {
  view: View
  line?: number // riga dello pseudocodice evidenziata (1-based)
  msg: string
  vars?: Record<string, string | number>
  ask?: Ask
}

export type Field =
  | { key: string; label: string; type: 'numbers'; min?: number; max?: number; maxLen?: number }
  | { key: string; label: string; type: 'text'; maxLen?: number }
  | { key: string; label: string; type: 'number'; min?: number; max?: number }
  | { key: string; label: string; type: 'select'; options: { value: string; label: string }[] }

export type Input = Record<string, any>

export interface CostRow {
  op: string
  best?: string
  avg?: string
  worst: string
  note?: string
}

export interface Algorithm {
  id: string
  name: string
  chapter: number
  blurb: string
  pseudo: string[] | ((input: Input) => string[])
  fields: Field[]
  defaults: Input
  random: (rnd: Rng) => Input
  run: (input: Input) => Frame[]
  explain: string // mini-markdown
  costs?: CostRow[]
  important?: boolean
}

export interface Rng {
  next(): number
  int(a: number, b: number): number
  pick<T>(arr: T[]): T
  shuffle<T>(arr: T[]): T[]
  sample<T>(arr: T[], k: number): T[]
}

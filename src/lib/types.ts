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
  indexBase?: number // 1 di default (pseudocodice con indici da 1)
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
  tex?: boolean // celle composte come formule, con le parentesi di una matrice
  key?: string // prefisso per distinguere due matrici nella stessa scena
  sep?: number // linea verticale prima di questa colonna, per il termine noto
}

/** Un grafico cartesiano. I colori sono nomi, li sceglie il tema del corso. */
export type Tinta1 = 'a' | 'b' | 'c' | 'ok' | 'ink' | 'grigio' | 'segno'
export interface PlotView {
  kind: 'plot'
  title?: string
  x: [number, number]
  y: [number, number]
  curve?: { f?: (x: number) => number; pts?: [number, number][]; tinta?: Tinta1; tratti?: boolean; da?: number; a?: number }[]
  seg?: { da: [number, number]; a: [number, number]; tinta?: Tinta1; tratti?: boolean; freccia?: boolean; spesso?: number }[]
  punti?: { x: number; y: number; tinta?: Tinta1; tex?: string; lato?: 'su' | 'giu' | 'destra' | 'sinistra'; vuoto?: boolean; r?: number }[]
  fasce?: { da: number; a: number; tinta?: Tinta1; livello?: number }[] // intervalli disegnati in basso
  livelli?: (x: number, y: number) => number // mappa a curve di livello sullo sfondo
  uguali?: boolean
  logY?: boolean
  etX?: string
  etY?: string
  forma?: number
  descr: string // per chi non vede il grafico
}
export interface FormulaView {
  kind: 'formula'
  title?: string
  righe: string[] // TeX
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

/**
  Una struttura d'appoggio con dentro i suoi elementi: la coda di una BFS, la pila delle
  chiamate, la coda di priorità di Dijkstra, gli insiemi di Kruskal. Sta accanto alla scena
  e resta visibile anche mentre arriva la domanda.
*/
export interface DepositoView {
  kind: 'deposito'
  title: string
  forma: 'coda' | 'pila' | 'priorita' | 'insiemi' | 'elenco'
  items: { id: string; v: string | number; sub?: string; tone?: Tone }[]
  vuoto?: string
}

export interface StackView {
  kind: 'stack'
  views: View[]
  row?: boolean
}

export type View = ArrayView | TreeView | GraphView | MatrixView | HashView | TextView | StackView | PegsView | BarsView | PlotView | FormulaView | DepositoView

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
  | { key: string; label: string; type: 'number'; min?: number; max?: number; passo?: number } // con un passo diventa un cursore
  | { key: string; label: string; type: 'matrice'; righe: number; colonne: number; max?: number } // una colonna sola: vettore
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

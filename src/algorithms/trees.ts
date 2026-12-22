import type { Algorithm, Tone, TreeView, View } from '../lib/types'
import { distinctInts } from '../lib/rng'
import { Rec, nums } from './common'

/* ------------------------------ BST di base ------------------------------ */
export interface BNode {
  id: string
  key: number
  left: BNode | null
  right: BNode | null
  parent: BNode | null
  height: number
}

let uid = 0
export class BST {
  root: BNode | null = null
  make(key: number): BNode {
    return { id: `n${uid++}`, key, left: null, right: null, parent: null, height: 0 }
  }
  insert(key: number): BNode {
    const node = this.make(key)
    let prev: BNode | null = null
    let cur = this.root
    while (cur) {
      prev = cur
      cur = key < cur.key ? cur.left : cur.right
    }
    node.parent = prev
    if (!prev) this.root = node
    else if (key < prev.key) prev.left = node
    else prev.right = node
    return node
  }
  search(key: number): BNode | null {
    let t = this.root
    while (t && t.key !== key) t = key < t.key ? t.left : t.right
    return t
  }
  all(): BNode[] {
    const out: BNode[] = []
    const go = (t: BNode | null) => {
      if (!t) return
      out.push(t)
      go(t.left)
      go(t.right)
    }
    go(this.root)
    return out
  }
}

export const maxNode = (t: BNode) => {
  while (t.right) t = t.right
  return t
}
export const minNode = (t: BNode) => {
  while (t.left) t = t.left
  return t
}
export function predecessor(t: BNode): BNode | null {
  if (t.left) return maxNode(t.left)
  let p = t.parent
  while (p && t === p.left) {
    t = p
    p = p.parent
  }
  return p
}
export function successor(t: BNode): BNode | null {
  if (t.right) return minNode(t.right)
  let p = t.parent
  while (p && t === p.right) {
    t = p
    p = p.parent
  }
  return p
}

const h = (n: BNode | null) => (n ? n.height : -1)
export const bf = (n: BNode | null) => (n ? h(n.left) - h(n.right) : 0)
export function updateHeight(n: BNode | null) {
  if (n) n.height = Math.max(h(n.left), h(n.right)) + 1
}
export function recomputeHeights(t: BNode | null): number {
  if (!t) return -1
  t.height = Math.max(recomputeHeights(t.left), recomputeHeights(t.right)) + 1
  return t.height
}

export function snapshot(tree: BST, toneMap: Record<string, Tone> = {}, opts: { badges?: 'bf' | 'height' | null; title?: string; edgeTones?: Record<string, Tone> } = {}): TreeView {
  const nodes: TreeView['nodes'] = {}
  const go = (t: BNode | null) => {
    if (!t) return
    nodes[t.id] = {
      id: t.id,
      label: t.key,
      children: [t.left?.id ?? null, t.right?.id ?? null],
      tone: toneMap[t.id],
      badge: opts.badges === 'bf' ? String(bf(t)) : opts.badges === 'height' ? `h${t.height}` : undefined,
    }
    go(t.left)
    go(t.right)
  }
  go(tree.root)
  return { kind: 'tree', nodes, roots: tree.root ? [tree.root.id] : [], binary: true, title: opts.title, edgeTones: opts.edgeTones, emptyText: 'Albero vuoto' }
}

export function preorderKeys(t: BNode | null, out: number[] = []): number[] {
  if (t) {
    out.push(t.key)
    preorderKeys(t.left, out)
    preorderKeys(t.right, out)
  }
  return out
}

const keysField = { key: 'keys', label: 'Chiavi da inserire, in ordine', type: 'numbers' as const, maxLen: 15 }

/* ----------------------------- Visite alberi ----------------------------- */
const visitPseudo: Record<string, string[]> = {
  pre: ['function Preorder(Node T)', '  if T ≠ Nil then', '    Visit(T)', '    Preorder(T.left)', '    Preorder(T.right)', '  end if'],
  in: ['function Inorder(Node T)', '  if T ≠ Nil then', '    Inorder(T.left)', '    Visit(T)', '    Inorder(T.right)', '  end if'],
  post: ['function Postorder(Node T)', '  if T ≠ Nil then', '    Postorder(T.left)', '    Postorder(T.right)', '    Visit(T)', '  end if'],
  bfs: ['function BFS(Tree T)', '  Q = Queue', '  if T.root ≠ Nil then Enqueue(Q, T.root)', '  while Q.size ≠ 0 do', '    x = Dequeue(Q)', '    Visit(x)', '    if x.left ≠ Nil then Enqueue(Q, x.left)', '    if x.right ≠ Nil then Enqueue(Q, x.right)', '  end while'],
}

export const treeTraversals: Algorithm = {
  id: 'tree-visits',
  name: 'Visite di alberi binari',
  chapter: 5,
  important: true,
  blurb: 'Pre-ordine, in-ordine, post-ordine (DFS) e per livelli (BFS): prova a prevedere il prossimo nodo.',
  pseudo: (inp) => visitPseudo[inp.kind] ?? visitPseudo.pre,
  fields: [
    { key: 'kind', label: 'Visita', type: 'select', options: [
      { value: 'pre', label: 'Pre-ordine (DFS)' },
      { value: 'in', label: 'In-ordine (DFS)' },
      { value: 'post', label: 'Post-ordine (DFS)' },
      { value: 'bfs', label: 'Per livelli (BFS)' },
    ] },
    { ...keysField, label: "Chiavi (l'albero è costruito come BST)" },
  ],
  defaults: { kind: 'pre', keys: [8, 4, 12, 2, 6, 10, 14, 1, 7] },
  random: (r) => ({ kind: r.pick(['pre', 'in', 'post', 'bfs']), keys: distinctInts(r, r.int(7, 11), 1, 40) }),
  run({ kind, keys }) {
    const T = new BST()
    nums(keys, [5, 3, 8]).forEach((k) => T.insert(k))
    const R = new Rec()
    const order: number[] = []
    const visited: Record<string, Tone> = {}
    const L = (l: number) => l
    const view = (cur?: string, extra: Record<string, Tone> = {}): View => ({
      kind: 'stack',
      views: [
        snapshot(T, { ...visited, ...(cur ? { [cur]: 'active' } : {}), ...extra }),
        { kind: 'array', title: 'Ordine di visita', key: 'V', cells: order.map((v, i) => ({ id: `o${i}`, v })), showIndex: true },
      ],
    })
    const ask = (node: BNode) => ({ type: 'pick' as const, target: 'node' as const, prompt: `Quale nodo viene visitato adesso? (visita ${order.length + 1})`, answer: [node.id], hint: kind === 'pre' ? 'Pre-ordine: radice, poi sottoalbero sinistro, poi destro.' : kind === 'in' ? 'In-ordine: sinistro, radice, destro. In un BST dà le chiavi in ordine crescente!' : kind === 'post' ? 'Post-ordine: sinistro, destro, e solo alla fine la radice.' : 'BFS: livello per livello, da sinistra a destra.' })
    const names: Record<string, string> = { pre: 'pre-ordine', in: 'in-ordine', post: 'post-ordine', bfs: 'ampiezza (BFS)' }
    R.push(view(), `Visita in ${names[kind]}.`, L(1))
    const visit = (n: BNode, line: number) => {
      R.push(view(), `Quale nodo tocca ora?`, L(line), undefined, ask(n))
      order.push(n.key)
      visited[n.id] = 'done'
      R.push(view(n.id), `Visit(${n.key}).`, L(line))
    }
    if (kind === 'bfs') {
      const Q: BNode[] = T.root ? [T.root] : []
      while (Q.length) {
        const x = Q.shift()!
        visit(x, 6)
        if (x.left) Q.push(x.left)
        if (x.right) Q.push(x.right)
        R.push(view(undefined, Object.fromEntries(Q.map((q) => [q.id, 'frontier' as Tone]))), `Coda: [${Q.map((q) => q.key).join(', ')}]`, 8)
      }
    } else {
      const go = (t: BNode | null) => {
        if (!t) return
        if (kind === 'pre') visit(t, 3)
        if (kind !== 'pre') R.push(view(t.id), `Entro in ${t.key}: prima il sottoalbero sinistro.`, L(3))
        go(t.left)
        if (kind === 'in') visit(t, 4)
        go(t.right)
        if (kind === 'post') visit(t, 5)
      }
      go(T.root)
    }
    R.push(view(), `Ordine completo: ${order.join(', ')}.`, kind === 'bfs' ? 9 : 6)
    return R.frames
  },
  costs: [{ op: 'Visita (qualsiasi)', worst: 'Θ(n)', note: 'ogni nodo visitato una volta' }],
  explain: `## Visite in profondità (DFS)
Cambia solo **quando** si visita la radice rispetto ai sottoalberi:
- **Pre-ordine**: radice → sinistro → destro.
- **In-ordine**: sinistro → radice → destro. In un **BST** restituisce le chiavi **ordinate**.
- **Post-ordine**: sinistro → destro → radice. Utile per calcolare qualcosa dai figli (altezza, numero nodi, liberare memoria).

## Visita in ampiezza (BFS)
Usa una **coda**: visita per livelli, da sinistra a destra.

## Costo
\`T(n) = T(k) + T(n−k−1) + Θ(1)\` → \`Θ(n)\` per tutte le visite.

## Negli esercizi
- Domanda classica: data una visita (es. pre-ordine) e l'in-ordine, **ricostruisci l'albero**. Il primo elemento del pre-ordine è la radice; nell'in-ordine separa i due sottoalberi.
- Per alberi non binari (primo figlio / fratello successivo) la pre-ordine scorre i figli con un ciclo.`,
}

/* ------------------------------ BST insert ------------------------------- */
export const bstInsert: Algorithm = {
  id: 'bst-insert',
  name: 'BST: inserimento',
  chapter: 5,
  important: true,
  blurb: 'Scende confrontando la chiave finché trova un posto vuoto: costo O(h).',
  pseudo: [
    'function Insert(Bst T, Key k, Data d) → Node',
    '  node = Node(k, d), prev = Nil, curr = T.root',
    '  while curr ≠ Nil do',
    '    prev = curr',
    '    if k < curr.key then curr = curr.left',
    '    else curr = curr.right',
    '    end if',
    '  end while',
    '  if prev == Nil then T.root = node',
    '  else node.parent = prev',
    '    if k < prev.key then prev.left = node',
    '    else prev.right = node',
    '  return node',
  ],
  fields: [keysField],
  defaults: { keys: [15, 6, 18, 3, 7, 17, 20, 2, 4, 13, 9] },
  random: (r) => ({ keys: distinctInts(r, r.int(7, 11), 1, 50) }),
  run({ keys }) {
    const T = new BST()
    const R = new Rec()
    const ks = nums(keys, [5, 3, 8])
    R.push(snapshot(T), 'Albero vuoto.', 1)
    ks.forEach((k, idx) => {
      // dove andrà
      let prev: BNode | null = null
      let cur = T.root
      const path: string[] = []
      while (cur) {
        prev = cur
        path.push(cur.id)
        cur = k < cur.key ? cur.left : cur.right
      }
      if (prev && idx < 8) {
        R.push(snapshot(T), `Inseriamo ${k}.`, 2, { k }, { type: 'pick', target: 'node', prompt: `Di quale nodo diventerà figlio ${k}?`, answer: [prev.id], hint: 'Parti dalla radice: se k < chiave vai a sinistra, altrimenti a destra, finché trovi un posto libero.' })
      }
      const tm: Record<string, Tone> = {}
      cur = T.root
      while (cur) {
        tm[cur.id] = 'compare'
        R.push(snapshot(T, { ...tm, [cur.id]: 'active' }), `${k} ${k < cur.key ? '<' : '≥'} ${cur.key}: vado a ${k < cur.key ? 'sinistra' : 'destra'}.`, k < cur.key ? 5 : 6, { k, curr: cur.key })
        cur = k < cur.key ? cur.left : cur.right
      }
      const node = T.insert(k)
      R.push(snapshot(T, { ...tm, [node.id]: 'done' }), prev ? `${k} diventa figlio ${k < prev.key ? 'sinistro' : 'destro'} di ${prev.key}.` : `${k} diventa la radice.`, prev ? (k < prev.key ? 11 : 12) : 9, { k })
    })
    R.push(snapshot(T), `Fine. Altezza dell'albero: ${recomputeHeights(T.root)}.`, 13)
    return R.frames
  },
  costs: [
    { op: 'Search / Insert / Delete', worst: 'O(h)', note: 'h = altezza' },
    { op: 'h nel caso pessimo', worst: 'Θ(n)', note: 'chiavi inserite in ordine → lista' },
    { op: 'h nel caso medio', worst: 'O(log n)', note: 'inserimenti in ordine casuale' },
  ],
  explain: `## Proprietà di ricerca
Per ogni nodo \`v\`: le chiavi nel sottoalbero **sinistro** sono \`≤ v.key\`, quelle nel **destro** sono \`≥ v.key\` (qui le uguali vanno a destra).

## Inserimento
Si scende dalla radice come in una ricerca, ricordando il padre \`prev\`. Quando \`curr\` diventa \`Nil\`, il nuovo nodo è figlio di \`prev\`. Il nuovo nodo è **sempre una foglia**.

## Costo
\`O(h)\`. Ma \`h\` dipende dall'ordine di inserimento: inserendo 1, 2, 3, …, n l'albero degenera in una lista (\`h = n − 1\`). Ecco perché servono gli **alberi AVL**.

## Negli esercizi
Di solito ti danno una sequenza di inserimenti. Devi disegnare il BST e scrivere la visita in pre-ordine.`,
}

/* ------------------------------ BST search ------------------------------- */
export const bstSearch: Algorithm = {
  id: 'bst-search',
  name: 'BST: ricerca, min, max, predecessore',
  chapter: 5,
  blurb: 'Ricerca guidata dal confronto; min e max scendono sempre da un lato.',
  pseudo: [
    'function Search(Bst T, Key k) → Node',
    '  tmp = T.root',
    '  while tmp ≠ Nil do',
    '    if k == tmp.key then return tmp',
    '    else if k < tmp.key then tmp = tmp.left',
    '    else tmp = tmp.right',
    '    end if',
    '  end while',
    '  return Nil',
    'function Predecessor(Node T) → Node',
    '  if T.left ≠ Nil then return Max(T.left)',
    '  P = T.parent',
    '  while P ≠ Nil and T == P.left do T = P; P = P.parent',
    '  return P',
  ],
  fields: [keysField, { key: 'k', label: 'Chiave da cercare', type: 'number' }],
  defaults: { keys: [15, 6, 18, 3, 7, 17, 20, 2, 4, 13, 9], k: 13 },
  random: (r) => {
    const keys = distinctInts(r, r.int(8, 11), 1, 50)
    return { keys, k: r.next() < 0.8 ? r.pick(keys) : r.int(1, 50) }
  },
  run({ keys, k }) {
    const T = new BST()
    nums(keys, [5, 3, 8]).forEach((x) => T.insert(x))
    const key = Number(k)
    const R = new Rec()
    const tm: Record<string, Tone> = {}
    R.push(snapshot(T), `Cerchiamo ${key}.`, 2, { k: key })
    let t = T.root
    let steps = 0
    while (t) {
      const next = key === t.key ? null : key < t.key ? t.left : t.right
      if (key !== t.key && next && steps < 4) {
        R.push(snapshot(T, { ...tm, [t.id]: 'active' }), `Confronto ${key} con ${t.key}.`, 4, { k: key, tmp: t.key }, { type: 'pick', target: 'node', prompt: `Dopo il confronto con ${t.key}, quale nodo visiterà la ricerca?`, answer: [next.id] })
      }
      steps++
      if (key === t.key) {
        R.push(snapshot(T, { ...tm, [t.id]: 'done' }), `Trovato ${key}!`, 4, { k: key, tmp: t.key })
        break
      }
      tm[t.id] = 'compare'
      R.push(snapshot(T, { ...tm, [t.id]: 'active' }), `${key} ${key < t.key ? '<' : '>'} ${t.key}: vado a ${key < t.key ? 'sinistra' : 'destra'}.`, key < t.key ? 5 : 6, { k: key, tmp: t.key })
      t = next
    }
    if (!t) {
      R.push(snapshot(T, tm), `Raggiunto Nil: ${key} non è presente (ricerca con fallimento).`, 9)
      return R.frames
    }
    const found = t
    const pred = predecessor(found)
    R.push(snapshot(T, { [found.id]: 'active' }), `Ora cerchiamo il predecessore di ${found.key}.`, 10, {}, {
      type: 'pick',
      target: 'node',
      prompt: pred ? `Qual è il predecessore di ${found.key} (la chiave più grande minore di ${found.key})?` : `Qual è il predecessore di ${found.key}? (se non esiste, tocca ${found.key} stesso)`,
      answer: [pred ? pred.id : found.id],
      hint: found.left ? 'Ha un figlio sinistro: è il massimo del sottoalbero sinistro.' : 'Nessun figlio sinistro: risali finché arrivi da un figlio destro.',
    })
    if (found.left) {
      let m = found.left
      const pm: Record<string, Tone> = { [found.id]: 'active' }
      while (m) {
        pm[m.id] = 'compare'
        R.push(snapshot(T, pm), `Max(T.left): scendo sempre a destra… (${m.key})`, 11)
        if (!m.right) break
        m = m.right
      }
    }
    R.push(snapshot(T, { [found.id]: 'active', ...(pred ? { [pred.id]: 'done' } : {}) }), pred ? `Predecessore di ${found.key}: ${pred.key}.` : `${found.key} è il minimo: non ha predecessore.`, pred ? 11 : 14)
    const mn = minNode(T.root!)
    const mx = maxNode(T.root!)
    R.push(snapshot(T, { [mn.id]: 'path', [mx.id]: 'path' }), `Min = ${mn.key} (sempre a sinistra), Max = ${mx.key} (sempre a destra).`, 14)
    return R.frames
  },
  explain: `## Ricerca
Come la ricerca binaria, ma su un albero: confronta \`k\` con la chiave del nodo e scendi a sinistra o a destra. Costo \`O(h)\`.

## Min e Max
- **Min**: scendi sempre a **sinistra** finché puoi.
- **Max**: scendi sempre a **destra**.

## Predecessore (e successore, simmetrico)
1. Se il nodo ha **figlio sinistro**, il predecessore è il **massimo del sottoalbero sinistro**.
2. Altrimenti **risali** finché arrivi al padre da un **figlio destro**: quel padre è il predecessore.

Il successore è speculare: minimo del sottoalbero destro, oppure risali finché arrivi da un figlio sinistro.`,
}

/* ------------------------------ BST delete ------------------------------- */
export const bstDelete: Algorithm = {
  id: 'bst-delete',
  name: 'BST: cancellazione',
  chapter: 5,
  important: true,
  blurb: 'Tre casi: foglia, un figlio, due figli (si scambia con il predecessore).',
  pseudo: [
    'function delete(BST T, Key k) → Node',
    '  v = search(T, k)',
    '  if v ≠ NIL then',
    '    if v.left ≠ NIL and v.right ≠ NIL then',
    '      u = predecessor(v)',
    '      swap(v, u)          ▷ scambia chiavi e dati',
    '      v = u',
    '    end if',
    '    disconnect(T, v)',
    '  end if',
    '  return v',
    'function disconnect(BST T, Node v)',
    '  p = v.parent',
    '  c = (v.right == NIL) ? v.left : v.right',
    '  aggancia c al posto di v sotto p',
  ],
  fields: [keysField, { key: 'k', label: 'Chiavi da cancellare (in ordine)', type: 'numbers', maxLen: 6 }],
  defaults: { keys: [15, 6, 18, 3, 7, 17, 20, 2, 4, 13, 9], k: [6, 15, 2] },
  random: (r) => {
    const keys = distinctInts(r, r.int(8, 11), 1, 50)
    return { keys, k: r.sample(keys, 3) }
  },
  run({ keys, k }) {
    const T = new BST()
    nums(keys, [5, 3, 8]).forEach((x) => T.insert(x))
    const R = new Rec()
    const dels = nums(k, [])
    R.push(snapshot(T), `Albero iniziale. Cancelleremo: ${dels.join(', ')}.`, 1)
    for (const key of dels) {
      const v = T.search(key)
      if (!v) {
        R.push(snapshot(T), `${key} non è nell'albero: nulla da fare.`, 3)
        continue
      }
      const nChildren = (v.left ? 1 : 0) + (v.right ? 1 : 0)
      R.push(snapshot(T, { [v.id]: 'active' }), `delete(${key}): trovato.`, 2, { k: key }, { type: 'choice', prompt: `Quale caso di cancellazione si applica a ${key}?`, options: ['Foglia (0 figli)', 'Un solo figlio', 'Due figli'], answer: nChildren, hint: 'Conta i figli del nodo.' })
      let target = v
      if (v.left && v.right) {
        const u = predecessor(v)!
        R.push(snapshot(T, { [v.id]: 'active', [u.id]: 'compare' }), `Due figli: il predecessore è ${u.key} (max del sottoalbero sinistro).`, 5, { k: key, u: u.key })
        const tmp = v.key
        v.key = u.key
        u.key = tmp
        R.push(snapshot(T, { [v.id]: 'swap', [u.id]: 'swap' }), `Scambio le chiavi: ora ${tmp} si trova dove c'era ${v.key}, che ha al massimo un figlio.`, 6)
        target = u
      }
      const p = target.parent
      const c = target.right ? target.right : target.left
      if (c) c.parent = p
      if (!p) T.root = c
      else if (p.left === target) p.left = c
      else p.right = c
      R.push(snapshot(T, c ? { [c.id]: 'done' } : {}), c ? `disconnect: il figlio ${c.key} prende il posto del nodo rimosso.` : `disconnect: era una foglia, la stacco.`, 9)
    }
    R.push(snapshot(T), `Fine. Pre-ordine: ${preorderKeys(T.root).join(', ')}.`, 11)
    return R.frames
  },
  explain: `## I tre casi
1. **Foglia**: si stacca semplicemente.
2. **Un figlio**: il figlio prende il posto del nodo (\`disconnect\`).
3. **Due figli**: si trova il **predecessore** \`u\` (massimo del sottoalbero sinistro), si **scambiano** chiavi e dati tra \`v\` e \`u\`, e si rimuove \`u\`, che ha **al più un figlio** (il sinistro), quindi si ricade nei casi 1–2.

Qui si usa il **predecessore**. Con il successore (minimo del sottoalbero destro) funziona in modo simmetrico.

## Costo
\`O(h)\`: una ricerca, un predecessore, un disconnect in \`O(1)\`.`,
}

/* ---------------------------------- AVL ---------------------------------- */
function rotateRight(T: BST, u: BNode) {
  const v = u.left!
  u.left = v.right
  if (u.left) u.left.parent = u
  v.parent = u.parent
  if (!u.parent) T.root = v
  else if (u.parent.left === u) u.parent.left = v
  else u.parent.right = v
  v.right = u
  u.parent = v
  updateHeight(u)
  updateHeight(v)
}
function rotateLeft(T: BST, u: BNode) {
  const v = u.right!
  u.right = v.left
  if (u.right) u.right.parent = u
  v.parent = u.parent
  if (!u.parent) T.root = v
  else if (u.parent.left === u) u.parent.left = v
  else u.parent.right = v
  v.left = u
  u.parent = v
  updateHeight(u)
  updateHeight(v)
}
export type Imb = 'SS' | 'SD' | 'DS' | 'DD'
export function imbalanceType(u: BNode): Imb {
  if (bf(u) === 2) return bf(u.left) >= 0 ? 'SS' : 'SD'
  return bf(u.right) <= 0 ? 'DD' : 'DS'
}
// Balance con callback per registrare i passaggi
export function avlBalance(T: BST, u: BNode, onStep?: (msg: string) => void): Imb {
  const t = imbalanceType(u)
  if (t === 'SS') {
    rotateRight(T, u)
    onStep?.(`SS: rotazione a destra su ${u.key}.`)
  } else if (t === 'SD') {
    const l = u.left!
    rotateLeft(T, l)
    onStep?.(`SD: prima rotazione a sinistra su ${l.key}…`)
    rotateRight(T, u)
    onStep?.(`…poi rotazione a destra su ${u.key}.`)
  } else if (t === 'DD') {
    rotateLeft(T, u)
    onStep?.(`DD: rotazione a sinistra su ${u.key}.`)
  } else {
    const r = u.right!
    rotateRight(T, r)
    onStep?.(`DS: prima rotazione a destra su ${r.key}…`)
    rotateLeft(T, u)
    onStep?.(`…poi rotazione a sinistra su ${u.key}.`)
  }
  return t
}
export function avlInsert(T: BST, k: number, onStep?: (kind: string, data: any) => void) {
  const v = T.insert(k)
  let p = v.parent
  while (p && Math.abs(bf(p)) < 2) {
    updateHeight(p)
    p = p.parent
  }
  if (p) {
    onStep?.('unbalanced', p)
    avlBalance(T, p, (m) => onStep?.('rot', m))
    // aggiorna altezze degli antenati
    let q = T.root
    void q
    recomputeHeights(T.root)
  }
  return v
}
export function avlDelete(T: BST, k: number, onStep?: (kind: string, data: any) => void) {
  const v = T.search(k)
  if (!v) return null
  let target = v
  if (v.left && v.right) {
    const u = predecessor(v)!
    const tmp = v.key
    v.key = u.key
    u.key = tmp
    target = u
  }
  const p0 = target.parent
  const c = target.right ? target.right : target.left
  if (c) c.parent = p0
  if (!p0) T.root = c
  else if (p0.left === target) p0.left = c
  else p0.right = c
  onStep?.('removed', target)
  let p = p0
  while (p) {
    const parent = p.parent
    updateHeight(p)
    if (Math.abs(bf(p)) === 2) {
      onStep?.('unbalanced', p)
      avlBalance(T, p, (m) => onStep?.('rot', m))
    }
    p = parent
  }
  recomputeHeights(T.root)
  return target
}

export const avlTree: Algorithm = {
  id: 'avl',
  name: 'Alberi AVL',
  chapter: 6,
  important: true,
  blurb: 'BST bilanciati: dopo ogni inserimento/cancellazione le rotazioni riportano |β| ≤ 1.',
  pseudo: [
    'function Insert(AVLTree T, Key k, Data d) → Node',
    '  v = BSTInsert(T, k, d)',
    '  p = v.parent',
    '  while p ≠ NIL and |BalanceFactor(p)| ≠ 2 do',
    '    UpdateHeight(p)',
    '    p = p.parent',
    '  end while',
    '  if p ≠ NIL then Balance(T, p)',
    '  return v',
    'function Balance(AVLTree T, Node u)',
    '  b = BalanceFactor(u)',
    '  if b == 2 then',
    '    if BalanceFactor(u.left) == −1 then LeftRotate(T, u.left)   ▷ SD',
    '    RightRotate(T, u)                                       ▷ SS',
    '  else if b == −2 then',
    '    if BalanceFactor(u.right) == 1 then RightRotate(T, u.right) ▷ DS',
    '    LeftRotate(T, u)                                        ▷ DD',
    '  end if',
  ],
  fields: [keysField, { key: 'del', label: 'Chiavi da cancellare dopo (opzionale)', type: 'numbers', maxLen: 5 }],
  defaults: { keys: [10, 20, 30, 25, 28, 5, 3, 27], del: [] },
  random: (r) => {
    const keys = distinctInts(r, r.int(7, 10), 1, 60)
    return { keys, del: r.next() < 0.5 ? r.sample(keys, 2) : [] }
  },
  run({ keys, del }) {
    const T = new BST()
    const R = new Rec()
    const snap = (tm: Record<string, Tone> = {}) => snapshot(T, tm, { badges: 'bf' })
    R.push(snap(), 'Il numero piccolo su ogni nodo è il fattore di bilanciamento β = h(sx) − h(dx).', 1)
    for (const k of nums(keys, [3, 2, 1])) {
      const v = T.insert(k)
      let p = v.parent
      while (p && Math.abs(bf(p)) < 2) {
        updateHeight(p)
        p = p.parent
      }
      // per mostrare correttamente i β aggiorno le altezze sopra
      const realP = p
      recomputeHeights(T.root)
      if (!realP) {
        R.push(snap({ [v.id]: 'done' }), `Inserito ${k}: nessun nodo sbilanciato.`, 8, { k })
        continue
      }
      const type = imbalanceType(realP)
      R.push(snap({ [v.id]: 'done', [realP.id]: 'bad' }), `Inserito ${k}: il nodo ${realP.key} ha β = ${bf(realP)}.`, 8, { k, u: realP.key, 'β(u)': bf(realP) }, {
        type: 'choice',
        prompt: `Che tipo di sbilanciamento ha il nodo ${realP.key}?`,
        options: ['SS', 'SD', 'DS', 'DD'],
        answer: ['SS', 'SD', 'DS', 'DD'].indexOf(type),
        hint: 'Guarda β(u) (±2) e poi il β del figlio dal lato più alto: stesso segno → SS/DD, segno opposto → SD/DS.',
      })
      avlBalance(T, realP, (m) => {
        recomputeHeights(T.root)
        R.push(snap({ [realP.id]: 'swap' }), m, type === 'SS' || type === 'SD' ? 14 : 17, { k })
      })
      recomputeHeights(T.root)
      R.push(snap(), `Bilanciato. Altezza: ${T.root!.height}.`, 9)
    }
    for (const k of nums(del, [])) {
      if (!T.search(k)) continue
      R.push(snap({ [T.search(k)!.id]: 'active' }), `Cancellazione di ${k} (come nei BST, poi si risale bilanciando: possono servire più rotazioni).`, 1, { k })
      avlDelete(T, k, (kind, data) => {
        recomputeHeights(T.root)
        if (kind === 'removed') R.push(snap(), `Rimosso il nodo (eventualmente dopo lo scambio con il predecessore).`, 1)
        if (kind === 'unbalanced') R.push(snap({ [data.id]: 'bad' }), `Risalendo, ${data.key} ha β = ${bf(data)}: sbilanciamento ${imbalanceType(data)}.`, 11)
        if (kind === 'rot') R.push(snap(), data, 13)
      })
      R.push(snap(), `Dopo la cancellazione di ${k}.`, 9)
    }
    R.push(snap(), `Fine. Pre-ordine: ${preorderKeys(T.root).join(', ')}.`, 9)
    return R.frames
  },
  costs: [
    { op: 'Search', worst: 'O(log n)' },
    { op: 'Insert', worst: 'O(log n)', note: 'al massimo 1 bilanciamento (1 o 2 rotazioni)' },
    { op: 'Delete', worst: 'O(log n)', note: 'fino a O(log n) rotazioni' },
  ],
  explain: `## Definizione
Un AVL è un BST in cui ogni nodo ha **fattore di bilanciamento** \`β(v) = h(sx) − h(dx) ∈ {−1, 0, 1}\` (altezza del sottoalbero vuoto = −1).

## Altezza logaritmica
Gli **alberi di Fibonacci** sono gli AVL con il minimo numero di nodi per una data altezza: \`N(h) = N(h−1) + N(h−2) + 1\`, con \`N(0) = 1, N(1) = 2\`. Crescono come i numeri di Fibonacci, quindi \`h = O(log n)\`.

## I quattro sbilanciamenti
| tipo | condizione | cura |
|---|---|---|
| **SS** | β(u) = 2, β(u.left) ≥ 0 | rotazione a destra su u |
| **DD** | β(u) = −2, β(u.right) ≤ 0 | rotazione a sinistra su u |
| **SD** | β(u) = 2, β(u.left) = −1 | sinistra su u.left, poi destra su u |
| **DS** | β(u) = −2, β(u.right) = 1 | destra su u.right, poi sinistra su u |

## Inserimento vs cancellazione
- **Insert**: si risale dal nuovo nodo al primo antenato con \`|β| = 2\`; **un solo** bilanciamento basta (l'altezza torna quella di prima).
- **Delete**: la rotazione può **abbassare** il sottoalbero, propagando lo sbilanciamento: si risale fino alla radice, con fino a \`O(log n)\` rotazioni.`,
}

export const treeAlgorithms = [treeTraversals, bstInsert, bstSearch, bstDelete, avlTree]

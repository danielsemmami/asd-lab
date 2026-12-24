import type { Algorithm, Field, GEdge, GNode, GraphView, Input, Rng, Tone, View } from '../../../lib/types'
import { INF, Rec, deposito, fmt, scelte } from './common'
import { UF } from './unionfind'

export interface G {
  n: number
  directed: boolean
  edges: { u: number; v: number; w: number }[]
  pos: [number, number][]
}

export function parseEdges(s: string, n: number): { u: number; v: number; w: number }[] {
  const out: { u: number; v: number; w: number }[] = []
  const re = /(\d+)\s*[-–>]+\s*(\d+)\s*(?:[:=(]\s*(-?\d+(?:\.\d+)?)\s*\)?)?/g
  let m
  while ((m = re.exec(String(s)))) {
    const u = Number(m[1])
    const v = Number(m[2])
    if (u < 1 || v < 1 || u > n || v > n || u === v) continue
    out.push({ u, v, w: m[3] !== undefined ? Number(m[3]) : 1 })
  }
  return out
}

export const edgesToString = (edges: { u: number; v: number; w: number }[], weighted = true) => edges.map((e) => `${e.u}-${e.v}${weighted ? `:${e.w}` : ''}`).join(' ')

export function circlePos(n: number): [number, number][] {
  return Array.from({ length: n }, (_, i) => {
    const a = (2 * Math.PI * i) / n - Math.PI / 2
    return [50 + 40 * Math.cos(a), 50 + 40 * Math.sin(a)]
  })
}

export function toGraph(inp: Input): G {
  const n = Math.max(2, Math.min(10, Number(inp.n) || 6))
  const directed = inp.directed === 'yes' || inp.directed === true
  let edges = parseEdges(inp.edges ?? '', n)
  if (!directed) {
    const seen = new Set<string>()
    edges = edges.filter((e) => {
      const k = e.u < e.v ? `${e.u}-${e.v}` : `${e.v}-${e.u}`
      if (seen.has(k)) return false
      seen.add(k)
      return true
    })
  }
  const pos = Array.isArray(inp.pos) && inp.pos.length === n ? inp.pos : circlePos(n)
  return { n, directed, edges, pos }
}

export function adj(g: G): { v: number; w: number; e: number }[][] {
  const A: { v: number; w: number; e: number }[][] = Array.from({ length: g.n + 1 }, () => [])
  g.edges.forEach((e, i) => {
    A[e.u].push({ v: e.v, w: e.w, e: i })
    if (!g.directed) A[e.v].push({ v: e.u, w: e.w, e: i })
  })
  A.forEach((l) => l.sort((a, b) => a.v - b.v)) // vicini in ordine crescente
  return A
}

interface OpzioniGrafo {
  n?: number
  directed?: boolean
  weighted?: boolean
  minW?: number
  maxW?: number
  extra?: number
  connected?: boolean
}
/** Quanto è confuso un disegno: vertici a ridosso di un arco non loro, archi quasi sovrapposti, incroci. */
export function confusione(pos: [number, number][], archi: { u: number; v: number }[]): number {
  let c = 0
  const P = (i: number) => pos[i - 1]
  const lato = (a: [number, number], b: [number, number], p: [number, number]) => (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])
  archi.forEach((e, i) => {
    const [a, b] = [P(e.u), P(e.v)]
    const [dx, dy] = [b[0] - a[0], b[1] - a[1]]
    pos.forEach((p, k) => {
      if (k + 1 === e.u || k + 1 === e.v) return
      const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy)))
      if (Math.hypot(a[0] + t * dx - p[0], a[1] + t * dy - p[1]) < 11) c += 3
    })
    for (const f of archi.slice(i + 1)) {
      const comune = [e.u, e.v].find((x) => x === f.u || x === f.v)
      if (comune === undefined) {
        const [q, r] = [P(f.u), P(f.v)]
        if (lato(a, b, q) * lato(a, b, r) < 0 && lato(q, r, a) * lato(q, r, b) < 0) c++
        continue
      }
      const o = P(comune)
      const [p, q] = [P(e.u === comune ? e.v : e.u), P(f.u === comune ? f.v : f.u)]
      const angolo = Math.abs(Math.atan2(p[1] - o[1], p[0] - o[0]) - Math.atan2(q[1] - o[1], q[0] - o[0]))
      if (Math.min(angolo, 2 * Math.PI - angolo) < 0.33) c += 3
    }
  })
  return c
}
/** Fra qualche disegno a caso tiene il primo che si legge bene, o il migliore. */
export function randomGraph(r: Rng, opts: OpzioniGrafo = {}): Input {
  let meglio: { c: number; g: Input } | undefined
  for (let k = 0; k < 24; k++) {
    const { pos, edges, g } = unGrafo(r, opts)
    const c = confusione(pos, edges)
    if (!meglio || c < meglio.c) meglio = { c, g }
    if (c <= 1) break
  }
  return meglio!.g
}
// Grafo casuale "quasi planare": punti su griglia perturbata, archi tra vicini
function unGrafo(r: Rng, opts: OpzioniGrafo) {
  const n = opts.n ?? r.int(5, 8)
  const cols = n <= 4 ? 2 : n <= 9 ? 3 : 4
  const slots = r.shuffle(Array.from({ length: Math.ceil(n / cols) * cols }, (_, i) => i)).slice(0, n)
  const rowsN = Math.ceil(n / cols)
  const pos: [number, number][] = slots.map((s) => {
    const cx = s % cols
    const cy = Math.floor(s / cols)
    return [12 + (76 * cx) / Math.max(1, cols - 1) + r.int(-6, 6), 14 + (72 * cy) / Math.max(1, rowsN - 1) + r.int(-6, 6)]
  })
  const d = (a: number, b: number) => Math.hypot(pos[a][0] - pos[b][0], pos[a][1] - pos[b][1])
  const pairs: [number, number][] = []
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) pairs.push([i, j])
  pairs.sort((a, b) => d(a[0], a[1]) - d(b[0], b[1]))
  const chosen = new Set<string>()
  const uf = new UF(n, 'qu')
  const edges: { u: number; v: number; w: number }[] = []
  const wr = () => r.int(opts.minW ?? 1, opts.maxW ?? 9)
  const add = (a: number, b: number) => {
    const [u, v] = opts.directed && r.next() < 0.5 ? [b, a] : [a, b]
    edges.push({ u: u + 1, v: v + 1, w: wr() })
    chosen.add(`${a}-${b}`)
  }
  // albero di copertura sugli archi corti (connesso se richiesto)
  if (opts.connected !== false) {
    for (const [a, b] of pairs) {
      const ra = uf.find(a + 1).root
      const rb = uf.find(b + 1).root
      if (ra !== rb) {
        uf.union(ra, rb)
        add(a, b)
      }
    }
  }
  const extra = opts.extra ?? r.int(1, Math.max(1, Math.floor(n / 2)))
  let added = 0
  for (const [a, b] of pairs.slice(0, Math.min(pairs.length, n * 2))) {
    if (added >= extra) break
    if (chosen.has(`${a}-${b}`)) continue
    if (r.next() < 0.6) {
      add(a, b)
      added++
    }
  }
  const g: Input = { n, edges: edgesToString(edges, opts.weighted !== false), directed: opts.directed ? 'yes' : 'no', pos }
  return { pos, edges, g }
}

export function graphView(g: G, opts: { nodeTones?: Record<number, Tone>; edgeTones?: Record<number, Tone>; badges?: Record<number, string>; weighted?: boolean; title?: string } = {}): GraphView {
  const nodes: GNode[] = g.pos.map((p, i) => ({ id: `v${i + 1}`, label: String(i + 1), x: p[0], y: p[1], tone: opts.nodeTones?.[i + 1], badge: opts.badges?.[i + 1] }))
  const edges: GEdge[] = g.edges.map((e, i) => ({ u: `v${e.u}`, v: `v${e.v}`, w: e.w, tone: opts.edgeTones?.[i] }))
  return { kind: 'graph', nodes, edges, directed: g.directed, weighted: opts.weighted ?? true, title: opts.title }
}

const graphFields = (withSource: boolean, allowDirected: boolean, weighted = true): Field[] => [
  { key: 'n', label: 'Numero di vertici (1..n)', type: 'number', min: 2, max: 10 },
  { key: 'edges', label: weighted ? 'Archi, nella forma u-v:peso' : 'Archi u-v', type: 'text' },
  ...(allowDirected ? [{ key: 'directed', label: 'Grafo', type: 'select' as const, options: [{ value: 'no', label: 'Non orientato' }, { value: 'yes', label: 'Orientato' }] }] : []),
  ...(withSource ? [{ key: 's', label: 'Sorgente s', type: 'number' as const, min: 1, max: 10 }] : []),
]

const DEMO: Input = {
  n: 7,
  edges: '1-2:4 1-3:2 2-3:5 2-4:10 3-5:3 4-5:4 4-6:11 5-7:6 6-7:1 5-6:8',
  directed: 'no',
  s: 1,
  pos: [[12, 50], [35, 18], [35, 82], [62, 18], [62, 82], [88, 30], [88, 75]],
}

/* ---------------------------------- BFS ---------------------------------- */
export const bfs: Algorithm = {
  id: 'bfs',
  name: 'Visita in ampiezza (BFS)',
  chapter: 12,
  important: true,
  blurb: 'Esplora il grafo allargandosi un passo alla volta, come le onde nell’acqua, e intanto conta quanti archi servono per arrivare a ogni vertice.',
  pseudo: ['function BFS(Graph G, Vertex s) → Tree', '  for each v ∈ V do v.mark = false', '  T = {s}', '  F = Queue', '  Enqueue(F, s); s.mark = true; s.dist = 0', '  while F ≠ ∅ do', '    u = Dequeue(F)', '    Visit(u)', '    for each v adiacente a u do', '      if ¬ v.mark then', '        v.mark = true; T = T ∪ {v}', '        Enqueue(F, v)', '        v.parent = u; v.dist = u.dist + 1', '      end if', '    end for', '  end while', '  return T'],
  fields: graphFields(true, true, false),
  defaults: { ...DEMO },
  random: (r) => ({ ...randomGraph(r, { weighted: false, n: r.int(6, 9), directed: r.next() < 0.3 }), s: 1 }),
  run(inp) {
    const g = toGraph(inp)
    const A = adj(g)
    const s = Math.max(1, Math.min(g.n, Number(inp.s) || 1))
    const mark = new Array(g.n + 1).fill(false)
    const dist: number[] = new Array(g.n + 1).fill(INF)
    const nt: Record<number, Tone> = {}
    const et: Record<number, Tone> = {}
    const R = new Rec()
    const Q: number[] = [s]
    const order: number[] = []
    const view = (): View => ({
      kind: 'stack',
      views: [
        graphView(g, { nodeTones: { ...nt, ...Object.fromEntries(Q.map((q) => [q, 'frontier' as Tone])) }, edgeTones: et, badges: Object.fromEntries(dist.map((d, i) => [i, d === INF ? '' : `d${d}`]).slice(1)), weighted: false }),
        deposito('Coda F', 'coda', Q),
        deposito('Visitati finora', 'elenco', order, 'nessuno'),
      ],
    })
    mark[s] = true
    dist[s] = 0
    R.push(view(), `Si parte da ${s}. Lo marco, gli do distanza 0 e lo metto in coda. I vicini si guardano in ordine crescente.`, 5)
    let asks = 0
    let domande = 0
    while (Q.length) {
      const u = Q[0]
      if (asks++ < 6 && order.length > 0) R.push(view(), 'Prossima estrazione dalla coda.', 7, undefined, { type: 'pick', target: 'node', prompt: 'Quale vertice viene estratto (Dequeue) adesso?', answer: [`v${u}`], hint: 'È una coda, quindi esce il primo che è entrato.' })
      Q.shift()
      order.push(u)
      nt[u] = 'active'
      R.push(view(), `Dequeue → ${u}. Visit(${u}).`, 8, { u })
      const nuovi = A[u].map((x) => x.v).filter((v, i, tutti) => !mark[v] && tutti.indexOf(v) === i)
      if (nuovi.length && Q.length + nuovi.length > 1 && domande++ < 3) {
        const q = (a: number[]) => `[${a.join(', ')}]`
        const o = scelte(q([...Q, ...nuovi]), [q([...nuovi, ...Q]), q([...Q, ...A[u].map((x) => x.v)]), q([u, ...Q, ...nuovi]), q([...Q, ...[...nuovi].reverse()])], u)
        R.push(view(), `Ora si guardano i vicini di ${u}.`, 9, { u }, { type: 'choice', prompt: `Che cosa c’è in coda dopo aver guardato tutti i vicini di ${u}?`, ...o, hint: 'In coda entrano, in fondo, solo i vicini non ancora marcati. Quelli in coda o già visitati lo sono.' })
      }
      for (const { v, e } of A[u]) {
        if (!mark[v]) {
          mark[v] = true
          dist[v] = dist[u] + 1
          Q.push(v)
          et[e] = 'path'
          R.push(view(), `${v} non è marcato. Lo marco con parent = ${u} e dist = ${dist[v]}, poi lo metto in coda.`, 12, { u, v })
        } else R.push(view(), `${v} è già marcato, lo salto.`, 10, { u, v })
      }
      nt[u] = 'done'
    }
    R.push(view(), `L’ordine di visita è ${order.join(', ')}. Gli archi blu formano l'albero BFS (cammini minimi in numero di archi).`, 17)
    return R.frames
  },
  costs: [
    { op: 'BFS con liste di adiacenza', worst: 'O(n + m)' },
    { op: 'BFS con matrice di adiacenza', worst: 'O(n²)' },
  ],
  explain: `## Idea
È come lanciare un sasso in un lago. Prima si raggiungono tutti i vertici a distanza 1 da \`s\`, poi quelli a distanza 2, e così via. Usa una **coda** e marca i vertici quando vengono **scoperti** (non quando vengono visitati), così ognuno entra in coda una sola volta.

## Cosa produce
- Un **albero BFS** (\`parent\`), che contiene un **cammino minimo** (in numero di archi) da \`s\` a ogni vertice raggiungibile.
- In \`v.dist\` c'è la distanza in archi. \`PrintPath\` ricostruisce il cammino risalendo i \`parent\`.

## Costo
Ogni vertice entra in coda al più una volta, ogni lista di adiacenza si scorre una volta. In tutto \`O(n + m)\` con le liste e \`O(n²)\` con la matrice.

## Negli esercizi
Di solito i vicini si guardano in ordine crescente (o alfabetico). Scrivi l'ordine di visita e disegna l'albero.`,
}

/* ---------------------------------- DFS ---------------------------------- */
export const dfs: Algorithm = {
  id: 'dfs',
  name: 'Visita in profondità (DFS)',
  chapter: 12,
  important: true,
  blurb: 'Va avanti finché trova vertici nuovi, poi torna indietro. Di ogni vertice segna il tempo di scoperta e quello di fine.',
  pseudo: ['global time = 0', 'function DFS(Graph G)', '  for each u ∈ V do u.mark = White; u.parent = Nil', '  for each u ∈ V do', '    if u.mark == White then DFS-Visit(u)', 'function DFS-Visit(Vertex u)', '  u.mark = Gray', '  time = time + 1; u.dt = time', '  for each v adiacente a u do', '    if v.mark == White then', '      v.parent = u', '      DFS-Visit(v)', '    end if', '  end for', '  Visit(u)', '  time = time + 1; u.ft = time', '  u.mark = Black'],
  fields: graphFields(false, true, false),
  defaults: { ...DEMO, directed: 'yes', edges: '1-2 1-3 2-4 3-2 4-3 5-4 5-6 6-6 6-7 7-5', pos: DEMO.pos },
  random: (r) => randomGraph(r, { weighted: false, n: r.int(6, 8), directed: r.next() < 0.6, connected: r.next() < 0.7 }),
  run(inp) {
    const g = toGraph(inp)
    const A = adj(g)
    const color: Tone[] = new Array(g.n + 1).fill('idle')
    const dt: number[] = new Array(g.n + 1).fill(0)
    const ft: number[] = new Array(g.n + 1).fill(0)
    const et: Record<number, Tone> = {}
    let time = 0
    const R = new Rec()
    const stack: number[] = []
    const scoperti: number[] = []
    let chiusure = 0
    const badges = () => Object.fromEntries(Array.from({ length: g.n }, (_, i) => [i + 1, dt[i + 1] ? `${dt[i + 1]}/${ft[i + 1] || '·'}` : '']))
    const view = (): View => ({ kind: 'stack', views: [graphView(g, { nodeTones: Object.fromEntries(color.map((c, i) => [i, c])), edgeTones: et, badges: badges(), weighted: false }), deposito('Chiamate aperte', 'pila', stack, 'nessuna'), deposito('Ordine di scoperta', 'elenco', scoperti, 'nessuno')] })
    R.push(view(), 'All’inizio sono tutti bianchi. Accanto a ogni vertice c’è dt/ft, cioè il tempo di scoperta e quello di fine.', 3)
    let asks = 0
    const visit = (u: number) => {
      color[u] = 'active'
      dt[u] = ++time
      stack.push(u)
      scoperti.push(u)
      R.push(view(), `Entro in ${u} con DFS-Visit(${u}). Diventa grigio e dt = ${time}.`, 8, { time, u })
      for (const { v, e } of A[u]) {
        if (color[v] === 'idle') {
          const nextWhite = v
          if (asks++ < 5) R.push(view(), `Esploro i vicini di ${u}.`, 9, { u }, { type: 'pick', target: 'node', prompt: `Quale vertice scoprirà ora la DFS partendo da ${u}?`, answer: [`v${nextWhite}`], hint: 'Il primo vicino bianco in ordine crescente.' })
          et[e] = 'path'
          visit(v)
          color[u] = 'active'
        } else R.push(view(), `${v} ${color[v] === 'active' ? 'è grigio, quindi questo è un arco all’indietro' : 'è nero'}. Non ci entro.`, 10, { u, v })
      }
      if (chiusure++ < 3) R.push(view(), `Di ${u} ho guardato tutti i vicini.`, 15, { time, u }, { type: 'number', prompt: `Quanto varrà ${u}.ft?`, answer: time + 1, hint: 'Il contatore è uno solo. Cresce di uno a ogni scoperta e a ogni chiusura.' })
      color[u] = 'done'
      ft[u] = ++time
      stack.pop()
      R.push(view(), `Con ${u} ho finito. Diventa nero e ft = ${time}.`, 16, { time, u })
    }
    for (let u = 1; u <= g.n; u++) if (color[u] === 'idle') {
      R.push(view(), `${u} è ancora bianco, comincia un nuovo albero della foresta DF.`, 5, { u })
      visit(u)
    }
    R.push(view(), 'Foresta DF completa (archi blu). Ogni intervallo [dt, ft] è annidato o disgiunto (teorema delle parentesi).', 17)
    return R.frames
  },
  costs: [{ op: 'DFS con liste di adiacenza', worst: 'Θ(n + m)' }],
  explain: `## Idea
Dal vertice corrente vai al primo vicino non ancora scoperto e continua da lì, come in un labirinto. Quando non ci sono più vicini bianchi **torna indietro** (backtracking). Si scrive in modo ricorsivo, oppure con una **pila**.

## Colori e tempi
- Un vertice **bianco** non è ancora stato scoperto, uno **grigio** è scoperto ma la sua chiamata è ancora aperta, uno **nero** è finito.
- \`dt\` (discovery time) e \`ft\` (finish time) usano un unico contatore globale.
- Per il teorema delle parentesi, presi due vertici, gli intervalli \`[dt, ft]\` sono **disgiunti** o **uno contenuto nell'altro**.

## Classificazione degli archi (grafi orientati)
- Un arco **dell'albero** va verso un vertice bianco.
- Un arco **all'indietro** va verso un vertice grigio, e vuol dire che c'è un **ciclo**.
- Un arco **in avanti** o **di attraversamento** va verso un vertice nero.

## Costo
\`Θ(n + m)\`. A differenza della BFS copre **tutto** il grafo e restituisce una **foresta**.`,
}

/* ----------------------------- Componenti connesse ----------------------- */
export const connectedComponents: Algorithm = {
  id: 'cc',
  name: 'Componenti connesse',
  chapter: 12,
  blurb: 'Fa partire una DFS da ogni vertice ancora senza etichetta, e ogni DFS colora una componente.',
  pseudo: ['function CC(Graph G)', '  for each u ∈ V do u.cc = −1; u.parent = NIL', '  k = 0', '  for each u ∈ V do', '    if u.cc < 0 then', '      CC-visit(u, k)', '      k = k + 1', 'function CC-visit(Node u, Int k)', '  u.cc = k', '  for each v adiacente a u do', '    if v.cc < 0 then v.parent = u; CC-visit(v, k)'],
  fields: graphFields(false, false, false),
  defaults: { n: 9, edges: '1-2 2-3 1-3 4-5 6-7 7-8 6-8 8-9', directed: 'no', pos: [[12, 20], [35, 15], [22, 45], [60, 20], [85, 25], [15, 80], [40, 70], [65, 80], [88, 65]] },
  random: (r) => {
    const g = randomGraph(r, { weighted: false, n: r.int(7, 10), connected: false, extra: r.int(3, 6) })
    return g
  },
  run(inp) {
    const g = toGraph({ ...inp, directed: 'no' })
    const A = adj(g)
    const cc: number[] = new Array(g.n + 1).fill(-1)
    const et: Record<number, Tone> = {}
    const R = new Rec()
    const palette: Tone[] = ['active', 'path', 'done', 'pivot', 'compare', 'frontier', 'swap', 'bad']
    const gruppi = () => Array.from({ length: Math.max(0, ...cc) + 1 }, (_, c) => cc.flatMap((x, i) => (i > 0 && x === c ? [i] : []))).filter((x) => x.length)
    const view = (): View => ({
      kind: 'stack',
      views: [
        graphView(g, { nodeTones: Object.fromEntries(cc.map((c, i) => [i, c < 0 ? 'idle' : palette[c % palette.length]])), edgeTones: et, badges: Object.fromEntries(cc.map((c, i) => [i, c < 0 ? '' : `cc${c}`])), weighted: false }),
        deposito('Componenti trovate', 'insiemi', gruppi().map((x) => `{${x.join(', ')}}`), 'ancora nessuna'),
      ],
    })
    // risposta
    const tmp = new Array(g.n + 1).fill(-1)
    let comps = 0
    for (let u = 1; u <= g.n; u++) if (tmp[u] < 0) {
      const st = [u]
      tmp[u] = comps
      while (st.length) {
        const x = st.pop()!
        for (const { v } of A[x]) if (tmp[v] < 0) { tmp[v] = comps; st.push(v) }
      }
      comps++
    }
    R.push(view(), 'Nessun vertice etichettato.', 2, {}, { type: 'number', prompt: 'Quante componenti connesse ha questo grafo?', answer: comps, hint: 'Conta i "pezzi" separati, vertici isolati compresi.' })
    let k = 0
    const visit = (u: number) => {
      cc[u] = k
      R.push(view(), `${u}.cc = ${k}.`, 9, { k, u })
      for (const { v, e } of A[u]) if (cc[v] < 0) {
        et[e] = 'path'
        visit(v)
      }
    }
    for (let u = 1; u <= g.n; u++) if (cc[u] < 0) {
      R.push(view(), `${u} non ha ancora un’etichetta, quindi comincia la componente ${k}.`, 6, { k })
      visit(u)
      k++
    }
    R.push(view(), `${k} componenti connesse. Costo Θ(n + m).`, 7, { k })
    return R.frames
  },
  costs: [{ op: 'CC', worst: 'Θ(n + m)' }, { op: 'SCC (due visite per ogni vertice)', worst: 'O(n(n + m))', note: 'con Tarjan O(n + m)' }],
  explain: `## Componenti connesse (grafi non orientati)
\`u\` e \`v\` sono connessi se esiste un cammino tra loro. È una **relazione di equivalenza**, e le sue classi sono le componenti connesse. Basta lanciare una visita da ogni vertice non ancora etichettato.

## Componenti fortemente connesse (orientati)
\`u\` e \`v\` fortemente connessi se c'è un cammino \`u → v\` **e** uno \`v → u\`.
\`SCC(x) = D(x) ∩ A(x)\`, cioè i discendenti di \`x\`, trovati con una visita su \`G\`, che sono anche suoi antenati, trovati con una visita sul **grafo trasposto** \`Gᵀ\`.`,
}

/* -------------------------------- Kruskal -------------------------------- */
export const kruskal: Algorithm = {
  id: 'kruskal',
  name: 'Kruskal (MST)',
  chapter: 13,
  important: true,
  blurb: 'Prende gli archi dal più leggero al più pesante e tiene quelli che non chiudono un ciclo. Per saperlo usa Union-Find.',
  pseudo: ['function Kruskal-MST(Graph G = (V, E, w)) → Tree', '  UnionFind UF', '  T = ∅', '  for i = 1 to G.numNodi() do UF.makeSet(i)', '  Sort(E, w)', '  for each {u, v} ∈ E do', '    Tu = UF.find(u)', '    Tv = UF.find(v)', '    if Tu ≠ Tv then', '      T = T ∪ {{u, v}}', '      UF.union(Tu, Tv)', '    end if', '  end for', '  return T'],
  fields: graphFields(false, false),
  defaults: { ...DEMO },
  random: (r) => randomGraph(r, { n: r.int(6, 8), extra: r.int(3, 5) }),
  run(inp) {
    const g = toGraph({ ...inp, directed: 'no' })
    const uf = new UF(g.n, 'qur')
    const order = g.edges.map((_, i) => i).sort((a, b) => g.edges[a].w - g.edges[b].w || a - b)
    const et: Record<number, Tone> = {}
    const R = new Rec()
    let total = 0
    const listView = (cur = -1) => ({ kind: 'array' as const, title: 'Archi ordinati per peso', key: 'E', cells: order.map((i) => ({ id: `e${i}`, v: `${g.edges[i].u}-${g.edges[i].v}:${g.edges[i].w}` })), tones: Object.fromEntries(order.map((i, k) => [k, k === cur ? 'active' : et[i] === 'path' ? 'done' : et[i] === 'muted' ? 'bad' : 'idle'])) as Record<number, Tone> })
    const insiemi = () => {
      const m = new Map<number, number[]>()
      for (let v = 1; v <= g.n; v++) m.set(uf.find(v).root, [...(m.get(uf.find(v).root) ?? []), v])
      return [...m.values()].map((x) => `{${x.join(', ')}}`)
    }
    const view = (cur = -1, extra: Record<number, Tone> = {}): View => ({ kind: 'stack', views: [graphView(g, { edgeTones: { ...et, ...extra } }), listView(cur), deposito('Insiemi di Union-Find', 'insiemi', insiemi())] })
    R.push(view(), 'Ogni vertice è un insieme a sé. Archi ordinati per peso crescente.', 5)
    let asks = 0
    order.forEach((i, k) => {
      const e = g.edges[i]
      const tu = uf.find(e.u).root
      const tv = uf.find(e.v).root
      const ok = tu !== tv
      R.push(view(k, { [i]: 'compare' }), `Arco {${e.u}, ${e.v}} di peso ${e.w}.`, 7, { 'find(u)': tu, 'find(v)': tv }, asks++ < 7 ? { type: 'choice', prompt: `L'arco {${e.u}, ${e.v}} (peso ${e.w}) entra nel MST?`, options: ['Sì, unisce due alberi diversi', 'No, chiuderebbe un ciclo'], answer: ok ? 0 : 1, hint: 'Entra se u e v sono in componenti diverse della foresta corrente.' } : undefined)
      if (ok) {
        uf.union(tu, tv)
        et[i] = 'path'
        total += e.w
        R.push(view(k), `Aggiunto. Peso parziale ${total}.`, 10, { peso: total })
      } else {
        et[i] = 'muted'
        R.push(view(k), `Questo lo scarto, ${e.u} e ${e.v} sono già connessi.`, 9)
      }
    })
    R.push(view(), `MST di peso ${total}.`, 14, { peso: total })
    return R.frames
  },
  costs: [{ op: 'Kruskal', worst: 'O(m log n)', note: 'pesa soprattutto l’ordinamento degli archi, poi ci sono m find/union' }],
  explain: `## MST
Dato un grafo non orientato, connesso e pesato, un **albero di copertura minimo** è un sottoinsieme di \`n−1\` archi che connette tutti i vertici con peso totale minimo.

## Regole generiche
- Per la **regola del taglio**, dato un taglio che nessun arco blu attraversa, l'arco di peso **minimo** che lo attraversa può essere colorato di blu (sta in un MST).
- Per la **regola del ciclo**, in un ciclo senza archi rossi, l'arco di peso **massimo** può essere colorato di rosso (escluso).

## Kruskal
Kruskal guarda gli archi dal più leggero al più pesante e aggiunge ciascuno se **non crea un ciclo**, cioè se collega due alberi diversi della foresta. Per verificarlo in fretta usa una struttura **Union-Find**.

## Costo
Ordinamento \`O(m log m) = O(m log n)\` + \`m\` operazioni find/union.`,
}

/* ---------------------------------- Prim --------------------------------- */
export const prim: Algorithm = {
  id: 'prim',
  name: 'Prim (MST)',
  chapter: 13,
  important: true,
  blurb: 'Fa crescere un unico albero aggiungendo sempre l’arco più leggero che esce da esso.',
  pseudo: ['function Prim-MST(Graph G = (V, E, w), Vertex s)', '  for each v ∈ V do v.dist = ∞; v.parent = Nil; v.inMST = false', '  s.dist = 0', '  Q = PriorityQueue; Insert(Q, s, s.dist)', '  while ¬ Q.isEmpty() do', '    u = FindMin(Q); DeleteMin(Q)', '    u.inMST = true', '    for each v ∈ u.adj do', '      if ¬ v.inMST then', '        if v.dist == ∞ then', '          Insert(Q, v, w(u, v)); v.dist = w(u, v); v.parent = u', '        else if w(u, v) < v.dist then', '          DecreaseKey(Q, v, w(u, v)); v.dist = w(u, v); v.parent = u', '        end if', '  end while'],
  fields: graphFields(true, false),
  defaults: { ...DEMO },
  random: (r) => ({ ...randomGraph(r, { n: r.int(6, 8), extra: r.int(3, 5) }), s: 1 }),
  run(inp) {
    const g = toGraph({ ...inp, directed: 'no' })
    const A = adj(g)
    const s = Math.max(1, Math.min(g.n, Number(inp.s) || 1))
    const dist: number[] = new Array(g.n + 1).fill(INF)
    const par: number[] = new Array(g.n + 1).fill(0)
    const parE: number[] = new Array(g.n + 1).fill(-1)
    const inM = new Array(g.n + 1).fill(false)
    const inQ = new Set<number>([s])
    const R = new Rec()
    dist[s] = 0
    const view = (cur = 0): View => {
      const nt: Record<number, Tone> = {}
      const et: Record<number, Tone> = {}
      for (let v = 1; v <= g.n; v++) {
        if (inM[v]) nt[v] = 'done'
        else if (inQ.has(v)) nt[v] = 'frontier'
        if (parE[v] >= 0) et[parE[v]] = inM[v] ? 'path' : 'frontier'
      }
      if (cur) nt[cur] = 'active'
      return {
        kind: 'stack',
        views: [
          graphView(g, { nodeTones: nt, edgeTones: et, badges: Object.fromEntries(dist.map((d, i) => [i, fmt(d)]).slice(1)) }),
          deposito('Coda di priorità Q', 'priorita', [...inQ].sort((a, b) => dist[a] - dist[b] || a - b).map((v) => [v, `dist ${fmt(dist[v])}`])),
        ],
      }
    }
    R.push(view(), `Partiamo da ${s}. L’etichetta è v.dist, cioè il peso dell’arco più leggero che collega v all’albero.`, 4)
    let total = 0
    let asks = 0
    while (inQ.size) {
      let u = -1
      for (const v of inQ) if (u < 0 || dist[v] < dist[u] || (dist[v] === dist[u] && v < u)) u = v
      if (asks++ < 6 && inM.some(Boolean)) R.push(view(), 'Prossima estrazione dalla coda di priorità.', 6, undefined, { type: 'pick', target: 'node', prompt: 'Quale vertice entra ora nell’albero?', answer: [`v${u}`], hint: 'Il vertice in coda (giallo chiaro) con dist minima.' })
      inQ.delete(u)
      inM[u] = true
      total += dist[u]
      R.push(view(u), `Estraggo ${u} (dist ${dist[u]})${par[u] ? ` e aggiungo l’arco {${par[u]}, ${u}}` : ''}.`, 7, { u, peso: total })
      for (const { v, w, e } of A[u]) {
        if (inM[v]) continue
        if (dist[v] === INF) {
          dist[v] = w
          par[v] = u
          parE[v] = e
          inQ.add(v)
          R.push(view(u), `Insert di ${v} con chiave ${w}.`, 11, { u, v })
        } else if (w < dist[v]) {
          dist[v] = w
          par[v] = u
          parE[v] = e
          R.push(view(u), `DecreaseKey di ${v} a ${w}, perché l’arco {${u}, ${v}} è più leggero.`, 13, { u, v })
        }
      }
    }
    R.push(view(), `MST di peso ${total}.`, 15, { peso: total })
    return R.frames
  },
  costs: [
    { op: 'Prim con heap binario', worst: 'O(m log n)' },
    { op: 'Prim con array (senza heap)', worst: 'O(n²)', note: 'meglio su grafi densi' },
  ],
  explain: `## Idea
Parti da un vertice \`s\` e fai crescere **un solo albero**. A ogni passo aggiungi l'arco di peso minimo che collega un vertice dell'albero a uno fuori. È la **regola del taglio** applicata al taglio (albero, resto).

## Implementazione
Una **coda di priorità** contiene i vertici fuori dall'albero e la chiave \`v.dist\` è il peso del miglior arco verso l'albero. Quando un vertice entra, si aggiornano i vicini (\`Insert\` o \`DecreaseKey\`).

## Costo
Ci sono \`n\` estrazioni e al più \`m\` decreaseKey, quindi \`O(m log n)\` con heap binario. La struttura è la stessa di **Dijkstra**, cambia solo la chiave (\`w(u,v)\` invece di \`D[u] + w(u,v)\`).`,
}

/* -------------------------------- Dijkstra ------------------------------- */
export const dijkstra: Algorithm = {
  id: 'dijkstra',
  name: 'Dijkstra',
  chapter: 14,
  important: true,
  blurb: 'Trova i cammini minimi da una sorgente quando i pesi sono ≥ 0, estraendo ogni volta il vertice con D minima.',
  pseudo: ['function Dijkstra(Graph G = (V, E, w), Int s) → Double[1..n]', '  for v = 1 to n do D[v] = +∞; pred[v] = −1', '  D[s] = 0', '  Q = PriorityQueue; Insert(Q, s, D[s])', '  while ¬ Q.isEmpty() do', '    u = FindMin(Q); DeleteMin(Q)', '    for each v ∈ u.adj do', '      if D[v] == +∞ then', '        D[v] = D[u] + w(u, v); Insert(Q, v, D[v]); pred[v] = u', '      else if D[u] + w(u, v) < D[v] then', '        DecreaseKey(Q, v, D[u] + w(u, v))', '        D[v] = D[u] + w(u, v); pred[v] = u', '      end if', '  end while', '  return D'],
  fields: graphFields(true, true),
  defaults: { ...DEMO },
  random: (r) => ({ ...randomGraph(r, { n: r.int(6, 8), extra: r.int(2, 4), directed: r.next() < 0.4 }), s: 1 }),
  run(inp) {
    const g = toGraph(inp)
    const A = adj(g)
    const s = Math.max(1, Math.min(g.n, Number(inp.s) || 1))
    const D: number[] = new Array(g.n + 1).fill(INF)
    const predE: number[] = new Array(g.n + 1).fill(-1)
    const pred: number[] = new Array(g.n + 1).fill(-1)
    const done = new Array(g.n + 1).fill(false)
    const Q = new Set<number>([s])
    D[s] = 0
    const R = new Rec()
    const view = (cur = 0, relax = -1): View => {
      const nt: Record<number, Tone> = {}
      const et: Record<number, Tone> = {}
      for (let v = 1; v <= g.n; v++) {
        if (done[v]) nt[v] = 'done'
        else if (Q.has(v)) nt[v] = 'frontier'
        if (predE[v] >= 0) et[predE[v]] = done[v] ? 'path' : 'frontier'
      }
      if (cur) nt[cur] = 'active'
      if (relax >= 0) et[relax] = 'compare'
      return {
        kind: 'stack',
        views: [
          graphView(g, { nodeTones: nt, edgeTones: et, badges: Object.fromEntries(D.map((d, i) => [i, fmt(d)]).slice(1)) }),
          deposito('Coda di priorità Q', 'priorita', [...Q].sort((a, b) => D[a] - D[b] || a - b).map((v) => [v, `D ${fmt(D[v])}`])),
          { kind: 'array', title: 'D[v]', key: 'D', cells: D.slice(1).map((d, i) => ({ id: `d${i}`, v: fmt(d) })), tones: Object.fromEntries(D.slice(1).map((_, i) => [i, done[i + 1] ? 'done' : cur === i + 1 ? 'active' : 'idle'])) as Record<number, Tone>, showIndex: true },
          { kind: 'array', title: 'pred[v]', key: 'P', cells: pred.slice(1).map((d, i) => ({ id: `p${i}`, v: d })), showIndex: true },
        ],
      }
    }
    R.push(view(), `D[${s}] = 0, tutti gli altri +∞.`, 3)
    let asks = 0
    let rilassati = 0
    while (Q.size) {
      let u = -1
      for (const v of Q) if (u < 0 || D[v] < D[u] || (D[v] === D[u] && v < u)) u = v
      if (asks < 6 && done.some(Boolean)) {
        asks++
        R.push(view(), 'FindMin sulla coda.', 6, undefined, { type: 'pick', target: 'node', prompt: 'Quale vertice estrae Dijkstra adesso?', answer: [`v${u}`], hint: 'Tra i vertici in coda, quello con D minima.' })
      }
      Q.delete(u)
      done[u] = true
      R.push(view(u), `Estraggo ${u}. Da ora D[${u}] = ${fmt(D[u])} è definitiva.`, 6, { u })
      for (const { v, w, e } of A[u]) {
        if (done[v]) continue
        const nd = D[u] + w
        if (D[u] > 0 && nd < D[v] && rilassati++ < 3) R.push(view(u, e), `Guardo l’arco da ${u} a ${v}, di peso ${w}.`, 7, { u, v, [`D[${u}]`]: D[u], [`w(${u}, ${v})`]: w }, { type: 'number', prompt: `Quanto varrà D[${v}] dopo questo rilassamento?`, answer: nd, hint: `Si confronta D[${u}] + w(${u}, ${v}) con il valore di adesso, ${fmt(D[v])}.` })
        if (D[v] === INF) {
          D[v] = nd
          pred[v] = u
          predE[v] = e
          Q.add(v)
          R.push(view(u, e), `D di ${v} era ∞ e diventa ${nd}. Insert.`, 9, { u, v })
        } else if (nd < D[v]) {
          const old = D[v]
          D[v] = nd
          pred[v] = u
          predE[v] = e
          R.push(view(u, e), `Per ${v} si ha ${D[u]} + ${w} = ${nd} < ${old}, quindi DecreaseKey.`, 11, { u, v })
        } else R.push(view(u, e), `Per ${v} si ha ${D[u]} + ${w} = ${nd} ≥ ${D[v]}, nessun miglioramento.`, 10, { u, v })
      }
    }
    R.push(view(), `Le distanze finali da ${s} sono ${D.slice(1).map((d, i) => `${fmt(d)} per ${i + 1}`).join(', ')}. Gli archi blu formano l'albero dei cammini minimi.`, 15)
    return R.frames
  },
  costs: [
    { op: 'Dijkstra con heap binario', worst: 'O(m log n)' },
    { op: 'Dijkstra con array', worst: 'O(n²)' },
    { op: 'Dijkstra con d-heap (d = m/n)', worst: 'O(m log_{m/n} n)' },
  ],
  explain: `## Ipotesi
Tutti gli archi hanno peso **≥ 0**. Con pesi negativi Dijkstra può sbagliare, e allora si usa Bellman-Ford.

## Idea (greedy)
Mantiene stime \`D[v]\` e un insieme di vertici "definitivi". A ogni passo estrae dalla coda il vertice con \`D\` **minima**. Per il **Lemma di Dijkstra** la sua stima è esatta. Poi rilassa gli archi uscenti.

## Rilassamento
\`if D[u] + w(u, v) < D[v] then D[v] = D[u] + w(u, v)\`.

## Costo
Ci sono \`n\` FindMin/DeleteMin e al più \`m\` Insert/DecreaseKey. Fanno \`O(m log n)\` con heap binario e \`O(n²)\` con un semplice array, che è meglio per grafi densi.

## Negli esercizi
Di solito si compila una tabella con i valori di \`D\` dopo ogni estrazione e si scrive l'ordine di estrazione.`,
}

/* ------------------------------ Bellman-Ford ----------------------------- */
export const bellmanFord: Algorithm = {
  id: 'bellman-ford',
  name: 'Bellman-Ford',
  chapter: 14,
  important: true,
  blurb: 'Rilassa tutti gli archi per n−1 volte. Funziona anche con pesi negativi.',
  pseudo: ['function BellmanFord(Graph G = (V, E, w), Int s) → Double[1..n]', '  for v = 1 to n do D[v] = +∞; pred[v] = −1', '  D[s] = 0', '  for i = 1 to n − 1 do', '    modificato = false', '    for each (u, v) ∈ E do', '      if D[u] + w(u, v) < D[v] then', '        D[v] = D[u] + w(u, v); pred[v] = u', '        modificato = true', '      end if', '    if ¬ modificato then break      ▷ terminazione anticipata', '  for each (u, v) ∈ E do', '    if D[u] + w(u, v) < D[v] then error "ciclo negativo"', '  return D'],
  fields: graphFields(true, false),
  defaults: { n: 5, edges: '1-2:6 1-4:7 2-3:5 2-4:8 2-5:-4 3-2:-2 4-3:-3 4-5:9 5-1:2 5-3:7', directed: 'yes', s: 1, pos: [[10, 50], [40, 15], [80, 15], [40, 85], [80, 85]] },
  random: (r) => {
    const g = randomGraph(r, { n: r.int(5, 6), directed: true, minW: -3, maxW: 9, extra: r.int(2, 3) })
    return { ...g, s: 1 }
  },
  run(inp) {
    const g = toGraph({ ...inp, directed: 'yes' })
    const s = Math.max(1, Math.min(g.n, Number(inp.s) || 1))
    const D: number[] = new Array(g.n + 1).fill(INF)
    const predE: number[] = new Array(g.n + 1).fill(-1)
    D[s] = 0
    const R = new Rec()
    const view = (cur = -1, iter = 0): View => {
      const et: Record<number, Tone> = {}
      predE.forEach((e) => { if (e >= 0) et[e] = 'path' })
      if (cur >= 0) et[cur] = 'compare'
      return {
        kind: 'stack',
        views: [
          graphView(g, { edgeTones: et, nodeTones: { [s]: 'done' }, badges: Object.fromEntries(D.map((d, i) => [i, fmt(d)]).slice(1)) }),
          { kind: 'array', title: `D[v]${iter ? ` (iterazione ${iter})` : ''}`, key: 'D', cells: D.slice(1).map((d, i) => ({ id: `d${i}`, v: fmt(d) })), showIndex: true },
          { kind: 'array', title: 'pred[v]', key: 'P', cells: predE.slice(1).map((e, i) => ({ id: `p${i}`, v: e < 0 ? -1 : g.edges[e].u })), showIndex: true },
          { kind: 'array', title: 'Archi, nell’ordine in cui si rilassano', key: 'E', cells: g.edges.map((e, i) => ({ id: `e${i}`, v: `${e.u}→${e.v}` })), tones: cur >= 0 ? { [cur]: 'active' } : {}, showIndex: false },
        ],
      }
    }
    R.push(view(), `D[${s}] = 0. Ogni iterazione rilassa gli archi nell'ordine in cui sono elencati.`, 3)
    let asks = 0
    let it = 0
    for (let i = 1; i <= g.n - 1; i++) {
      it = i
      let mod = false
      const snapshotD = [...D]
      // risposta: D dopo l'iterazione
      const sim = [...D]
      for (const e of g.edges) if (sim[e.u] + e.w < sim[e.v]) sim[e.v] = sim[e.u] + e.w
      const changed = sim.findIndex((x, k) => k > 0 && x !== snapshotD[k])
      if (asks < 3 && changed > 0) {
        asks++
        R.push(view(-1, i), `Inizio iterazione ${i}.`, 4, { i }, { type: 'number', prompt: `Quanto varrà D[${changed}] alla fine dell'iterazione ${i}?`, answer: sim[changed], hint: 'Rilassa gli archi uno alla volta nell’ordine dato. I miglioramenti si propagano già dentro la stessa iterazione.' })
      }
      g.edges.forEach((e, k) => {
        const better = D[e.u] + e.w < D[e.v]
        if (better) {
          const old = D[e.v]
          D[e.v] = D[e.u] + e.w
          predE[e.v] = k
          mod = true
          R.push(view(k, i), `Con l’arco (${e.u},${e.v}) si ha ${fmt(D[e.u])} + ${e.w} = ${D[e.v]} < ${fmt(old)}, quindi aggiorno.`, 8, { i })
        } else if (D[e.u] !== INF) R.push(view(k, i), `Con l’arco (${e.u},${e.v}) si ha ${fmt(D[e.u])} + ${e.w} ≥ ${fmt(D[e.v])}, quindi non cambia niente.`, 7, { i })
      })
      if (!mod) {
        R.push(view(-1, i), `Nell’iterazione ${i} non è cambiato niente, quindi mi fermo prima.`, 11, { i })
        break
      }
    }
    const neg = g.edges.some((e) => D[e.u] + e.w < D[e.v])
    R.push(view(-1, it), neg ? 'Un arco si rilassa ancora, quindi c’è un ciclo di costo negativo raggiungibile da s.' : `Le distanze finali sono ${D.slice(1).map((d, i) => `${fmt(d)} per ${i + 1}`).join(', ')}.`, neg ? 13 : 14)
    return R.frames
  },
  costs: [{ op: 'Bellman-Ford', worst: 'O(n · m)', note: 'rileva i cicli negativi' }],
  explain: `## Idea
Ripete per \`n−1\` volte il rilassamento di **tutti** gli archi. Si dimostra che dopo \`k\` iterazioni \`D[v]\` è al più il costo del miglior cammino da \`s\` a \`v\` con al più \`k\` archi. Un cammino minimo semplice ha al più \`n−1\` archi, quindi \`n−1\` iterazioni bastano.

## Pesi negativi e cicli negativi
Funziona con pesi negativi. Se dopo \`n−1\` iterazioni un arco si rilassa ancora, esiste un **ciclo di costo negativo** raggiungibile da \`s\` e le distanze non sono definite.

## Ottimizzazioni
- Se un'iterazione non modifica nulla ci si può fermare. È la **terminazione anticipata**.
- L'**ordine** dei rilassamenti conta, e con quello giusto basta un'iterazione.

## Costo
\`O(nm)\`.`,
}

/* ----------------------------- Floyd-Warshall ---------------------------- */
export function floydMatrix(g: G) {
  const n = g.n
  const D = Array.from({ length: n }, (_, x) => Array.from({ length: n }, (_, y) => (x === y ? 0 : INF)))
  for (const e of g.edges) {
    D[e.u - 1][e.v - 1] = Math.min(D[e.u - 1][e.v - 1], e.w)
    if (!g.directed) D[e.v - 1][e.u - 1] = Math.min(D[e.v - 1][e.u - 1], e.w)
  }
  const steps: number[][][] = [D.map((r) => [...r])]
  for (let k = 0; k < n; k++) {
    for (let x = 0; x < n; x++) for (let y = 0; y < n; y++) if (D[x][k] + D[k][y] < D[x][y]) D[x][y] = D[x][k] + D[k][y]
    steps.push(D.map((r) => [...r]))
  }
  return steps
}

export const floydWarshall: Algorithm = {
  id: 'floyd-warshall',
  name: 'Floyd-Warshall',
  chapter: 14,
  important: true,
  blurb: 'Trova i cammini minimi tra tutte le coppie, con D[x, y] = min(D[x, y], D[x, k] + D[k, y]).',
  pseudo: ['function FloydWarshall2(Graph G = (V, E, w)) → Double[1..n, 1..n]', '  for x = 1 to n do for y = 1 to n do', '    if x == y then D[x, y] = 0', '    else if (x, y) ∈ E then D[x, y] = w(x, y)', '    else D[x, y] = +∞', '  for k = 1 to n do', '    for x = 1 to n do', '      for y = 1 to n do', '        if D[x, k] + D[k, y] < D[x, y] then', '          D[x, y] = D[x, k] + D[k, y]', '          next[x, y] = next[x, k]', '  return D'],
  fields: graphFields(false, true),
  defaults: { n: 4, edges: '1-2:3 1-4:7 2-1:8 2-3:2 3-1:5 3-4:1 4-1:2', directed: 'yes', pos: [[20, 20], [80, 20], [80, 80], [20, 80]] },
  random: (r) => randomGraph(r, { n: r.int(4, 5), directed: true, extra: r.int(2, 4) }),
  run(inp) {
    const g = toGraph(inp)
    const n = g.n
    const D = Array.from({ length: n }, (_, x) => Array.from({ length: n }, (_, y) => (x === y ? 0 : INF)))
    for (const e of g.edges) {
      D[e.u - 1][e.v - 1] = Math.min(D[e.u - 1][e.v - 1], e.w)
      if (!g.directed) D[e.v - 1][e.u - 1] = Math.min(D[e.v - 1][e.u - 1], e.w)
    }
    const heads = Array.from({ length: n }, (_, i) => i + 1)
    const R = new Rec()
    const mv = (tn: Record<string, Tone> = {}, k = 0): View => ({ kind: 'stack', row: true, views: [graphView(g, { nodeTones: k ? { [k]: 'active' } : {} }), { kind: 'matrix', title: k ? `D dopo k = ${k}` : 'D⁽⁰⁾ (solo archi diretti)', cells: D.map((r) => r.map(fmt)), rowHeads: heads, colHeads: heads, tones: tn, corner: 'x \\ y' }] })
    R.push(mv(), 'Si comincia con 0 sulla diagonale, w(x, y) per gli archi e ∞ altrove.', 5)
    let asks = 0
    for (let k = 0; k < n; k++) {
      const tn: Record<string, Tone> = {}
      for (let i = 0; i < n; i++) {
        tn[`${k},${i}`] = 'compare'
        tn[`${i},${k}`] = 'compare'
      }
      // domanda su una cella che cambia
      const nd = D.map((r) => [...r])
      for (let x = 0; x < n; x++) for (let y = 0; y < n; y++) if (D[x][k] + D[k][y] < nd[x][y]) nd[x][y] = D[x][k] + D[k][y]
      let cx = -1
      let cy = -1
      for (let x = 0; x < n && cx < 0; x++) for (let y = 0; y < n; y++) if (nd[x][y] !== D[x][y]) { cx = x; cy = y; break }
      R.push(mv(tn, k + 1), `Con k = ${k + 1} i cammini possono passare per il vertice ${k + 1}. Riga e colonna ${k + 1} non cambiano.`, 6, { k: k + 1 }, cx >= 0 && asks++ < 4 ? { type: 'number', prompt: `Quanto varrà D[${cx + 1}, ${cy + 1}] dopo k = ${k + 1}?`, answer: nd[cx][cy], hint: `min(D[${cx + 1},${cy + 1}], D[${cx + 1},${k + 1}] + D[${k + 1},${cy + 1}]) = min(${fmt(D[cx][cy])}, ${fmt(D[cx][k])} + ${fmt(D[k][cy])})` } : undefined)
      const changed: Record<string, Tone> = {}
      for (let x = 0; x < n; x++)
        for (let y = 0; y < n; y++)
          if (D[x][k] + D[k][y] < D[x][y]) {
            D[x][y] = D[x][k] + D[k][y]
            changed[`${x},${y}`] = 'done'
          }
      R.push(mv({ ...tn, ...changed }, k + 1), Object.keys(changed).length ? `${Object.keys(changed).length === 1 ? 'È migliorata una cella' : `Sono migliorate ${Object.keys(changed).length} celle`}, in verde.` : 'Nessun miglioramento con questo k.', 10, { k: k + 1 })
    }
    const neg = D.some((r, i) => r[i] < 0)
    R.push(mv(), neg ? 'Un elemento della diagonale è negativo, quindi c’è un ciclo negativo.' : 'Matrice finale delle distanze tra tutte le coppie.', 12)
    return R.frames
  },
  costs: [{ op: 'Floyd-Warshall', worst: 'Θ(n³)', note: 'spazio Θ(n²) con la versione ottimizzata' }],
  explain: `## Problema
Cammini minimi tra **tutte le coppie** di vertici, anche con pesi negativi (senza cicli negativi).

## Programmazione dinamica
\`D[x, y, k]\` è il costo del cammino minimo da \`x\` a \`y\` che usa come vertici **intermedi** solo \`{1, …, k}\`.
- \`D[x, y, 0]\` vale 0 se \`x = y\`, \`w(x, y)\` se c'è l'arco, \`∞\` altrimenti.
- \`D[x, y, k] = min(D[x, y, k−1], D[x, k, k−1] + D[k, y, k−1])\`, perché o non passo da \`k\`, o ci passo una volta.

## Ottimizzazione dello spazio
Si può usare una sola matrice, perché con \`k\` fissato la riga \`k\` e la colonna \`k\` non cambiano. Lo spazio è \`Θ(n²)\`.

## Cammini
\`next[x, y]\` è il primo vertice dopo \`x\` sul cammino minimo verso \`y\`. Quando si migliora passando da \`k\`, \`next[x, y] = next[x, k]\`.

## Cicli negativi
Ce n'è uno se alla fine \`D[x, x] < 0\` per qualche \`x\`.

## Costo
\`Θ(n³)\`. Conviene su grafi densi rispetto a \`n\` esecuzioni di Dijkstra/Bellman-Ford.`,
}

export const graphAlgorithms = [bfs, dfs, connectedComponents, kruskal, prim, dijkstra, bellmanFord, floydWarshall]

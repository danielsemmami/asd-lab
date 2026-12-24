import type { Rng, Tone } from '../../../lib/types'
import type { Famiglia, Passo, RigaCelle, Svolgimento } from '../../../scritto/tipi'
import { adj, floydMatrix, graphView, randomGraph, toGraph, type G } from '../algorithms/graphs'
import { elenco, mescola, progetto } from './comune'

const p0 = { punti: 0 }
const INF = Infinity
const s = (x: number) => (x === INF ? '∞' : x === -INF ? '−∞' : String(x).replace('-', '−'))
const N = (g: G) => Array.from({ length: g.n }, (_, i) => i + 1)
const vertici = (g: G) => N(g).map(String)
const colora = (o: Record<number, Tone>) => o

/* -------------------------------------------------- algoritmi di riferimento */
export function bfsDa(g: G, v: number) {
  const A = adj(g)
  const d: number[] = Array(g.n + 1).fill(INF)
  const padre: number[] = Array(g.n + 1).fill(0)
  const ordine: number[] = []
  const code: number[][] = []
  const Q = [v]
  d[v] = 0
  while (Q.length) {
    const u = Q.shift()!
    ordine.push(u)
    for (const { v: w } of A[u])
      if (d[w] === INF) {
        d[w] = d[u] + 1
        padre[w] = u
        Q.push(w)
      }
    code.push([...Q])
  }
  return { d, padre, ordine, code }
}
export function dfsDi(g: G, da?: number) {
  const A = adj(g)
  const dt: number[] = Array(g.n + 1).fill(0)
  const ft: number[] = Array(g.n + 1).fill(0)
  const padre: number[] = Array(g.n + 1).fill(0)
  const indietro: [number, number][] = []
  const chiusi: number[] = []
  const scoperti: number[] = []
  const radici: number[] = []
  let t = 0
  const visita = (u: number) => {
    dt[u] = ++t
    scoperti.push(u)
    for (const { v } of A[u]) {
      if (!dt[v]) {
        padre[v] = u
        visita(v)
      } else if (!ft[v]) indietro.push([u, v])
    }
    ft[u] = ++t
    chiusi.push(u)
  }
  for (const u of da ? [da] : N(g))
    if (!dt[u]) {
      radici.push(u)
      visita(u)
    }
  return { dt, ft, padre, indietro, chiusi, scoperti, radici }
}
export function dijkstraDa(g: G, v: number, nodo: (x: number) => number = () => 0, inizio = 0) {
  const A = adj(g)
  const D: number[] = Array(g.n + 1).fill(INF)
  const pred: number[] = Array(g.n + 1).fill(0)
  const ordine: number[] = []
  const fatti = new Set<number>()
  const righe: number[][] = []
  D[v] = inizio
  for (;;) {
    const u = N(g).filter((x) => !fatti.has(x) && D[x] < INF).sort((a, b) => D[a] - D[b] || a - b)[0]
    if (!u) break
    fatti.add(u)
    ordine.push(u)
    for (const { v: w, w: peso } of A[u]) {
      const nuovo = D[u] + peso + nodo(w)
      if (!fatti.has(w) && nuovo < D[w]) {
        D[w] = nuovo
        pred[w] = u
      }
    }
    righe.push(D.slice(1))
  }
  return { D, pred, ordine, righe }
}
export function bellmanDa(g: G, v: number) {
  const D: number[] = Array(g.n + 1).fill(INF)
  const pred: number[] = Array(g.n + 1).fill(0)
  D[v] = 0
  const giri: number[][] = []
  for (let i = 1; i < g.n; i++) {
    let mosso = false
    for (const e of g.edges)
      if (D[e.u] + e.w < D[e.v]) {
        D[e.v] = D[e.u] + e.w
        pred[e.v] = e.u
        mosso = true
      }
    if (!mosso) break
    giri.push(D.slice(1))
  }
  return { D, pred, giri, negativo: g.edges.some((e) => D[e.u] + e.w < D[e.v]) }
}
export function kruskalDi(g: G) {
  const p = Array.from({ length: g.n + 1 }, (_, i) => i)
  const trova = (x: number): number => (p[x] === x ? x : trova(p[x]))
  const presi: typeof g.edges = []
  const scartati: typeof g.edges = []
  for (const e of [...g.edges].sort((a, b) => a.w - b.w)) {
    if (trova(e.u) === trova(e.v)) scartati.push(e)
    else {
      presi.push(e)
      p[trova(e.u)] = trova(e.v)
    }
  }
  return { presi, scartati, tot: presi.reduce((t, e) => t + e.w, 0) }
}
export const trasposto = (g: G): G => ({ ...g, edges: g.edges.map((e) => ({ ...e, u: e.v, v: e.u })) })

/* -------------------------------------------------- grafi su misura */
function grafo(r: Rng, o: { n?: number; orientato?: boolean; pesato?: boolean; min?: number; max?: number; extra?: number; connesso?: boolean }, va: (g: G) => boolean = () => true): G {
  for (let i = 0; ; i++) {
    const g = toGraph(randomGraph(r, { n: o.n ?? r.int(6, 7), directed: o.orientato, weighted: !!o.pesato, minW: o.min, maxW: o.max, extra: o.extra ?? r.int(2, 4), connected: o.connesso }))
    if (va(g) || i > 3000) return g
  }
}
/** Il disegno, con i vertici importanti colorati. */
const disegno = (g: G, pesato = false, toni: Record<number, Tone> = {}) => graphView(g, { weighted: pesato, nodeTones: colora(toni) })
const cammino = (padre: number[], t: number): number[] => (padre[t] ? [...cammino(padre, padre[t]), t] : [t])
const rigaDist = (nome: string, d: number[]): RigaCelle => ({ nome, ok: d.slice(1).map(s) })
const COSTO_VISITA = { t: 'Quanto costa, con liste di adiacenza, $n = |V|$ e $m = |E|$?', opz: ['$O(n + m)$', '$O(n \\cdot m)$', '$O(m \\log n)$', '$O(n^2)$'], perche: 'Nel caso pessimo si visita tutto il grafo. Ogni vertice entra in coda al più una volta e ogni lista di adiacenza si scorre una volta, quindi $O(n + m)$.' }
const COSTO_DFS = { ...COSTO_VISITA, perche: 'Ogni vertice si visita una volta sola e ogni lista di adiacenza si scorre una volta, quindi $O(n + m)$.' }
const COSTO_DIJKSTRA = { t: 'Quanto costa, con un heap binario, $n = |V|$ e $m = |E|$?', opz: ['$O(m \\log n)$', '$O(n + m)$', '$O(n \\cdot m)$', '$O(n^3)$'], perche: 'Ci sono al più $n$ estrazioni e $m$ fra inserimenti e `decreaseKey`, ognuno in $O(\\log n)$, quindi $O(m \\log n)$.' }
const SCELTA_BFS = ['Una visita in ampiezza, che raggiunge i vertici in ordine di distanza', 'Una visita in profondità, che va più lontano possibile', 'L’algoritmo di Kruskal', 'Un ordinamento topologico']
const distPasso = (g: G, da: number, d: number[], nome = `distanza da ${da}`): Passo => ({ k: 'celle', t: `Fai la visita sul grafo in figura partendo da ${da}. Scrivi la distanza di ogni vertice, con ∞ per quelli che non si raggiungono.`, angolo: 'vertice', colonne: vertici(g), righe: [rigaDist(nome, d)], tasti: ['∞'], ...p0, aiuto: 'Prima i vicini, a distanza 1. Poi i vicini dei vicini non ancora raggiunti, e così via. Se il grafo è orientato si seguono solo le frecce uscenti.', perche: `Le distanze sono ${N(g).map((v) => `${s(d[v])} per ${v}`).join(', ')}.` })

/* ================================================= visite in ampiezza */
const ampiezza: ((r: Rng) => Svolgimento)[] = [
  // vertici a distanza D
  (r) => {
    const esatto = r.next() < 0.6
    const g = grafo(r, { orientato: true, n: 7 }, (x) => new Set(bfsDa(x, 1).d.slice(1)).size >= 4)
    const { d } = bfsDa(g, 1)
    const D = 2
    const ris = N(g).filter((v) => (esatto ? d[v] === D : d[v] <= D)).length
    return progetto(r, {
      titolo: esatto ? 'I vertici a una distanza precisa' : 'I vertici abbastanza vicini',
      testo: `Dato un grafo **orientato** $G = (V, E)$, un vertice $v \\in V$ e un intero positivo $D$, progetta un algoritmo che restituisce il numero di vertici a distanza ${esatto ? '**esattamente** $D$' : '**minore o uguale** a $D$'} da $v$${esatto ? '' : ', contando anche $v$'}. La distanza di $w$ da $v$ è il minimo numero di archi per andare da $v$ a $w$.`,
      figura: disegno(g, false, { 1: 'active' }),
      idea: { t: 'Quale algoritmo conviene adattare?', opz: SCELTA_BFS, perche: 'Le distanze si misurano in archi, quindi basta una BFS. Dijkstra servirebbe solo con dei pesi, e costerebbe di più.' },
      prove: [distPasso(g, 1, d), { k: 'numero', t: `Con $v = 1$ e $D = ${D}$, che cosa restituisce?`, ok: ris, ...p0, perche: `Sono ${ris}.` }],
      righe: ['function contaVicini(Graph G = (V, E), Vertex v, Int D) → Int', '  for each x ∈ V do x.dist = [[0]]', '  Queue q; quanti = 0', '  v.dist = 0; q.enqueue(v)', '  while not q.isEmpty() do', '    u = q.dequeue()', ...(esatto ? ['    if u.dist == D then', '      quanti = quanti + 1', '    else'] : ['    quanti = quanti + 1', '    if u.dist < D then']), '      for each w ∈ u.adjacents() do', '        if [[1]] then', '          w.dist = [[2]]', '          [[3]]', '  return quanti'],
      buchi: [['∞', '0', 'D'], ['w.dist == ∞', 'w.dist ≠ ∞', 'w.dist > u.dist'], ['u.dist + 1', 'w.dist + 1', 'D'], ['q.enqueue(w)', 'q.dequeue()', 'q.enqueue(u)']],
      spiega: `La distanza ∞ segna i vertici non ancora scoperti. ${esatto ? 'Da un vertice a distanza $D$ non serve proseguire, perché dopo ci sono solo vertici più lontani.' : 'Da un vertice a distanza $D$ non si prosegue, perché i suoi vicini nuovi sarebbero troppo lontani.'}`,
      costi: [COSTO_VISITA],
      racconto: 'Si fa una visita in ampiezza da $v$, che esplora i vertici in ordine di distanza. Si contano quelli alla distanza richiesta, senza mettere in coda vertici più lontani di $D$. Il caso pessimo si ha quando tutti i vertici sono entro la distanza $D$.',
    })
  },
  // distanza da s a t, o cammino
  (r) => {
    const stampa = r.next() < 0.5
    const g = grafo(r, { orientato: true, n: 7 }, (x) => bfsDa(x, 1).d.slice(1).some((d) => d !== INF && d >= 3))
    const { d, padre } = bfsDa(g, 1)
    const t = N(g).filter((v) => d[v] !== INF).sort((a, b) => d[b] - d[a])[0]
    return progetto(r, {
      titolo: stampa ? 'Il cammino con meno archi' : 'Quanto dista un vertice da un altro',
      testo: `Dato un grafo **orientato** $G = (V, E)$ e due vertici $s, t \\in V$, progetta un algoritmo che ${stampa ? 'stampa un cammino da $s$ a $t$ con il minimo numero di archi, se esiste' : 'restituisce la distanza di $t$ da $s$, cioè il minimo numero di archi per andare da $s$ a $t$, oppure $\\infty$ se $t$ non si può raggiungere'}.`,
      figura: disegno(g, false, { 1: 'active', [t]: 'path' }),
      idea: { t: 'Quale algoritmo conviene adattare?', opz: SCELTA_BFS, perche: 'La prima volta che la BFS incontra $t$ ci è arrivata con il minimo numero di archi. Una DFS può arrivarci facendo un giro più lungo.' },
      prove: [distPasso(g, 1, d), stampa ? { k: 'fila', t: `Qual è il cammino trovato da $s = 1$ a $t = ${t}$? I vicini si guardano in ordine crescente.`, ok: cammino(padre, t), ...p0, aiuto: 'Parti da $t$ e risali ogni volta al vertice da cui è stato scoperto.', perche: `È ${cammino(padre, t).join(', ')}.` } : { k: 'numero', t: `Con $s = 1$ e $t = ${t}$, che cosa restituisce?`, ok: d[t], ...p0, perche: `La distanza è ${d[t]}, lungo ${cammino(padre, t).join(', ')}.` }],
      righe: stampa
        ? ['function camminoMinimo(Graph G = (V, E), Vertex s, Vertex t)', '  for each x ∈ V do x.mark = false; x.parent = NIL', '  Queue q; s.mark = true; q.enqueue(s)', '  while not q.isEmpty() and not t.mark do', '    u = [[0]]', '    for each w ∈ u.adjacents() do', '      if [[1]] then', '        w.mark = true', '        w.parent = [[2]]', '        q.enqueue(w)', '  if t.mark then stampa(s, t)', '  else print("non raggiungibile")', '', 'function stampa(Vertex s, Vertex x)', '  if x ≠ s then [[3]]', '  print(x)']
        : ['function distanza(Graph G = (V, E), Vertex s, Vertex t) → Int', '  if s == t then return 0', '  for each x ∈ V do x.dist = ∞', '  Queue q; s.dist = 0; q.enqueue(s)', '  while not q.isEmpty() do', '    u = [[0]]', '    for each w ∈ u.adjacents() do', '      if w == t then', '        return [[1]]', '      if [[2]] then', '        w.dist = u.dist + 1', '        q.enqueue(w)', '  return [[3]]'],
      buchi: stampa ? [['q.dequeue()', 'q.enqueue(u)', 's'], ['not w.mark', 'w.mark', 'w ≠ t'], ['u', 's', 'w'], ['stampa(s, x.parent)', 'stampa(x.parent, s)', 'print(x.parent)']] : [['q.dequeue()', 'q.enqueue(u)', 's'], ['u.dist + 1', 'w.dist', 'u.dist'], ['w.dist == ∞', 'w.dist ≠ ∞', 'w.dist < u.dist'], ['∞', '0', '−1']],
      spiega: stampa ? 'Ogni vertice ricorda da chi è stato scoperto. La stampa ricorsiva risale fino a $s$ e scrive al ritorno, così il cammino esce nel verso giusto.' : 'Appena $t$ compare fra i vicini di $u$ la sua distanza è quella di $u$ più 1, e si può smettere.',
      costi: [COSTO_VISITA],
      racconto: stampa ? 'Si fa una visita in ampiezza da $s$, ricordando per ogni vertice il padre nell’albero di visita. La BFS raggiunge ogni vertice con il minimo numero di archi. Se $t$ viene marcato, il cammino si ricostruisce risalendo i padri da $t$ a $s$.' : 'Si fa una visita in ampiezza da $s$. Il campo `dist` serve sia a contare gli archi sia a sapere se un vertice è già stato scoperto. Ci si ferma appena si incontra $t$. Se la coda si svuota prima, $t$ non è raggiungibile.',
    })
  },
  // connesso, o quanti raggiungibili
  (r) => {
    const conta = r.next() < 0.5
    const g = grafo(r, { n: 7, connesso: false, extra: r.int(5, 7) }, (x) => { const k = bfsDa(x, 1).ordine.length; return conta ? k >= 3 && k <= 6 : k >= 4 })
    const { d, ordine } = bfsDa(g, 1)
    return progetto(r, {
      titolo: conta ? 'Quanti vertici si raggiungono' : 'Il grafo è tutto un pezzo?',
      testo: `Dato un grafo **non orientato** $G = (V, E)$${conta ? ' e un vertice $s \\in V$, progetta un algoritmo che restituisce il numero di vertici raggiungibili da $s$, contando anche $s$' : ', progetta un algoritmo che dice se è **connesso**, cioè se esiste un cammino fra ogni coppia di vertici'}.`,
      figura: disegno(g, false, { 1: 'active' }),
      idea: { t: conta ? 'Quale di queste strade funziona?' : 'Quante visite servono?', opz: conta ? ['Una visita qualsiasi da $s$, contando i vertici marcati', 'Contare i vicini di $s$', 'Una visita da ogni vertice del grafo', 'Contare gli archi e aggiungere 1'] : ['Una sola, da un vertice qualsiasi. Poi si controlla se sono stati marcati tutti', 'Una da ogni vertice', 'Nessuna, basta contare gli archi', 'Due, da due vertici scelti a caso'], perche: conta ? 'La visita marca tutti e soli i vertici raggiungibili. Vanno bene sia la BFS sia la DFS.' : 'In un grafo non orientato, se da un vertice si raggiungono tutti, passando da lui si va da chiunque a chiunque. Avere almeno $n - 1$ archi non basta.' },
      prove: [distPasso(g, 1, d), conta ? { k: 'numero', t: 'Quanti sono i vertici raggiungibili da 1?', ok: ordine.length, ...p0, perche: `Sono ${elenco([...ordine].sort((a, b) => a - b))}.` } : { k: 'scelta', t: 'Il grafo in figura è connesso?', ...mescola(r, ordine.length === g.n ? ['Sì', 'No'] : ['No', 'Sì']), ...p0, perche: ordine.length === g.n ? 'Da 1 si raggiungono tutti i vertici.' : `Da 1 non si raggiungono ${elenco(N(g).filter((v) => d[v] === INF))}.` }],
      righe: conta ? ['function raggiungibili(Graph G = (V, E), Vertex s) → Int', '  for each x ∈ V do x.mark = false', '  Queue q; s.mark = true; q.enqueue(s)', '  quanti = [[0]]', '  while [[1]] do', '    u = q.dequeue()', '    for each w ∈ u.adjacents() do', '      if [[2]] then', '        w.mark = true', '        quanti = quanti + 1', '        q.enqueue(w)', '  return quanti'] : ['function connesso(Graph G = (V, E)) → Bool', '  for each x ∈ V do x.mark = false', '  v = un vertice qualsiasi di V', '  Queue q; v.mark = true; q.enqueue(v)', '  while [[1]] do', '    u = q.dequeue()', '    for each w ∈ u.adjacents() do', '      if [[2]] then', '        w.mark = true', '        q.enqueue(w)', '  for each x ∈ V do', '    if not x.mark then return [[0]]', '  return true'],
      buchi: [conta ? ['1', '0', '|V|'] : ['false', 'true'], ['not q.isEmpty()', 'q.isEmpty()', 'quanti < |V|'].slice(0, conta ? 3 : 2), ['not w.mark', 'w.mark', 'w ≠ u']],
      spiega: conta ? 'Il vertice $s$ si conta subito, gli altri quando vengono marcati. Così nessuno si conta due volte.' : 'Alla fine basta un vertice non marcato per dire che il grafo non è connesso.',
      costi: [COSTO_VISITA],
      racconto: conta ? 'Si visita il grafo a partire da $s$, contando i vertici nel momento in cui vengono marcati. La visita in ampiezza raggiunge tutti e soli i vertici per cui esiste un cammino da $s$.' : 'Si fa una visita da un vertice qualsiasi e poi si controlla che tutti siano stati marcati. Il grafo non è orientato, quindi se da $v$ si raggiungono tutti gli altri vertici, fra due qualsiasi di loro c’è un cammino che passa da $v$. Al costo della visita si aggiunge il controllo finale, in $O(n)$.',
    })
  },
  // passando da almeno un vertice intermedio, o da uno preciso
  (r) => {
    const uno = r.next() < 0.4
    const [S, T] = [1, 2]
    const g = grafo(r, { n: 7, extra: r.int(2, 4) }, (x) => bfsDa(x, 1).d[2] >= 1 && bfsDa(x, 1).d[2] <= 3 && bfsDa(x, 1).ordine.length === 7)
    const I = uno ? [r.int(3, 7)] : r.sample([3, 4, 5, 6, 7], 2).sort((a, b) => a - b)
    const [a, b] = [bfsDa(g, S).d, bfsDa(g, T).d]
    const ris = Math.min(...I.map((v) => a[v] + b[v]))
    const m = I[0]
    const dm = bfsDa(g, m).d
    return progetto(r, {
      titolo: uno ? 'Passando da una casella obbligata' : 'Passando da almeno una tappa',
      testo: uno ? 'Il tabellone di un gioco è un grafo **non orientato**, in cui i vertici sono le caselle e gli archi i collegamenti. A ogni mossa una pedina va in una casella collegata. Un giocatore parte dalla casella $i$, deve passare per $m$ e finire in $f$. Progetta un algoritmo che restituisce il minimo numero di mosse, oppure $\\infty$ se è impossibile.' : 'Il tabellone di un gioco è un grafo **non orientato** $G = (V, E)$. A ogni mossa ci si sposta in un vertice adiacente. Si parte da $s$ e si deve arrivare a $t$ passando per **almeno uno** dei vertici speciali $I \\subseteq V$. Progetta un algoritmo che restituisce il minimo numero di mosse.',
      figura: disegno(g, false, { [S]: 'active', [T]: 'path', ...Object.fromEntries(I.map((v) => [v, 'swap' as Tone])) }),
      idea: { t: 'Quante visite in ampiezza bastano?', opz: uno ? ['Una, a partire da $m$', 'Due, da $i$ e da $f$, più una da $m$', 'Una da ogni vertice', 'Una, a partire da $i$'] : ['Due, una da $s$ e una da $t$', 'Una da ogni vertice di $I$', 'Una sola, da $s$', 'Una da ogni vertice del grafo'], perche: uno ? 'Il cammino è formato da due pezzi, da $i$ a $m$ e da $m$ a $f$. Il grafo non è orientato, quindi la distanza da $i$ a $m$ è uguale a quella da $m$ a $i$. Una sola visita da $m$ le dà tutte e due.' : 'Passando per $v$ si fanno $d(s, v) + d(v, t)$ mosse. Il grafo non è orientato, quindi $d(v, t) = d(t, v)$, e con due visite si conoscono tutte le distanze che servono. Poi si sceglie il $v$ migliore.' },
      prove: uno ? [distPasso(g, m, dm, `distanza da ${m}`), { k: 'numero', t: `Con $i = ${S}$, $m = ${m}$ e $f = ${T}$, quante mosse servono?`, ok: dm[S] + dm[T], ...p0, perche: `$${dm[S]} + ${dm[T]} = ${dm[S] + dm[T]}$.` }] : [{ k: 'celle', t: `Con $s = ${S}$, $t = ${T}$ e $I = \\{${elenco(I)}\\}$, scrivi le distanze dei vertici dalle due sorgenti.`, angolo: 'vertice', colonne: vertici(g), righe: [rigaDist('da $s$', a), rigaDist('da $t$', b)], ...p0, perche: `Le mosse passando per ${I.map((v) => `${v} sono ${a[v] + b[v]}`).join(', per ')}.` }, { k: 'numero', t: 'Quindi qual è il minimo numero di mosse?', ok: ris, ...p0, perche: `È ${ris}.` }],
      righe: uno ? ['function mosse(Graph G = (V, E), Vertex i, Vertex m, Vertex f) → Int', '  for each x ∈ V do x.dist = ∞', '  Queue q; m.dist = 0; q.enqueue([[0]])', '  while not q.isEmpty() and (i.dist == ∞ [[1]] f.dist == ∞) do', '    u = q.dequeue()', '    for each w ∈ u.adjacents() do', '      if w.dist == ∞ then', '        w.dist = u.dist + 1', '        q.enqueue(w)', '  return [[2]]'] : ['function minimeMosse(Graph G = (V, E), Vertex s, Vertex t, Set I) → Int', '  Ds = BFS(G, s)', '  Dt = BFS(G, [[0]])', '  min = [[1]]', '  for each v ∈ [[2]] do', '    if [[3]] < min then', '      min = [[3]]', '  return min', '', 'function BFS(Graph G = (V, E), Vertex s) → Int[ ]', '  for each x ∈ V do D[x] = ∞', '  Queue q; D[s] = 0; q.enqueue(s)', '  while not q.isEmpty() do', '    u = q.dequeue()', '    for each w ∈ u.adjacents() do', '      if D[w] == ∞ then', '        D[w] = D[u] + 1; q.enqueue(w)', '  return D'],
      buchi: uno ? [['m', 'i', 'f'], ['or', 'and'], ['i.dist + f.dist', 'max(i.dist, f.dist)', 'f.dist']] : [['t', 's', 'I'], ['∞', '0', 'Ds[t]'], ['I', 'V', 'u.adjacents()'], ['Ds[v] + Dt[v]', 'Ds[v]', 'Ds[t] + Dt[v]']],
      spiega: uno ? 'Si continua finché manca almeno una delle due distanze. Se una resta $\\infty$ anche la somma è $\\infty$, che è la risposta giusta.' : 'Per ogni tappa possibile si sommano le due distanze e si tiene la somma più piccola.',
      costi: [{ ...COSTO_VISITA, perche: uno ? 'Si fa una sola visita in ampiezza, $O(n + m)$.' : 'Due visite costano $2 \\cdot O(n + m)$, e la ricerca del minimo $O(|I|) = O(n)$. In tutto $O(n + m)$.' }],
      racconto: uno ? 'Il percorso è fatto di due pezzi, da $i$ a $m$ e da $m$ a $f$, ognuno il più corto possibile. Il grafo non è orientato, quindi la distanza da $i$ a $m$ si può misurare anche partendo da $m$. Basta una visita in ampiezza da $m$, che si ferma quando ha raggiunto sia $i$ sia $f$.' : 'Il percorso migliore passa per il vertice $v \\in I$ che rende minima la somma $d(s, v) + d(v, t)$. Il grafo non è orientato, quindi $d(v, t) = d(t, v)$. Si fanno due visite in ampiezza, da $s$ e da $t$, e poi si cerca il minimo della somma fra i vertici di $I$.',
    })
  },
  // fortemente connessi
  (r) => {
    const conta = r.next() < 0.45
    const g = grafo(r, { orientato: true, n: 7, extra: r.int(3, 5) }, (x) => { const [a, b] = [bfsDa(x, 1).d, bfsDa(trasposto(x), 1).d]; const k = N(x).filter((v) => a[v] < INF && b[v] < INF).length; return k >= 3 && k <= 5 && a.slice(1).filter((d) => d < INF).length > k - (conta ? 0 : 1) })
    const [a, b] = [bfsDa(g, 1).d, bfsDa(trasposto(g), 1).d]
    const comp = N(g).filter((v) => a[v] < INF && b[v] < INF)
    const w = r.pick(N(g).filter((v) => v !== 1 && a[v] < INF))
    const si = comp.includes(w)
    return progetto(r, {
      titolo: conta ? 'La componente fortemente connessa di un vertice' : 'Andata e ritorno',
      testo: conta ? 'Dato un grafo **orientato** $G = (V, E)$ e un vertice $v \\in V$, progetta un algoritmo che restituisce il numero di vertici **fortemente connessi** con $v$, cioè dei vertici $w$ tali che $w$ è raggiungibile da $v$ e $v$ è raggiungibile da $w$.' : 'Dato un grafo **orientato** $G = (V, E)$ e due vertici $v_1, v_2 \\in V$, progetta un algoritmo che dice se appartengono alla stessa **componente fortemente connessa**.',
      figura: disegno(g, false, conta ? { 1: 'active' } : { 1: 'active', [w]: 'path' }),
      idea: { t: conta ? 'Come si trovano in una volta tutti i vertici da cui si può arrivare a $v$?' : 'Che cosa bisogna controllare?', opz: conta ? ['Visitando da $v$ il grafo trasposto, con tutti gli archi girati', 'Facendo una visita da ogni altro vertice', 'Visitando da $v$ il grafo com’è', 'Con un ordinamento topologico'] : ['Che $v_2$ sia raggiungibile da $v_1$ e $v_1$ da $v_2$', 'Che esista un arco da $v_1$ a $v_2$', 'Che $v_1$ e $v_2$ abbiano gli stessi vicini', 'Che $v_2$ sia raggiungibile da $v_1$'], perche: conta ? 'Un cammino da $w$ a $v$ in $G$ diventa un cammino da $v$ a $w$ nel trasposto $G^T$. Una sola visita li trova tutti, mentre una visita per ogni vertice costerebbe $O(n(n + m))$.' : 'In un grafo orientato si può andare senza poter tornare, quindi vanno controllati tutti e due i versi.' },
      prove: conta ? [{ k: 'fila', t: 'Quali vertici sono raggiungibili da 1, compreso 1?', ok: N(g).filter((v) => a[v] < INF), insieme: true, ...p0, perche: `Sono ${elenco(N(g).filter((v) => a[v] < INF))}.` }, { k: 'fila', t: 'Da quali vertici si può arrivare a 1, compreso 1?', ok: N(g).filter((v) => b[v] < INF), insieme: true, ...p0, aiuto: 'Segui le frecce al contrario, partendo da 1.', perche: `Sono ${elenco(N(g).filter((v) => b[v] < INF))}. In comune ci sono ${elenco(comp)}, quindi la risposta è ${comp.length}.` }] : [{ k: 'scelta', t: `Nel grafo in figura si può andare da ${w} a 1?`, ...mescola(r, si ? ['Sì', 'No'] : ['No', 'Sì']), ...p0, perche: si ? `Sì, e da 1 si arriva a ${w}. Quindi 1 e ${w} stanno nella stessa componente.` : `No. Da 1 si arriva a ${w}, ma non si torna indietro, quindi stanno in componenti diverse.` }],
      righe: conta ? ['function fortementeConnessi(Graph G = (V, E), Vertex v) → Int', '  for each x ∈ V do x.m1 = false; x.m2 = false', '  BFS(G, v), mettendo x.m1 = true su ogni vertice visitato', '  G = [[0]]', '  BFS(G, [[1]]), mettendo x.m2 = true su ogni vertice visitato', '  quanti = 0', '  for each x ∈ V do', '    if [[2]] then quanti = quanti + 1', '  return quanti'] : ['function stessaComponente(Graph G = (V, E), Vertex v1, Vertex v2) → Bool', '  return raggiunge(G, v1, v2) [[0]] raggiunge(G, [[1]])', '', 'function raggiunge(Graph G = (V, E), Vertex s, Vertex t) → Bool', '  if s == t then return true', '  for each x ∈ V do x.mark = false', '  Queue q; s.mark = true; q.enqueue(s)', '  while not q.isEmpty() do', '    u = q.dequeue()', '    for each w ∈ u.adjacents() do', '      if [[2]] then return true', '      if not w.mark then', '        w.mark = true', '        q.enqueue(w)', '  return [[3]]'],
      buchi: conta ? [['G con tutti gli archi girati', 'G senza il vertice v', 'G con i pesi cambiati di segno'], ['v', 'l’ultimo vertice visitato', 'un vertice qualsiasi'], ['x.m1 and x.m2', 'x.m1 or x.m2', 'x.m1 ≠ x.m2']] : [['and', 'or'], ['v2, v1', 'v1, v2', 'v1, v1'], ['w == t', 'w == s', 'w.mark'], ['false', 'true']],
      spiega: conta ? 'La componente è l’intersezione fra chi si raggiunge da $v$ e chi raggiunge $v$.' : 'La visita si ferma appena incontra la destinazione. Se la coda si svuota prima, non è raggiungibile.',
      costi: [{ ...COSTO_VISITA, perche: conta ? 'Le due visite costano $O(n + m)$ ciascuna. Anche girare gli archi costa $O(n + m)$, perché basta scorrere tutte le liste e riempirne di nuove. In tutto $O(n + m)$.' : 'Si fanno al più due visite in ampiezza, quindi $O(n + m)$.' }],
      racconto: conta ? 'L’insieme cercato è l’intersezione fra i vertici raggiungibili da $v$ e quelli da cui $v$ è raggiungibile. Il primo si trova con una visita da $v$. Il secondo con una visita da $v$ sul grafo trasposto, che ha gli stessi archi girati al contrario. Si usano due marcature e si contano i vertici che le hanno tutte e due.' : 'Due vertici stanno nella stessa componente fortemente connessa se ognuno è raggiungibile dall’altro. Si fanno due visite in ampiezza, una da $v_1$ che cerca $v_2$ e una da $v_2$ che cerca $v_1$. Se la prima fallisce la seconda non serve.',
    })
  },
  // raggio di un vertice, o altezza dell'albero radicato
  (r) => {
    const alb = r.next() < 0.45
    const g = grafo(r, { n: 7, extra: alb ? 0 : r.int(2, 3) }, (x) => bfsDa(x, 1).ordine.length === 7 && Math.max(...bfsDa(x, 1).d.slice(1)) >= 3 && (!alb || x.edges.length === 6))
    const { d, ordine } = bfsDa(g, 1)
    const max = Math.max(...d.slice(1))
    return progetto(r, {
      titolo: alb ? 'Quanto è alto l’albero visto da qui' : 'Il vertice più lontano',
      testo: alb ? 'Un **albero libero** è un grafo non orientato, connesso e senza cicli $G = (V, E)$. Scelto un vertice $r$ come radice diventa un albero radicato. Progetta un algoritmo che, dati $G$ e $r \\in V$, restituisce l’altezza dell’albero radicato in $r$.' : 'Dato un grafo **non orientato connesso** $G = (V, E)$ e un vertice $v \\in V$, si chiama raggio di $v$ la massima distanza fra $v$ e un altro vertice, contando gli archi. Progetta un algoritmo che lo calcola.',
      figura: disegno(g, false, { 1: 'active' }),
      idea: { t: 'Che cosa ha di speciale l’ultimo vertice visitato da una BFS?', opz: ['È a distanza massima dalla sorgente', 'Non ha vicini', 'È quello con più archi', 'Niente, l’ordine è casuale'], perche: `La BFS visita i vertici in ordine di distanza non decrescente. L’ultimo è fra i più lontani, e la sua distanza è ${alb ? 'l’altezza' : 'il raggio'}.` },
      prove: [distPasso(g, 1, d), { k: 'numero', t: alb ? 'Quanto è alto l’albero radicato in 1?' : 'Quanto vale il raggio del vertice 1?', ok: max, ...p0, perche: `È ${max}. L’ultimo vertice visitato è ${ordine.at(-1)}.` }],
      righe: ['function più lontano(Graph G = (V, E), Vertex v) → Int'.replace('più lontano', alb ? 'altezza' : 'raggio').replace('Vertex v', alb ? 'Vertex r' : 'Vertex v'), '  for each x ∈ V do x.dist = ∞', `  Queue q; ${alb ? 'r' : 'v'}.dist = 0; q.enqueue(${alb ? 'r' : 'v'})`, '  while not q.isEmpty() do', '    u = q.dequeue()', '    for each w ∈ u.adjacents() do', '      if [[0]] then', '        w.dist = [[1]]', '        q.enqueue(w)', '  return [[2]]'],
      buchi: [['w.dist == ∞', 'w.dist > u.dist', 'w ≠ u'], ['u.dist + 1', 'w.dist + 1', '1'], ['u.dist', 'u.dist + 1', '|V|']],
      spiega: 'Quando il ciclo finisce `u` è ancora l’ultimo vertice estratto dalla coda, quindi il più lontano.',
      costi: [alb ? { t: 'Quanto costa, con $n$ vertici?', opz: ['$\\Theta(n)$', '$\\Theta(n^2)$', '$\\Theta(n \\log n)$', '$O(\\log n)$'], perche: 'In un albero gli archi sono $m = n - 1$, quindi $\\Theta(n + m) = \\Theta(n)$.' } : { t: 'Quanto costa, sapendo che il grafo è connesso?', opz: ['$\\Theta(m)$', '$\\Theta(n)$', '$O(n \\cdot m)$', '$O(m \\log n)$'], perche: 'La visita costa $\\Theta(n + m)$. In un grafo connesso $m \\ge n - 1$, quindi si può scrivere $\\Theta(m)$.' }],
      racconto: `Si fa una visita in ampiezza da ${alb ? '$r$' : '$v$'}. I vertici vengono visitati in ordine di distanza non decrescente, quindi l’ultimo estratto dalla coda è a distanza massima, e la sua distanza è ${alb ? 'l’altezza dell’albero radicato in $r$' : 'il raggio'}.`,
    })
  },
  // ciclo minimo per v, o per due vertici entro K
  (r) => {
    const due = r.next() < 0.45
    const g = grafo(r, { orientato: true, n: 7, extra: r.int(3, 5) }, (x) => { const d = bfsDa(x, 1).d; const c = Math.min(...x.edges.filter((e) => e.v === 1).map((e) => d[e.u] + 1)); return c < INF && c >= 3 })
    const d = bfsDa(g, 1).d
    const c = Math.min(...g.edges.filter((e) => e.v === 1).map((e) => d[e.u] + 1))
    const altri = N(g).filter((v) => v !== 1 && d[v] < INF && bfsDa(g, v).d[1] < INF)
    const w = r.pick(altri)
    const giro = d[w] + bfsDa(g, w).d[1]
    const K = giro + r.pick([-1, 0, 1])
    return progetto(r, {
      titolo: due ? 'Un ciclo corto che passa da due vertici' : 'Il ciclo più corto che passa di qui',
      testo: due ? 'Dato un grafo **orientato** $G = (V, E)$, due vertici $v_1, v_2 \\in V$ e un naturale $K$, progetta un algoritmo che dice se esiste un ciclo di lunghezza minore o uguale a $K$ che passa sia per $v_1$ sia per $v_2$. Il ciclo può ripassare da uno stesso vertice.' : 'Dato un grafo **orientato** $G = (V, E)$ e un vertice $v \\in V$, progetta un algoritmo che restituisce il numero di archi del ciclo più corto che contiene $v$, oppure $\\infty$ se $v$ non sta su nessun ciclo.',
      figura: disegno(g, false, due ? { 1: 'active', [w]: 'path' } : { 1: 'active' }),
      idea: { t: due ? 'Come è fatto un ciclo che passa per i due vertici?' : 'Quando si chiude un ciclo che passa per $v$?', opz: due ? ['Un cammino da $v_1$ a $v_2$ seguito da uno da $v_2$ a $v_1$', 'Due cammini da $v_1$ a $v_2$', 'Un arco da $v_1$ a $v_2$ e uno da $v_2$ a $v_1$', 'Tutti i vertici del grafo una volta'] : ['Quando un vertice già visitato ha $v$ fra i suoi vicini', 'Quando la coda si svuota', 'Quando un vertice ha due archi entranti', 'Quando si torna a visitare un vertice qualsiasi'], perche: due ? 'I due pezzi si possono scegliere in modo indipendente, ognuno il più corto possibile. Le lunghezze minime sono le due distanze.' : 'Da $v$ si arriva a $u$ con $d(u)$ archi, e l’arco da $u$ a $v$ chiude il ciclo. La BFS trova prima gli $u$ più vicini.' },
      prove: due ? [distPasso(g, 1, d), { k: 'numero', t: `Con $v_1 = 1$ e $v_2 = ${w}$, quanto è lungo il ciclo più corto che passa da tutti e due?`, ok: giro, ...p0, perche: `$${d[w]} + ${giro - d[w]} = ${giro}$. Con $K = ${K}$ la risposta è ${giro <= K ? 'sì' : 'no'}.` }] : [distPasso(g, 1, d), { k: 'numero', t: 'Quanti archi ha il ciclo più corto che passa per 1?', ok: c, ...p0, aiuto: 'Cerca i vertici con una freccia verso 1, e prendi il più vicino a 1.', perche: `Ha ${c} archi.` }],
      righe: due ? ['function cicloCorto(Graph G = (V, E), Vertex v1, Vertex v2, Int K) → Bool', '  return distanza(G, v1, v2) + distanza(G, [[0]]) [[1]] K', '', 'function distanza(Graph G = (V, E), Vertex s, Vertex t) → Int', '  for each x ∈ V do x.dist = ∞', '  Queue q; s.dist = 0; q.enqueue(s)', '  while not q.isEmpty() do', '    u = q.dequeue()', '    for each w ∈ u.adjacents() do', '      if w == t then return [[2]]', '      if w.dist == ∞ then', '        w.dist = u.dist + 1; q.enqueue(w)', '  return [[3]]'] : ['function cicloMinimo(Graph G = (V, E), Vertex v) → Int', '  for each x ∈ V do x.dist = ∞', '  Queue q; v.dist = 0; q.enqueue(v)', '  while not q.isEmpty() do', '    u = q.dequeue()', '    if [[0]] then', '      return [[1]]', '    for each w ∈ u.adjacents() do', '      if w.dist == ∞ then', '        w.dist = [[2]]; q.enqueue(w)', '  return [[3]]'],
      buchi: due ? [['v2, v1', 'v1, v2', 'v2, v2'], ['≤', '≥', '=='], ['u.dist + 1', 'u.dist', 'w.dist'], ['∞', '0', 'K']] : [['v ∈ u.adjacents()', 'u ∈ v.adjacents()', 'u == v'], ['u.dist + 1', 'u.dist', 'v.dist + 1'], ['u.dist + 1', 'v.dist + 1', '1'], ['∞', '0', '|V|']],
      spiega: due ? 'Se uno dei due cammini non esiste la sua distanza è $\\infty$, la somma supera $K$ e la risposta è giustamente no.' : 'Gli archi del ciclo sono quelli da $v$ a $u$, cioè `u.dist`, più quello che torna a $v$.',
      costi: [{ ...COSTO_VISITA, perche: due ? 'Due visite in ampiezza, quindi $O(n + m)$.' : 'È una visita in ampiezza che può fermarsi prima. Se il ciclo non c’è si visita tutto, quindi $O(n + m)$.' }],
      racconto: due ? 'Un ciclo che passa per $v_1$ e $v_2$ è fatto di un cammino da $v_1$ a $v_2$ e di uno da $v_2$ a $v_1$. Il più corto ha lunghezza pari alla somma delle due distanze. Basta calcolarle con due visite in ampiezza e controllare se la somma è al più $K$.' : 'Si fa una visita in ampiezza da $v$. I vertici escono dalla coda in ordine di distanza. Il primo che ha $v$ fra i suoi vicini chiude il ciclo più corto, che ha tanti archi quanti ne servono per arrivare a quel vertice più uno. Se la coda si svuota, $v$ non sta su nessun ciclo.',
    })
  },
]

/* ================================================= visite in profondità */
const profondita: ((r: Rng) => Svolgimento)[] = [
  // ciclo in un grafo orientato, oppure disequazioni
  (r) => {
    const dis = r.next() < 0.55
    const ciclo = r.next() < 0.5
    const n = dis ? 5 : 6
    const g = grafo(r, { orientato: true, n, extra: 2 }, (x) => dfsDi(x).indietro.length > 0 === ciclo && x.edges.length >= n)
    const v = dfsDi(g)
    const [a, b] = v.indietro[0] ?? [0, 0]
    const anello = ciclo ? cammino(v.padre, a).slice(cammino(v.padre, a).indexOf(b)) : []
    const testoDis = g.edges.map((e) => `$x_${e.u} < x_${e.v}$`).join(', ')
    return progetto(r, {
      titolo: dis ? 'Disequazioni che si mordono la coda' : 'C’è un ciclo?',
      testo: dis ? 'Ci sono $n$ variabili $x_1, \\dots, x_n$ e $m$ disequazioni del tipo $x_i < x_j$. L’input è $n$ più due array $I[1..m]$ e $J[1..m]$, in cui la disequazione numero $k$ è $x_{I[k]} < x_{J[k]}$. Progetta un algoritmo che dice se si possono dare alle variabili dei valori che le soddisfano tutte.\n\nPer esempio $x_1 < x_2$ e $x_2 < x_3$ si possono soddisfare, mentre $x_1 < x_2$ e $x_2 < x_1$ no.' : 'Dato un grafo **orientato** $G = (V, E)$, progetta un algoritmo che restituisce `true` se contiene almeno un ciclo e `false` altrimenti.',
      figura: disegno(g),
      idea: { t: dis ? 'Quando le disequazioni sono impossibili?' : 'Come si riconosce un ciclo durante una DFS?', opz: dis ? ['Quando formano un ciclo nel grafo con un vertice per variabile e un arco per ogni $<$', 'Quando sono più di $n$', 'Quando una variabile compare due volte', 'Quando il grafo non è connesso'] : ['Si trova un arco verso un vertice **grigio**, scoperto ma non ancora chiuso', 'Si trova un arco verso un vertice **nero**, già chiuso', 'Si trova un arco verso un vertice bianco', 'Si visita un vertice senza archi uscenti'], perche: dis ? 'Lungo un ciclo la relazione $<$ si trasmette e porterebbe a $x_i < x_i$, che è impossibile. Senza cicli si può numerare in ordine topologico.' : 'I vertici grigi sono quelli sul cammino dalla radice al vertice corrente. Un arco verso uno di loro chiude il cammino. Verso un vertice nero invece non si crea nessun ciclo.' },
      prove: [{ k: 'scelta', t: dis ? `Il grafo in figura rappresenta ${testoDis}. Si possono soddisfare tutte?` : 'Il grafo in figura contiene un ciclo?', ...mescola(r, dis === ciclo ? ['No', 'Sì'] : ['Sì', 'No']), ...p0, perche: ciclo ? `C’è il ciclo ${[...anello, anello[0]].join(', ')}${dis ? ', quindi no' : ''}.` : `Non ci sono cicli.${dis ? ` Vanno bene per esempio i valori ${N(g).map((x) => `$x_${x} = ${g.n - v.chiusi.indexOf(x)}$`).join(', ')}.` : ''}` }],
      righe: dis ? ['function soddisfacibili(Int n, Int I[1..m], Int J[1..m]) → Bool', '  G = grafo orientato con i vertici 1, …, n', '  for k = 1, …, m do [[0]]', '  for each v ∈ V do v.mark = white', '  for each v ∈ V do', '    if v.mark == white and haCiclo(v) then return [[1]]', '  return true', '', 'function haCiclo(Vertex u) → Bool', '  u.mark = [[2]]', '  for each w ∈ u.adjacents() do', '    if [[3]] then return true', '    if w.mark == white and haCiclo(w) then return true', '  u.mark = black', '  return false'] : ['function ciclo(Graph G = (V, E)) → Bool', '  for each v ∈ V do v.mark = white', '  for each v ∈ V do', '    if [[0]] and haCiclo(v) then return true', '  return false', '', 'function haCiclo(Vertex u) → Bool', '  u.mark = [[1]]', '  for each w ∈ u.adjacents() do', '    if [[2]] then return true', '    if w.mark == white and haCiclo(w) then return true', '  u.mark = [[3]]', '  return false'],
      buchi: dis ? [['G.addEdge(I[k], J[k])', 'G.addEdge(J[k], J[k])', 'G.addEdge(k, J[k])'], ['false', 'true'], ['grey', 'black', 'white'], ['w.mark == grey', 'w.mark == black', 'w.mark ≠ white']] : [['v.mark == white', 'v.mark ≠ white', 'v.mark == black'], ['grey', 'black', 'white'], ['w.mark == grey', 'w.mark == black', 'w.mark ≠ white'], ['black', 'white', 'grey']],
      spiega: 'Un vertice è grigio dall’inizio alla fine della sua chiamata. La visita va fatta partire da ogni vertice ancora bianco, perché dal primo potrebbero non raggiungersi tutti.',
      costi: [{ ...COSTO_DFS, ...(dis ? { t: 'Quanto costa, con $n$ variabili e $m$ disequazioni?', perche: 'Costruire il grafo costa $\\Theta(n + m)$ e la visita $O(n + m)$, quindi in tutto $\\Theta(n + m)$.', opz: ['$\\Theta(n + m)$', '$\\Theta(n \\cdot m)$', '$\\Theta(m \\log n)$', '$\\Theta(n^3)$'] } : {}) }],
      racconto: dis ? 'Si costruisce un grafo orientato con un vertice per ogni variabile e un arco da $x_i$ a $x_j$ per ogni disequazione $x_i < x_j$. Le disequazioni sono impossibili se e solo se il grafo ha un ciclo, perché per transitività una variabile dovrebbe essere minore di sé stessa. Il ciclo si cerca con una DFS a tre colori, che si ferma appena trova un arco all’indietro.' : 'Un grafo orientato ha un ciclo se e solo se una DFS incontra un arco all’indietro, cioè un arco verso un vertice già scoperto e non ancora chiuso. Si usano tre colori, bianco per i vertici da scoprire, grigio per quelli aperti e nero per quelli chiusi. Appena si trova un arco verso un vertice grigio ci si ferma e si restituisce `true`.',
    })
  },
  // ordinamento topologico
  (r) => {
    const inv = r.next() < 0.35
    const g = grafo(r, { orientato: true, n: 6, extra: 3 }, (x) => !dfsDi(x).indietro.length && x.edges.length >= 7)
    const v = dfsDi(g)
    const topo = [...v.chiusi].reverse()
    return progetto(r, {
      titolo: inv ? 'Prima le destinazioni' : 'Mettere in fila i vertici',
      testo: inv ? 'Dato un grafo orientato **aciclico** $G = (V, E)$, progetta un algoritmo che stampa tutti i vertici in modo che, per ogni arco $(v_i, v_j)$, quando si stampa $v_i$ il vertice $v_j$ sia già stato stampato.' : 'Dato un grafo orientato **aciclico** $G = (V, E)$, progetta un algoritmo che stampa tutti i vertici secondo un **ordinamento topologico**, cioè in modo che per ogni arco $(v_i, v_j)$ il vertice $v_i$ venga prima di $v_j$.',
      figura: disegno(g),
      idea: { t: 'In una DFS su un grafo aciclico, quando si chiude un vertice?', opz: ['Dopo tutti quelli che si possono raggiungere da lui', 'Prima di tutti i suoi vicini', 'Nell’ordine in cui è stato scoperto', 'In un ordine che dipende dai pesi'], perche: `Quando si chiude $u$ tutti i vertici raggiungibili da $u$ sono già chiusi. ${inv ? 'L’ordine di chiusura è già quello richiesto.' : 'Letto al contrario, l’ordine di chiusura mette ogni vertice prima di quelli che raggiunge.'}` },
      prove: [{ k: 'fila', t: 'Fai la DFS sul grafo in figura, con vertici e vicini in ordine crescente. In che ordine si **chiudono** i vertici?', ok: v.chiusi, ...p0, aiuto: 'Un vertice si chiude quando tutti i suoi vicini sono già stati visitati.', perche: `Si chiudono nell’ordine ${elenco(v.chiusi)}.` }, { k: 'fila', t: 'Quindi che cosa stampa l’algoritmo?', ok: inv ? v.chiusi : topo, ...p0, perche: `Stampa ${elenco(inv ? v.chiusi : topo)}.` }],
      righe: inv ? ['function stampaInversa(Graph G = (V, E))', '  for each v ∈ V do v.mark = false', '  for each v ∈ V do', '    if [[0]] then DFS(v)', '', 'function DFS(Vertex u)', '  [[1]]', '  for each w ∈ u.adjacents() do', '    if not w.mark then [[2]]', '  [[3]]'] : ['function stampaTopologica(Graph G = (V, E))', '  List l = lista vuota', '  for each v ∈ V do v.mark = false', '  for each v ∈ V do', '    if [[0]] then DFS(v)', '  stampa l dalla testa alla coda', '', 'function DFS(Vertex u)', '  [[1]]', '  for each w ∈ u.adjacents() do', '    if not w.mark then [[2]]', '  [[3]]'],
      buchi: [['not v.mark', 'v.mark', 'v.adjacents() == ∅'], ['u.mark = true', 'u.mark = false', 'print(u)'], ['DFS(w)', 'DFS(u)', 'print(w)'], inv ? ['print(u)', 'print(w)', 'u.mark = false'] : ['inserisci u in testa a l', 'inserisci u in coda a l', 'u.mark = false']],
      spiega: inv ? 'La stampa va fatta alla fine, quando tutto quello che si raggiunge da $u$ è già stato stampato. All’inizio sarebbe un pre-ordine.' : 'Il vertice si inserisce in testa quando si chiude. Così chi si chiude dopo finisce davanti. Inserendo in coda si avrebbe l’ordine inverso.',
      costi: [COSTO_DFS],
      racconto: inv ? 'È l’inverso di un ordinamento topologico. Si fa una visita in profondità e si stampa ogni vertice nel momento in cui viene chiuso. A quel punto tutti i vertici raggiungibili da lui sono già stati visitati e stampati.' : 'Si fa una visita in profondità e si considerano i vertici in ordine inverso di chiusura. Quando si chiude $u$, tutti i vertici raggiungibili da $u$ sono già chiusi, quindi inserendo $u$ in testa a una lista lo si mette prima di loro. Alla fine si stampa la lista.',
    })
  },
  // la componente più grande
  (r) => {
    const g = grafo(r, { n: 8, connesso: false, extra: r.int(5, 6) }, (x) => { const k = dfsDi(x).radici.length; return k === 2 || k === 3 })
    const v = dfsDi(g)
    const gruppi = v.radici.map((x) => bfsDa(g, x).ordine.length)
    return progetto(r, {
      titolo: 'Il gruppo più numeroso',
      testo: 'In un social network i vertici di un grafo **non orientato** $G = (V, E)$ sono le persone e gli archi le amicizie. Progetta un algoritmo che restituisce il numero di vertici della **componente connessa** più grande.',
      figura: disegno(g),
      idea: { t: 'Come si contano i vertici di una sola componente?', opz: ['Una visita che parte da un vertice della componente li raggiunge tutti, e si contano', 'Contando i vicini di un vertice', 'Contando gli archi della componente', 'Dividendo $n$ per il numero di componenti'], perche: 'In un grafo non orientato una visita raggiunge tutta la componente e niente altro. Ogni volta che si riparte da un vertice non visitato comincia una componente nuova.' },
      prove: [{ k: 'numero', t: 'Quante componenti connesse ha il grafo in figura?', ok: v.radici.length, ...p0, perche: `Sono ${v.radici.length}.` }, { k: 'numero', t: 'Che cosa restituisce l’algoritmo?', ok: Math.max(...gruppi), ...p0, perche: `Le componenti hanno ${elenco(gruppi)} vertici.` }],
      righe: ['function componenteMassima(Graph G = (V, E)) → Int', '  max = 0', '  for each v ∈ V do v.mark = false', '  for each v ∈ V do', '    if not v.mark then', '      conta = [[0]]', '      DFS(v)', '      if [[1]] then max = conta', '  return max', '', 'function DFS(Vertex u)', '  u.mark = true', '  conta = [[2]]          ▷ conta è una variabile globale', '  for each w ∈ u.adjacents() do', '    if [[3]] then DFS(w)'],
      buchi: [['0', '1', 'max'], ['conta > max', 'conta < max', 'conta == max'], ['conta + 1', '1', 'max + 1'], ['not w.mark', 'w.mark', 'w ≠ u']],
      spiega: 'Il contatore riparte da 0 a ogni componente nuova, e ogni vertice aggiunge 1 quando viene visitato.',
      costi: [COSTO_DFS],
      racconto: 'Si percorrono tutti i vertici. Ogni volta che se ne trova uno non ancora visitato si azzera un contatore e si lancia una visita in profondità, che marca e conta tutti i vertici della sua componente. Alla fine di ogni visita si aggiorna il massimo.',
    })
  },
  // ciclo semplice di lunghezza K
  (r) => {
    const g = grafo(r, { orientato: true, n: 6, extra: 5 }, (x) => cicliDa(x, 1).size >= 2)
    const L = [...cicliDa(g, 1)].sort()
    const si = r.next() < 0.6
    const K = si ? r.pick(L) : r.pick([2, 3, 4, 5, 6].filter((k) => !L.includes(k)))
    return progetto(r, {
      titolo: 'Un ciclo di lunghezza precisa',
      testo: 'Dato un grafo **orientato** $G = (V, E)$, un vertice $v \\in V$ e un intero $K \\ge 1$, progetta un algoritmo che dice se esiste un ciclo **semplice** di lunghezza esattamente $K$ che contiene $v$. In un ciclo semplice nessun vertice si ripete.',
      figura: disegno(g, false, { 1: 'active' }),
      idea: { t: 'Perché non basta una DFS normale?', opz: ['Perché un vertice già visitato potrebbe servire in un altro cammino, quindi il segno va tolto quando si torna indietro', 'Perché la DFS non trova i cicli', 'Perché la DFS costa troppo', 'Perché serve una coda di priorità'], perche: 'Una DFS visita ogni vertice una volta sola, lungo un solo cammino. Qui bisogna provare tutti i cammini semplici di $K - 1$ archi che partono da $v$.' },
      prove: [{ k: 'scelta', t: `Nel grafo in figura esiste un ciclo semplice di lunghezza ${K} che passa per 1?`, ...mescola(r, si ? ['Sì', 'No'] : ['No', 'Sì']), ...p0, perche: `I cicli semplici che passano per 1 sono lunghi ${elenco(L)}.` }],
      righe: ['function cicloK(Graph G = (V, E), Vertex v, Int K) → Bool', '  for each x ∈ V do x.mark = false', '  return cerca(v, [[0]])', '', 'function cerca(Vertex u, Int l) → Bool      ▷ l archi ancora da percorrere prima di tornare', '  if l == 0 then', '    return [[1]]', '  u.mark = true', '  for each w ∈ u.adjacents() do', '    if not w.mark and cerca(w, [[2]]) then', '      return true', '  u.mark = [[3]]', '  return false'],
      buchi: [['K − 1', 'K', 'K + 1'], ['v ∈ u.adjacents()', 'u == v', 'u.mark'], ['l − 1', 'l', 'l + 1'], ['false', 'true']],
      spiega: 'Un ciclo di $K$ archi è un cammino semplice di $K - 1$ archi più quello che torna a $v$. Togliendo il segno prima di uscire, il vertice torna disponibile per gli altri cammini.',
      costi: [{ t: 'Quanto costa nel caso pessimo, con $n$ vertici?', opz: ['$O(n^K)$', '$O(n + m)$', '$O(K \\cdot (n + m))$', '$O(n \\log K)$'], perche: 'Nel caso pessimo si provano tutti i cammini semplici di $K - 1$ archi, al più $(n-1)(n-2)\\cdots(n-K+1)$. Con il controllo finale sui vicini si resta in $O(n^K)$.' }],
      racconto: 'Un ciclo semplice di lunghezza $K$ che contiene $v$ è un cammino semplice di $K - 1$ archi che parte da $v$ e arriva a un vertice con un arco verso $v$. Si cercano questi cammini con una DFS modificata, che scende al più di $K - 1$ archi e toglie il segno a un vertice quando torna indietro, così può essere usato in altri cammini.',
    })
  },
]
function cicliDa(g: G, v: number): Set<number> {
  const A = adj(g)
  const out = new Set<number>()
  const giro = (u: number, visti: number[]) => {
    for (const { v: w } of A[u]) {
      if (w === v) out.add(visti.length)
      else if (!visti.includes(w)) giro(w, [...visti, w])
    }
  }
  giro(v, [v])
  return out
}

/* ================================================= cammini minimi con i pesi */
const pesati: ((r: Rng) => Svolgimento)[] = [
  // pedaggi sui vertici
  (r) => {
    const g = grafo(r, { pesato: true, n: 6, max: 9, extra: 3 }, (x) => bfsDa(x, 1).d[6] >= 2 && bfsDa(x, 1).d[6] < INF)
    const t = Array.from({ length: 7 }, (_, i) => (i ? r.int(1, 6) : 0))
    const e = dijkstraDa(g, 1, (v) => t[v], t[1])
    const gv = disegno(g, true, { 1: 'active', 6: 'path' })
    gv.nodes.forEach((x, i) => (x.badge = `p${t[i + 1]}`))
    return progetto(r, {
      titolo: 'Benzina e pedaggi',
      testo: 'Una mappa stradale è un grafo **non orientato pesato** $G = (V, E, w)$. I vertici sono città, e $w(u, v) \\ge 0$ è il costo della benzina fra due città collegate. Per attraversare una città $v$, anche quelle di partenza e di arrivo, si paga anche un pedaggio $p(v) \\ge 0$. Progetta un algoritmo che calcola la spesa minima per andare da $a$ a $b$.',
      figura: gv,
      idea: { t: 'Come si tiene conto dei pedaggi?', opz: ['Si usa Dijkstra sommando a ogni arco il pedaggio della città in cui si entra', 'Si sommano tutti i pedaggi alla fine', 'Si usa Dijkstra ignorando i pedaggi, poi si aggiunge quello di $b$', 'Si toglie dal grafo chi ha un pedaggio troppo alto'], perche: 'Entrare in $v$ da $u$ costa $w(u, v) + p(v)$. I costi restano non negativi, quindi Dijkstra è ancora corretto. Il pedaggio di $a$ si paga subito, quindi la sorgente parte da $p(a)$ e non da 0.' },
      prove: [{ k: 'celle', t: 'Nel grafo in figura l’etichetta p su ogni vertice è il suo pedaggio. Con $a = 1$, scrivi la spesa minima per arrivare in ogni città.', angolo: 'città', colonne: vertici(g), righe: [rigaDist('spesa', e.D)], ...p0, aiuto: `Si parte da $D[1] = ${t[1]}$. Le città si estraggono nell’ordine ${elenco(e.ordine)}.`, perche: `Per arrivare a 6 si spendono ${e.D[6]}, lungo ${cammino(e.pred, 6).join(', ')}.` }],
      righe: ['function spesaMinima(Graph G = (V, E, w), Real p[ ], Vertex a, Vertex b) → Real', '  for each v ∈ V do D[v] = ∞', '  D[a] = [[0]]', '  MinPriorityQueue Q; Q.insert(a, D[a])', '  while not Q.isEmpty() do', '    u = Q.findMin(); Q.deleteMin()', '    if u == b then return [[1]]', '    for each v ∈ u.adjacents() do', '      nuovo = [[2]]', '      if D[v] == ∞ then', '        D[v] = nuovo; Q.insert(v, D[v])', '      else if [[3]] then', '        D[v] = nuovo; Q.decreaseKey(v, D[v])', '  return ∞'],
      buchi: [['p[a]', '0', '∞'], ['D[b]', 'D[a]', 'D[u] + p[b]'], ['D[u] + w(u, v) + p[v]', 'D[u] + w(u, v)', 'D[u] + w(u, v) + p[u]'], ['nuovo < D[v]', 'nuovo > D[v]', 'D[v] < ∞']],
      spiega: 'Quando $b$ esce dalla coda la sua spesa è definitiva, e ci si può fermare. Il pedaggio di $u$ è già dentro $D[u]$.',
      costi: [COSTO_DIJKSTRA],
      racconto: 'I costi sono tutti non negativi, quindi si può usare una versione modificata di Dijkstra. Al costo di ogni arco $(u, v)$ si aggiunge il pedaggio $p(v)$ della città in cui si entra. La sorgente $a$ parte da $p(a)$ invece che da 0. Ci si ferma quando $b$ viene estratto dalla coda di priorità.',
    })
  },
  // quanti entro D
  (r) => {
    const g = grafo(r, { pesato: true, orientato: true, n: 7, max: 9, extra: 4 }, (x) => bfsDa(x, 1).ordine.length >= 6)
    const e = dijkstraDa(g, 1)
    const fin = e.D.slice(1).filter((x) => x < INF).sort((a, b) => a - b)
    const D = fin[r.int(2, fin.length - 2)] + r.pick([0, 0, 1])
    const ris = fin.filter((x) => x <= D).length
    return progetto(r, {
      titolo: 'Chi sta entro una certa distanza',
      testo: 'Dato un grafo **orientato pesato** $G = (V, E, w)$ con pesi non negativi, un vertice $v$ e un numero $D \\ge 0$, progetta un algoritmo che restituisce il numero di vertici raggiungibili da $v$ con un cammino di costo totale al più $D$. Il vertice $v$ si conta sempre.',
      figura: disegno(g, true, { 1: 'active' }),
      idea: { t: 'Come si evita di visitare tutto il grafo?', opz: ['Dijkstra estrae i vertici in ordine di distanza, quindi ci si ferma al primo oltre $D$', 'Si usa una BFS che si ferma dopo $D$ archi', 'Si tolgono gli archi più pesanti di $D$', 'Si calcolano tutte le coppie con Floyd-Warshall'], perche: 'I vertici escono dalla coda di priorità dal più vicino al più lontano. Dopo il primo troppo lontano sono tutti troppo lontani. Una BFS conta gli archi e non i pesi.' },
      prove: [{ k: 'celle', t: 'Scrivi le distanze dal vertice 1 nel grafo in figura, con ∞ per chi non si raggiunge.', angolo: 'vertice', colonne: vertici(g), righe: [rigaDist('distanza', e.D)], tasti: ['∞'], ...p0, aiuto: `I vertici si estraggono nell’ordine ${elenco(e.ordine)}.`, perche: `In ordine di distanza sono ${elenco(e.ordine)}.` }, { k: 'numero', t: `Con $D = ${D}$ che cosa restituisce?`, ok: ris, ...p0, perche: `Entro ${D} ci sono ${ris} vertici.` }],
      righe: ['function contaVicini(Graph G = (V, E, w), Vertex v, Real D) → Int', '  quanti = 0', '  for each x ∈ V do K[x] = ∞', '  K[v] = 0; MinPriorityQueue Q; Q.insert(v, 0)', '  while not Q.isEmpty() do', '    u = Q.findMin(); Q.deleteMin()', '    if [[0]] then return quanti', '    quanti = [[1]]', '    for each x ∈ u.adjacents() do', '      if K[x] == ∞ then', '        K[x] = [[2]]; Q.insert(x, K[x])', '      else if [[3]] then', '        K[x] = K[u] + w(u, x); Q.decreaseKey(x, K[x])', '  return quanti'],
      buchi: [['K[u] > D', 'K[u] ≥ D', 'K[u] < D'], ['quanti + 1', '1', 'quanti + K[u]'], ['K[u] + w(u, x)', 'w(u, x)', 'K[u] + 1'], ['K[u] + w(u, x) < K[x]', 'K[u] + w(u, x) > K[x]', 'K[x] ≤ D']],
      spiega: 'I vertici a distanza esattamente $D$ vanno contati, quindi ci si ferma solo quando si supera $D$.',
      costi: [COSTO_DIJKSTRA],
      racconto: 'Si usa Dijkstra a partire da $v$. I vertici vengono estratti in ordine di distanza, quindi si contano finché la distanza non supera $D$ e a quel punto ci si ferma. Il caso pessimo si ha quando tutti i vertici sono entro $D$, e allora si esegue Dijkstra per intero.',
    })
  },
  // tappe obbligate
  (r) => {
    const g = grafo(r, { pesato: true, orientato: true, n: 7, max: 9, extra: 6 }, (x) => [1, 2, 3].every((v) => dijkstraDa(x, v).D[v + 1] < INF))
    const d = [1, 2, 3].map((v) => dijkstraDa(g, v).D[v + 1])
    return progetto(r, {
      titolo: 'Un viaggio con due tappe',
      testo: 'Una mappa stradale è un grafo **orientato pesato** $G = (V, E, w)$ con pesi non negativi. Si vuole andare da $v_1$ a $v_4$ passando prima per $v_2$ e poi per $v_3$. Progetta un algoritmo che restituisce il costo minimo del viaggio, oppure $\\infty$ se è impossibile.',
      figura: disegno(g, true, { 1: 'active', 2: 'swap', 3: 'swap', 4: 'path' }),
      idea: { t: 'Come si spezza il problema?', opz: ['In tre cammini minimi, da $v_1$ a $v_2$, da $v_2$ a $v_3$ e da $v_3$ a $v_4$', 'Si calcola il cammino minimo da $v_1$ a $v_4$ e si controlla se passa dalle tappe', 'Si uniscono $v_2$ e $v_3$ in un vertice solo', 'Si prova ogni ordine possibile delle quattro città'], perche: 'Fra una tappa e la successiva conviene sempre la strada più corta, e i tre pezzi non si influenzano. Il cammino minimo da $v_1$ a $v_4$ potrebbe non passare affatto dalle tappe.' },
      prove: [{ k: 'celle', t: 'Nel grafo in figura $v_1, \\dots, v_4$ sono i vertici da 1 a 4. Quanto costano i tre pezzi?', angolo: 'pezzo', colonne: ['da 1 a 2', 'da 2 a 3', 'da 3 a 4'], righe: [{ nome: 'costo', ok: d.map(s) }], ...p0, perche: `In tutto $${d.join(' + ')} = ${d.reduce((a, b) => a + b)}$.` }],
      righe: ['function viaggio(Graph G = (V, E, w), Vertex v1, v2, v3, v4) → Real', '  return dijkstra(G, v1, v2) + dijkstra(G, [[0]]) + dijkstra(G, v3, v4)', '', 'function dijkstra(Graph G = (V, E, w), Vertex s, Vertex d) → Real', '  for each x ∈ V do D[x] = ∞', '  D[s] = 0; MinPriorityQueue Q; Q.insert(s, 0)', '  while not Q.isEmpty() do', '    u = Q.findMin(); Q.deleteMin()', '    if [[1]] then return D[d]', '    for each v ∈ u.adjacents() do', '      if D[v] == ∞ then', '        D[v] = D[u] + w(u, v); [[2]]', '      else if D[u] + w(u, v) < D[v] then', '        D[v] = D[u] + w(u, v); [[3]]', '  return ∞'],
      buchi: [['v2, v3', 'v1, v3', 'v2, v4'], ['u == d', 'D[d] < ∞', 'u == s'], ['Q.insert(v, D[v])', 'Q.decreaseKey(v, D[v])', 'Q.deleteMin()'], ['Q.decreaseKey(v, D[v])', 'Q.insert(v, D[v])', 'Q.deleteMin()']],
      spiega: 'Ci si può fermare quando $d$ esce dalla coda. Farlo quando riceve la prima stima è troppo presto, perché potrebbe ancora migliorare. Un vertice già in coda va aggiornato, non inserito di nuovo.',
      costi: [{ ...COSTO_DIJKSTRA, perche: 'Dijkstra si chiama tre volte, un numero costante, quindi il costo è lo stesso di una sola esecuzione, $O(m \\log n)$.' }],
      racconto: 'Il cammino richiesto è la concatenazione di tre cammini, da $v_1$ a $v_2$, da $v_2$ a $v_3$ e da $v_3$ a $v_4$. Ognuno deve essere di costo minimo. I pesi non sono negativi, quindi si calcolano con Dijkstra, fermandolo quando la destinazione viene estratta. Se un pezzo non esiste il suo costo è $\\infty$, e lo è anche la somma.',
    })
  },
  // la sorgente più vicina
  (r) => {
    const g = grafo(r, { pesato: true, n: 7, max: 9, extra: 3 }, (x) => bfsDa(x, 1).ordine.length === 7)
    const R = r.sample([2, 3, 4, 5, 6, 7], 3).sort((a, b) => a - b)
    const e = dijkstraDa(g, 1)
    const primo = e.ordine.find((v) => R.includes(v))!
    return progetto(r, {
      titolo: 'Quale rubinetto aprire',
      testo: 'Un impianto di irrigazione è un grafo **non orientato pesato** $G = (V, E, w)$. I vertici sono rubinetti o piante, gli archi tubi, e $w(u, v)$ è il tempo che l’acqua impiega a percorrere il tubo, uguale nei due versi. Dati l’insieme $R \\subseteq V$ dei rubinetti e una pianta $p$, progetta un algoritmo che dice quale rubinetto aprire per far arrivare l’acqua a $p$ il prima possibile.',
      figura: disegno(g, true, { 1: 'done', ...Object.fromEntries(R.map((v) => [v, 'compare' as Tone])) }),
      idea: { t: 'Da dove conviene far partire Dijkstra?', opz: ['Da $p$, fermandosi al primo rubinetto estratto', 'Da ogni rubinetto, poi si confrontano i risultati', 'Da un rubinetto qualsiasi', 'Dal vertice con più tubi'], perche: 'Il grafo non è orientato, quindi la distanza da un rubinetto a $p$ è uguale a quella da $p$ al rubinetto. Partendo da $p$ basta una sola esecuzione, e il primo rubinetto che esce dalla coda è il più vicino.' },
      prove: [{ k: 'fila', t: `Nel grafo in figura la pianta è $p = 1$ e i rubinetti sono $R = \\{${elenco(R)}\\}$. In che ordine Dijkstra estrae i vertici, fino al primo rubinetto compreso?`, ok: e.ordine.slice(0, e.ordine.indexOf(primo) + 1), ...p0, aiuto: 'A parità di distanza si estrae il vertice con il numero più piccolo.', perche: `L’ordine è ${elenco(e.ordine.slice(0, e.ordine.indexOf(primo) + 1))}. Si apre il rubinetto ${primo}, a distanza ${e.D[primo]}.` }],
      righe: ['function rubinetto(Graph G = (V, E, w), Set R, Vertex p) → Vertex', '  for each x ∈ V do D[x] = ∞', '  D[p] = 0; MinPriorityQueue Q; Q.insert([[0]], 0)', '  while not Q.isEmpty() do', '    u = Q.findMin(); Q.deleteMin()', '    if [[1]] then return u', '    for each v ∈ u.adjacents() do', '      if D[v] == ∞ then', '        D[v] = [[2]]; Q.insert(v, D[v])', '      else if D[u] + w(u, v) < D[v] then', '        D[v] = D[u] + w(u, v); Q.decreaseKey(v, D[v])', '  return [[3]]'],
      buchi: [['p', 'R', 'un vertice di R'], ['u ∈ R', 'u == p', 'D[u] == 0'], ['D[u] + w(u, v)', 'w(u, v)', 'D[u] + 1'], ['errore, p non è raggiungibile', 'p', '0']],
      spiega: 'Il controllo va fatto quando il vertice esce dalla coda. Un rubinetto appena scoperto potrebbe non essere il più vicino.',
      costi: [COSTO_DIJKSTRA],
      racconto: 'Bisogna trovare il rubinetto a distanza minima da $p$. Il grafo non è orientato e i tempi non sono negativi, quindi si esegue Dijkstra a partire da $p$. I vertici escono dalla coda in ordine di distanza, e il primo che appartiene a $R$ è la risposta. Se la coda si svuota prima, nessun rubinetto raggiunge la pianta.',
    })
  },
  // pesi negativi: Bellman-Ford
  (r) => {
    const g = grafo(r, { pesato: true, orientato: true, n: 5, min: -3, max: 8, extra: 4 }, (x) => { const b = bellmanDa(x, 1); return !b.negativo && x.edges.some((e) => e.w < 0) && b.D.slice(1).filter((d) => d < INF).length >= 4 && b.giri.length >= 2 })
    g.edges.forEach((e) => e.w === 0 && (e.w = 1))
    const b = bellmanDa(g, 1)
    const fin = b.D.slice(1).filter((d) => d < INF).sort((x, y) => x - y)
    const K = fin[r.int(1, fin.length - 1)]
    return progetto(r, {
      titolo: 'Distanze con pesi negativi',
      testo: 'Dato un grafo **orientato pesato** $G = (V, E, w)$, con pesi che possono essere **negativi**, un vertice $v$ e un numero $K$, progetta un algoritmo che restituisce il numero di vertici a distanza minore di $K$ da $v$. Se da $v$ si raggiunge un ciclo di costo negativo le distanze non sono definite, e l’algoritmo deve segnalarlo.',
      figura: disegno(g, true, { 1: 'active' }),
      idea: { t: 'Quale algoritmo si può usare?', opz: ['Bellman-Ford', 'Dijkstra', 'Una visita in ampiezza', 'Prim'], perche: 'Con pesi negativi Dijkstra può sbagliare, perché considera definitiva una distanza che dopo può ancora calare. Bellman-Ford funziona, e sa anche riconoscere i cicli negativi.' },
      prove: [{ k: 'celle', t: 'Quali sono le distanze dal vertice 1 nel grafo in figura? Usa ∞ per chi non si raggiunge.', angolo: 'vertice', colonne: vertici(g), righe: [rigaDist('distanza', b.D)], tasti: ['∞', '−'], ...p0, aiuto: 'Rilassa tutti gli archi più volte, finché non cambia più niente. Un cammino con più archi può costare meno.', perche: `Le distanze sono ${N(g).map((v) => `${s(b.D[v])} per ${v}`).join(', ')}.` }, { k: 'numero', t: `Con $K = ${s(K)}$ che cosa restituisce?`, ok: fin.filter((x) => x < K).length, ...p0, perche: `${fin[1] < K ? 'Sono i vertici' : 'C’è solo il vertice'} ${N(g).filter((v) => b.D[v] < K).join(', ')}.` }],
      righe: ['function vicini(Graph G = (V, E, w), Vertex v, Real K) → Int', '  for each u ∈ V do D[u] = ∞', '  D[v] = 0', '  for i = 1, …, [[0]] do', '    for each (u, z) ∈ E do', '      if [[1]] then', '        D[z] = D[u] + w(u, z)', '  for each (u, z) ∈ E do', '    if D[u] + w(u, z) < D[z] then [[2]]', '  quanti = 0', '  for each u ∈ V do', '    if [[3]] then quanti = quanti + 1', '  return quanti'],
      buchi: [['n − 1', 'm', 'n + 1'], ['D[u] + w(u, z) < D[z]', 'D[u] + w(u, z) > D[z]', 'w(u, z) < D[z]'], ['error("ciclo negativo")', 'D[z] = D[u] + w(u, z)', 'return ∞'], ['D[u] < K', 'D[u] ≤ K', 'D[u] < ∞']],
      spiega: 'Un cammino minimo ha al più $n - 1$ archi, quindi $n - 1$ giri bastano. Se dopo un arco si può ancora rilassare, c’è un ciclo negativo.',
      costi: [{ t: 'Quanto costa, con $n = |V|$ e $m = |E|$?', opz: ['$\\Theta(n \\cdot m)$', '$O(m \\log n)$', '$O(n + m)$', '$\\Theta(n^3)$'], perche: 'Il ciclo doppio costa $\\Theta(n \\cdot m)$. Il controllo dei cicli negativi costa $\\Theta(m)$ e il conteggio $\\Theta(n)$, che non cambiano l’ordine.' }],
      racconto: 'Ci possono essere archi di peso negativo, quindi si usa Bellman-Ford per calcolare le distanze da $v$. Dopo $n - 1$ giri si controlla se un arco si può ancora rilassare, segno di un ciclo negativo. Se non ce ne sono si contano i vertici con distanza minore di $K$.',
    })
  },
  // tutte le coppie: fra due insiemi, o ciclo negativo ovunque
  (r) => {
    const neg = r.next() < 0.4
    if (neg)
      return progetto(r, {
        titolo: 'Un ciclo negativo, ovunque sia',
        testo: 'Progetta un algoritmo che, dato un grafo **orientato pesato** $G = (V, E, w)$, dice se contiene un ciclo di costo totale negativo.',
        idea: { t: 'Perché eseguire Bellman-Ford da un vertice $v$ qualsiasi non basta?', opz: ['Perché trova solo i cicli negativi raggiungibili da $v$', 'Perché non funziona con pesi negativi', 'Perché costa troppo', 'Perché trova solo i cicli che contengono $v$'], perche: 'Un ciclo negativo che non si raggiunge da $v$ passerebbe inosservato. Floyd-Warshall invece considera tutte le coppie di vertici.' },
        prove: [{ k: 'scelta', t: 'Dopo Floyd-Warshall, che cosa indica un ciclo negativo?', ...mescola(r, ['Un valore negativo sulla diagonale, $D[v, v] < 0$', 'Un valore negativo in una cella qualsiasi', 'Una riga tutta a $\\infty$', 'Una matrice non simmetrica']), ...p0, perche: 'La distanza di un vertice da sé stesso parte da 0. Può scendere solo se esiste un giro di costo negativo che lo contiene.' }],
        righe: ['function cicloNegativo(Graph G = (V, E, w)) → Bool', '  for x = 1, …, n do', '    for y = 1, …, n do', '      if x == y then D[x, y] = [[0]]', '      else if (x, y) ∈ E then D[x, y] = w(x, y)', '      else D[x, y] = [[1]]', '  for k = 1, …, n do', '    for x = 1, …, n do', '      for y = 1, …, n do', '        if [[2]] then', '          D[x, y] = D[x, k] + D[k, y]', '  for v = 1, …, n do', '    if [[3]] then return true', '  return false'],
        buchi: [['0', '∞', 'w(x, y)'], ['∞', '0', '−1'], ['D[x, k] + D[k, y] < D[x, y]', 'D[x, k] < D[k, y]', 'D[x, y] + D[y, k] < D[x, k]'], ['D[v, v] < 0', 'D[v, v] == 0', 'D[1, v] < 0']],
        spiega: 'Il ciclo su $k$ deve stare all’esterno, perché prima di ammettere un nuovo vertice intermedio vanno aggiornate tutte le coppie.',
        costi: [{ t: 'Quanto costa, con $n = |V|$?', opz: ['$\\Theta(n^3)$', '$\\Theta(n^2)$', '$O(m \\log n)$', '$\\Theta(n + m)$'], perche: 'I tre cicli annidati fanno $n^3$ giri, e tutto il resto costa meno, quindi $\\Theta(n^3)$.' }],
        racconto: 'Si esegue Floyd-Warshall, che calcola le distanze fra tutte le coppie di vertici. Alla fine si controlla la diagonale. Se per qualche vertice $D[v, v] < 0$ esiste un cammino da $v$ a $v$ di costo negativo, cioè un ciclo negativo. Bellman-Ford da un solo vertice non basta, perché vede solo i cicli raggiungibili da lì.',
      })
    const g = grafo(r, { pesato: true, orientato: true, n: 5, max: 9, extra: 5 }, (x) => { const D = floydMatrix(x).at(-1)!; return [0, 1].every((a) => [3, 4].every((b) => D[a][b] < INF)) })
    const D = floydMatrix(g).at(-1)!
    const cand = [0, 1].flatMap((a) => [3, 4].map((b) => D[a][b]))
    return progetto(r, {
      titolo: 'Il cammino più economico fra due zone',
      testo: 'Dato un grafo **orientato pesato** $G = (V, E, w)$, anche con pesi negativi ma senza cicli negativi, e due insiemi disgiunti $S, T \\subseteq V$, progetta un algoritmo che restituisce il costo minimo di un cammino che parte da un vertice qualsiasi di $S$ e arriva a un vertice qualsiasi di $T$.',
      figura: disegno(g, true, { 1: 'active', 2: 'active', 4: 'path', 5: 'path' }),
      idea: { t: 'Quale algoritmo dà in una volta tutte le distanze che servono?', opz: ['Floyd-Warshall, che calcola i cammini minimi fra tutte le coppie', 'Una sola visita in ampiezza', 'Prim da un vertice di $S$', 'Un ordinamento topologico'], perche: 'Bisogna confrontare molte coppie di vertici. Floyd-Warshall le calcola tutte insieme e accetta anche pesi negativi.' },
      prove: [{ k: 'celle', t: 'Nel grafo in figura $S = \\{1, 2\\}$ e $T = \\{4, 5\\}$. Quanto costano i cammini minimi fra le quattro coppie?', angolo: 'da / a', colonne: ['4', '5'], righe: [{ nome: '1', ok: [s(D[0][3]), s(D[0][4])] }, { nome: '2', ok: [s(D[1][3]), s(D[1][4])] }], ...p0, perche: `Il minimo è ${Math.min(...cand)}.` }],
      righe: ['function traZone(Graph G = (V, E, w), Set S, Set T) → Real', '  for each (x, y) ∈ V × V do', '    D[x, y] = 0 se x == y, w(x, y) se (x, y) ∈ E, [[0]] altrimenti', '  for [[1]] = 1, …, n do', '    for x = 1, …, n do', '      for y = 1, …, n do', '        if D[x, k] + D[k, y] < D[x, y] then', '          D[x, y] = [[2]]', '  min = ∞', '  for each s ∈ S do', '    for each t ∈ T do', '      if [[3]] then min = D[s, t]', '  return min'],
      buchi: [['∞', '0', '−1'], ['k', 'x', 'z'], ['D[x, k] + D[k, y]', 'D[x, k]', 'D[x, y] + D[k, y]'], ['D[s, t] < min', 'D[t, s] < min', 'D[s, t] > min']],
      spiega: 'Il vertice intermedio $k$ va nel ciclo più esterno. Alla fine si guardano solo le coppie con la partenza in $S$ e l’arrivo in $T$.',
      costi: [{ t: 'Quanto costa, con $n = |V|$?', opz: ['$\\Theta(n^3)$', '$\\Theta(n^2)$', '$O(m \\log n)$', '$O(|S| \\cdot |T|)$'], perche: 'Floyd-Warshall costa $\\Theta(n^3)$, e la ricerca del minimo $O(|S| \\cdot |T|) = O(n^2)$. In tutto $\\Theta(n^3)$.' }],
      racconto: 'Si devono confrontare i cammini minimi fra molte coppie di vertici, quindi conviene calcolarli tutti con Floyd-Warshall. Poi si scorrono le coppie $(s, t)$ con $s \\in S$ e $t \\in T$ e si tiene la distanza più piccola. Per stampare anche il cammino si salva una matrice `next` con il primo passo di ogni cammino minimo.',
    })
  },
]

/* ================================================= alberi di copertura */
const copertura: ((r: Rng) => Svolgimento)[] = [
  (r) => {
    const v = r.pick(['ponti', 'carri', 'formiche', 'caramelle'] as const)
    const g = grafo(r, { pesato: true, n: 6, max: 12, extra: 4 }, (x) => bfsDa(x, 1).ordine.length === 6 && x.edges.length >= 8 && new Set(x.edges.map((e) => e.w)).size === x.edges.length)
    const k = kruskalDi(g)
    const storia = {
      ponti: ['Collegare un arcipelago', 'Si vogliono collegare le isole di un arcipelago con dei ponti, in modo che da ogni isola si possa raggiungere ogni altra, anche passando da isole intermedie. Il grafo **non orientato pesato e connesso** $G = (V, E, w)$ dice quali ponti si possono costruire e quanto costano. Progetta un algoritmo che restituisce il costo minimo.'],
      carri: ['Conquistare tutte le nazioni', 'In un gioco le nazioni sono i vertici di un grafo **non orientato pesato e connesso** $G = (V, E, w)$. Per attaccare da una nazione a una confinante si perdono $w(u, v)$ carri armati, poi se ne possono spostare quanti si vuole nella nazione conquistata. All’inizio un giocatore ha $K$ carri, tutti in una sola nazione. Progetta un algoritmo che dice se può arrivare ad avere **almeno un carro in ogni nazione**.'],
      formiche: ['Il formicaio più veloce da scavare', 'Un formicaio ha $n$ stanze. Scavare la stanza $s$ richiede un tempo $K(s) \\ge 0$, scavare una galleria fra due stanze richiede un tempo $w(s_1, s_2) \\ge 0$. Le gallerie possibili sono gli archi di un grafo **non orientato e connesso** $G = (V, E, w)$. Fra ogni coppia di stanze deve esserci un percorso, anche indiretto. Progetta un algoritmo che calcola il tempo totale minimo, sommando stanze e gallerie.'],
      caramelle: ['Il passaparola con le caramelle', 'In un gioco i bambini stanno nei vertici di un grafo **non orientato pesato e connesso** $G = (V, E, w)$. Un messaggio parte dal punto $s$ e deve arrivare in tutti i punti. Per portarlo da $u$ a $v$ un bambino chiede $w(u, v)$ caramelle. All’inizio in $s$ ci sono $K$ caramelle, che si possono passare lungo la strada. Progetta un algoritmo che dice se bastano.'],
    }[v]
    const K = v === 'carri' ? k.tot + 6 + r.pick([-2, -1, 0, 2]) : k.tot + r.pick([-2, -1, 0, 2])
    const st = Array.from({ length: 6 }, () => r.int(1, 9))
    const ST = st.reduce((a, b) => a + b)
    const fine = { ponti: 'return tot', carri: 'return [[3]]', formiche: 'for each v ∈ V do tot = [[3]]', caramelle: 'return [[3]]' }[v]
    const ris: Passo =
      v === 'ponti'
        ? { k: 'numero', t: 'Quindi quanto costa collegare tutte le isole?', ok: k.tot, ...p0, perche: `La somma è ${k.tot}.` }
        : v === 'formiche'
          ? { k: 'numero', t: `Le stanze richiedono i tempi ${elenco(st)}. Qual è il tempo totale minimo?`, ok: k.tot + ST, ...p0, perche: `Le gallerie richiedono ${k.tot} e le stanze ${ST}, in tutto ${k.tot + ST}.` }
          : { k: 'scelta', t: `Con $K = ${K}$ ${v === 'carri' ? 'il giocatore ce la fa' : 'le caramelle bastano'}?`, ...mescola(r, (v === 'carri' ? K >= k.tot + 6 : K >= k.tot) ? ['Sì', 'No'] : ['No', 'Sì']), ...p0, perche: v === 'carri' ? `Gli attacchi costano almeno ${k.tot} carri, e ne devono restare 6, uno per nazione. Ne servono ${k.tot + 6}.` : `Ne servono almeno ${k.tot}.` }
    return progetto(r, {
      titolo: storia[0],
      testo: storia[1],
      figura: disegno(g, true),
      idea: { t: 'A quale problema noto corrisponde?', opz: ['Al minimo albero di copertura', 'Ai cammini minimi da un vertice', 'Al ciclo più corto', 'Alla ricerca delle componenti connesse'], perche: 'Bisogna scegliere degli archi che colleghino tutti i vertici con peso totale minimo. Se si creasse un ciclo si potrebbe togliere un arco. I cammini minimi da un vertice invece non danno il peso totale minimo.' },
      prove: [{ k: 'fila', t: 'Usa **Kruskal** sul grafo in figura. Scrivi in ordine i pesi degli archi scelti.', ok: k.presi.map((e) => e.w), ...p0, aiuto: 'Dal più leggero al più pesante, saltando quelli che chiudono un ciclo.', perche: `Si scelgono ${elenco(k.presi.map((e) => e.w))}.${k.scartati.length ? ` Prima di finire si scarta chi chiuderebbe un ciclo.` : ''}` }, ris],
      righe: ['function risolvi(Graph G = (V, E, w)XX) → YY'.replace('XX', { ponti: '', carri: ', Int K', formiche: ', Real K[ ]', caramelle: ', Int K' }[v]).replace('YY', { ponti: 'Real', carri: 'Bool', formiche: 'Real', caramelle: 'Bool' }[v]), '  UnionFind UF; tot = 0', '  for each v ∈ V do UF.makeSet(v)', '  [[0]]', '  for each {u, v} ∈ E do', '    Tu = UF.find(u); Tv = UF.find(v)', '    if [[1]] then', '      tot = tot + [[2]]', '      UF.union(Tu, Tv)', `  ${fine}`, ...(v === 'formiche' ? ['  return tot'] : [])],
      buchi: [['ordina E per peso crescente', 'ordina E per peso decrescente', 'heapify(V)'], ['Tu ≠ Tv', 'Tu == Tv', 'u ≠ v'], ['w(u, v)', '1', 'w(Tu, Tv)'], ...(v === 'ponti' ? [] : [v === 'carri' ? ['K ≥ tot + |V|', 'K ≥ tot', 'K > tot + |E|'] : v === 'caramelle' ? ['tot ≤ K', 'tot ≥ K', 'tot + |V| ≤ K'] : ['tot + K[v]', 'K[v]', 'tot − K[v]']])],
      spiega: { ponti: 'Un arco si prende solo se unisce due alberi diversi della foresta. La somma dei pesi scelti è il costo minimo.', carri: 'Oltre ai carri persi negli attacchi ne deve restare almeno uno in ogni nazione, compresa quella di partenza. Per questo si aggiunge $|V|$.', formiche: 'Tutte le stanze vanno scavate in ogni caso, quindi i loro tempi si sommano alla fine senza influire sulla scelta delle gallerie.', caramelle: 'Il messaggio deve attraversare almeno un albero di copertura. Quello minimo dice quante caramelle servono.' }[v],
      costi: [{ t: 'Quanto costa, con $n = |V|$ e $m = |E|$?', opz: ['$O(m \\log n)$', '$O(n + m)$', '$O(n \\cdot m)$', '$O(n^3)$'], perche: 'Domina l’ordinamento degli archi, $O(m \\log m) = O(m \\log n)$. Le operazioni su Union-Find con euristica sul rango costano anche loro $O(m \\log n)$. Se il grafo è completo $m = \\Theta(n^2)$ e si ha $O(n^2 \\log n)$.' }],
      racconto: { ponti: 'Per collegare $n$ isole con costo minimo servono $n - 1$ ponti che formano un albero di copertura, e fra tutti serve quello di peso minimo. Si calcola con Kruskal, sommando i pesi degli archi scelti. Andrebbe bene anche Prim, a partire da un’isola qualsiasi.', carri: 'Per arrivare in tutte le nazioni servono almeno $|V| - 1$ attacchi, che formano un albero di copertura. I carri persi sono la somma dei pesi, quindi il minimo si ha con un minimo albero di copertura. In più deve restare un carro in ognuna delle $|V|$ nazioni. Il giocatore ce la fa se e solo se $K \\ge tot + |V|$, qualunque sia la nazione di partenza.', formiche: 'I tempi delle stanze si pagano tutti comunque. Le gallerie devono collegare tutte le stanze con tempo totale minimo, quindi formano un minimo albero di copertura. Si calcola con Kruskal e alla fine si sommano i tempi delle stanze.', caramelle: 'Perché il messaggio arrivi ovunque i passaggi devono formare almeno un albero di copertura. Il numero di caramelle necessarie è la somma dei pesi degli archi usati, quindi il minimo si ha con un minimo albero di copertura. Basta calcolarne il peso con Kruskal e confrontarlo con $K$. Il punto di partenza non conta.' }[v],
    })
  },
]

/* ================================================= algoritmi eseguiti a mano */
const aMano: ((r: Rng) => Svolgimento)[] = [
  // BFS
  (r) => {
    const or = r.next() < 0.5
    const g = grafo(r, { orientato: or, n: r.int(7, 8), extra: r.int(3, 4) }, (x) => { const b = bfsDa(x, 1); return b.ordine.length >= 7 && Math.max(...b.d.filter((d) => d < INF)) >= 3 })
    const b = bfsDa(g, 1)
    const t = b.ordine.at(-1)!
    return {
      titolo: 'Una visita in ampiezza a mano',
      testo: `Considera il grafo ${or ? 'orientato' : 'non orientato'} in figura. Quale algoritmo calcola il cammino con il minimo numero di archi dal vertice 1 al vertice ${t}? Eseguilo, guardando i vicini in ordine crescente.`,
      figura: disegno(g, false, { 1: 'active', [t]: 'path' }),
      passi: [
        { k: 'scelta', t: 'Quale algoritmo conviene usare?', ...mescola(r, SCELTA_BFS), punti: 1.5, perche: 'La BFS usa una coda e visita i vertici in ordine di distanza, contando gli archi.' },
        { k: 'fila', t: 'In che ordine escono i vertici dalla coda, partendo da 1?', ok: b.ordine, punti: 2, aiuto: `Dopo aver estratto 1, in coda ci sono ${elenco(b.code[0])}.`, perche: `L’ordine è ${elenco(b.ordine)}.` },
        { k: 'celle', t: 'Per ogni vertice scrivi la distanza da 1 e il padre nell’albero di visita. Lascia vuoto dove non c’è.', angolo: 'vertice', colonne: vertici(g), righe: [rigaDist('distanza', b.d), { nome: 'padre', ok: b.padre.slice(1).map((x) => (x ? String(x) : '')) }], tasti: b.d.includes(INF) ? ['∞'] : undefined, punti: 3, perche: 'Il padre è il vertice da cui si è stati scoperti, e la distanza è la sua più 1.' },
        { k: 'fila', t: `Scrivi il cammino trovato da 1 a ${t}.`, ok: cammino(b.padre, t), punti: 1.5, aiuto: 'Risali i padri partendo dal fondo.', perche: `È ${cammino(b.padre, t).join(', ')}, con ${b.d[t]} archi.` },
      ],
      soluzione: `Si fa una visita in ampiezza dal vertice 1. In coda c’è all’inizio solo 1, a distanza 0. A ogni giro si estrae un vertice e si inseriscono i vicini non ancora scoperti, a distanza una in più.\n\n${b.ordine.map((u, i) => `${i + 1}. Si estrae ${u}. In coda resta ${b.code[i].length ? elenco(b.code[i]) : 'niente'}.`).join('\n')}\n\nIl vertice ${t} è a distanza ${b.d[t]}, lungo il cammino ${cammino(b.padre, t).join(', ')}.`,
    }
  },
  // DFS
  (r) => {
    const g = grafo(r, { orientato: true, n: 7, extra: r.int(3, 5) }, (x) => { const v = dfsDi(x, 1); return v.scoperti.length >= 6 && v.padre.filter((p) => p === 1).length >= 2 })
    const v = dfsDi(g, 1)
    const tipo = (a: number, b: number) => (v.padre[b] === a ? 'dell’albero' : v.dt[b] <= v.dt[a] && v.ft[a] <= v.ft[b] ? 'all’indietro' : v.dt[a] < v.dt[b] ? 'in avanti' : 'di attraversamento')
    const fuori = r.shuffle(g.edges.filter((e) => v.dt[e.u] && v.padre[e.v] !== e.u)).slice(0, 3)
    return {
      titolo: 'Una visita in profondità a mano',
      testo: 'Esegui la visita in profondità del grafo orientato in figura a partire dal vertice 1, guardando i vicini in ordine crescente. Disegna l’albero di visita e scrivi accanto a ogni vertice il tempo di scoperta e quello di fine.',
      figura: disegno(g, false, { 1: 'active' }),
      passi: [
        { k: 'fila', t: 'In che ordine vengono scoperti i vertici?', ok: v.scoperti, punti: 2, aiuto: 'Dal vertice corrente vai subito al primo vicino non ancora scoperto. Torni indietro solo quando non ce ne sono più.', perche: `L’ordine è ${elenco(v.scoperti)}.` },
        { k: 'celle', t: `Scrivi il tempo di scoperta \`dt\` e quello di fine \`ft\`. Il primo \`dt\` vale 1.${v.scoperti.length < g.n ? ' Lascia vuoti i vertici che non si raggiungono.' : ''}`, angolo: 'vertice', colonne: vertici(g), righe: [{ nome: 'dt', ok: v.dt.slice(1).map((x) => (x ? String(x) : '')) }, { nome: 'ft', ok: v.ft.slice(1).map((x) => (x ? String(x) : '')) }], punti: 3, aiuto: 'Il contatore è uno solo e cresce di 1 a ogni scoperta e a ogni chiusura.', perche: 'Gli intervalli da `dt` a `ft` sono uno dentro l’altro oppure separati, come le parentesi.' },
        { k: 'celle', t: 'Scrivi il padre di ogni vertice nell’albero di visita. La radice resta vuota.', angolo: 'vertice', colonne: vertici(g), righe: [{ nome: 'padre', ok: v.padre.slice(1).map((x) => (x ? String(x) : '')) }], punti: 1.5, perche: 'Il padre è il vertice da cui è partita la chiamata.' },
        ...(fuori.length ? [{ k: 'celle' as const, t: 'Di che tipo sono questi archi?', angolo: 'arco', righe: fuori.map((e) => ({ nome: `(${e.u}, ${e.v})`, ok: [tipo(e.u, e.v)] })), opz: ['all’indietro', 'in avanti', 'di attraversamento'], punti: 1.5, aiuto: 'All’indietro va verso un antenato ancora aperto. In avanti va verso un discendente già chiuso. Tutti gli altri sono di attraversamento.', perche: `${fuori.map((e) => `(${e.u}, ${e.v}) è ${tipo(e.u, e.v)}`).join(', ')}.` }] : []),
      ],
      soluzione: `La visita scopre i vertici nell’ordine ${elenco(v.scoperti)}. Il contatore del tempo aumenta di 1 a ogni scoperta e a ogni chiusura.\n\n| vertice | ${v.scoperti.join(' | ')} |\n|${'---|'.repeat(v.scoperti.length + 1)}\n| dt | ${v.scoperti.map((x) => v.dt[x]).join(' | ')} |\n| ft | ${v.scoperti.map((x) => v.ft[x]).join(' | ')} |\n| padre | ${v.scoperti.map((x) => v.padre[x] || '/').join(' | ')} |\n\nL’albero di visita ha come archi ${v.scoperti.slice(1).map((x) => `(${v.padre[x]}, ${x})`).join(', ')}.`,
    }
  },
  // Dijkstra
  (r) => {
    const g = grafo(r, { pesato: true, orientato: true, n: 6, max: 9, extra: 4 }, (x) => { const e = dijkstraDa(x, 1); const v = e.D.slice(1); return e.ordine.length === 6 && new Set(v).size === 6 && e.righe.some((a, i) => i && a.some((y, j) => y < e.righe[i - 1][j] && e.righe[i - 1][j] < INF)) })
    const e = dijkstraDa(g, 1)
    return {
      titolo: 'Dijkstra a mano',
      testo: 'Esegui l’algoritmo di Dijkstra sul grafo orientato pesato in figura, a partire dal vertice 1. Mostra in che ordine i vertici entrano nell’albero dei cammini minimi e com’è fatto l’albero.',
      figura: disegno(g, true, { 1: 'active' }),
      passi: [
        { k: 'fila', t: 'In che ordine vengono estratti i vertici dalla coda di priorità?', ok: e.ordine, punti: 2.5, aiuto: 'Si estrae ogni volta il vertice con la stima più bassa, poi si aggiornano i suoi vicini.', perche: `L’ordine è ${elenco(e.ordine)}.` },
        { k: 'celle', t: 'Scrivi le stime $D$ dopo ogni estrazione. Usa ∞ dove non c’è ancora una stima. La prima riga è già scritta.', angolo: 'estratto', colonne: vertici(g), righe: e.righe.slice(0, 5).map((x, i) => ({ nome: String(e.ordine[i]), ok: x.map(s), dati: i ? undefined : x.map(() => true) })), tasti: ['∞'], punti: 3.5, aiuto: 'Dopo aver estratto $u$, per ogni arco $(u, v)$ si controlla se $D[u] + w(u, v)$ è più piccolo di $D[v]$.', perche: `Le distanze finali sono ${N(g).map((v) => `${e.D[v]} per ${v}`).join(', ')}.` },
        { k: 'celle', t: 'Scrivi il padre di ogni vertice nell’albero dei cammini minimi. La sorgente resta vuota.', angolo: 'vertice', colonne: vertici(g), righe: [{ nome: 'padre', ok: e.pred.slice(1).map((x) => (x ? String(x) : '')) }], punti: 2, perche: 'Il padre è il vertice da cui è arrivato l’ultimo miglioramento.' },
      ],
      soluzione: `A ogni passo si estrae il vertice con stima minima, che a quel punto è definitiva, e si rilassano i suoi archi uscenti.\n\n| estratto | ${vertici(g).join(' | ')} |\n|${'---|'.repeat(g.n + 1)}\n${e.righe.map((x, i) => `| ${e.ordine[i]} | ${x.map(s).join(' | ')} |`).join('\n')}\n\nL’albero dei cammini minimi ha gli archi ${e.ordine.slice(1).map((v) => `(${e.pred[v]}, ${v})`).join(', ')}.`,
    }
  },
  // Bellman-Ford
  (r) => {
    const g = grafo(r, { pesato: true, orientato: true, n: 5, min: -3, max: 7, extra: 4 }, (x) => { const b = bellmanDa(x, 1); return !b.negativo && x.edges.some((e) => e.w < 0) && x.edges.every((e) => e.w) && b.giri.length === 2 && b.D.slice(1).every((d) => d < INF) })
    const b = bellmanDa(g, 1)
    return {
      titolo: 'Bellman-Ford a mano',
      testo: `Esegui l’algoritmo di Bellman-Ford sul grafo orientato pesato in figura, a partire dal vertice 1. A ogni giro gli archi si guardano in quest’ordine.\n\n${g.edges.map((e) => `(${e.u}, ${e.v})`).join(', ')}\n\nMostra come cambiano le stime $D$ e il vettore dei padri.`,
      figura: disegno(g, true, { 1: 'active' }),
      passi: [
        { k: 'celle', t: 'Scrivi le stime $D$ alla fine di ogni giro. All’inizio $D[1] = 0$ e le altre sono ∞.', angolo: 'giro', colonne: vertici(g), righe: b.giri.map((x, i) => ({ nome: String(i + 1), ok: x.map(s) })), tasti: ['∞', '−'], punti: 4, aiuto: 'Si usa sempre l’ultimo valore calcolato, anche se è cambiato poco prima nello stesso giro.', perche: 'Un miglioramento può passare per più archi già nello stesso giro, se l’ordine è favorevole.' },
        { k: 'celle', t: 'Scrivi i padri alla fine. La sorgente resta vuota.', angolo: 'vertice', colonne: vertici(g), righe: [{ nome: 'padre', ok: b.pred.slice(1).map((x) => (x ? String(x) : '')) }], punti: 2, perche: 'Il padre cambia ogni volta che un arco migliora la stima.' },
        { k: 'scelta', t: 'Al terzo giro non cambia più niente. Che cosa si può concludere?', ...mescola(r, ['Le distanze sono definitive e non ci sono cicli negativi raggiungibili da 1', 'Bisogna comunque arrivare a $n$ giri per sicurezza', 'C’è un ciclo negativo', 'Il grafo non è connesso']), punti: 2, perche: 'Se un giro intero non rilassa nessun arco, neanche i successivi possono farlo. Con un ciclo negativo ci sarebbe sempre qualcosa da rilassare.' },
      ],
      soluzione: `All’inizio $D[1] = 0$, tutte le altre stime sono $\\infty$ e non ci sono padri. A ogni giro si prova a rilassare ogni arco, $D[v] = \\min\\{D[v],\\; D[u] + w(u, v)\\}$.\n\n| giro | ${vertici(g).join(' | ')} |\n|${'---|'.repeat(g.n + 1)}\n${b.giri.map((x, i) => `| ${i + 1} | ${x.map(s).join(' | ')} |`).join('\n')}\n\nAl giro successivo non cambia niente, quindi ci si ferma. I padri sono ${N(g).filter((v) => b.pred[v]).map((v) => `${b.pred[v]} per ${v}`).join(', ')}.`,
    }
  },
  // Floyd-Warshall
  (r) => {
    const g = grafo(r, { pesato: true, orientato: true, n: 4, min: -4, max: 16, extra: 3 }, (x) => { const M = floydMatrix(x); const cambi = M.slice(1).filter((m, k) => m.flat().join() !== M[k].flat().join()).length; return x.edges.length >= 6 && x.edges.every((e) => e.w) && M.at(-1)!.every((q, i) => q[i] === 0) && cambi >= 3 })
    const M = floydMatrix(g)
    const muti = M.slice(1).flatMap((m, k) => (m.flat().join() !== M[k].flat().join() ? [k + 1] : []))
    const A = N(g).map((x) => N(g).map((y) => (g.edges.find((e) => e.u === x && e.v === y)?.w ?? INF)))
    const tab = (m: number[][]) => `| | ${vertici(g).join(' | ')} |\n|${'---|'.repeat(5)}\n${m.map((x, i) => `| **${i + 1}** | ${x.map(s).join(' | ')} |`).join('\n')}`
    const scelti = muti.slice(0, 3)
    return {
      titolo: 'Floyd-Warshall a mano',
      testo: `Un grafo orientato pesato con vertici da 1 a 4 ha questa matrice dei pesi, con $\\infty$ dove manca l’arco.\n\n${tab(A)}\n\nEsegui l’algoritmo di Floyd-Warshall e mostra come cambia la matrice delle distanze a ogni iterazione.`,
      figura: disegno(g, true),
      passi: [
        { k: 'scelta', t: 'Com’è la matrice $D$ prima della prima iterazione?', ...mescola(r, ['I pesi degli archi, con 0 sulla diagonale e ∞ dove manca l’arco', 'Tutti zeri', 'Tutti ∞', 'I pesi degli archi, con ∞ anche sulla diagonale']), punti: 1, perche: 'All’inizio sono ammessi solo i cammini diretti. La distanza di un vertice da sé stesso è 0.' },
        ...scelti.map((k): Passo => ({ k: 'celle', t: `Scrivi la matrice dopo l’iterazione $k = ${k}$, in cui si può passare anche per il vertice ${k}. Le celle grigie non cambiano.`, angolo: 'da / a', colonne: vertici(g), righe: M[k].map((x, i) => ({ nome: String(i + 1), ok: x.map(s), dati: x.map((_, j) => i === j || i === k - 1 || j === k - 1) })), tasti: ['∞', '−'], punti: 6 / scelti.length, aiuto: `$D[x, y] = \\min\\{D[x, y],\\; D[x, ${k}] + D[${k}, y]\\}$. Per ogni cella somma il valore nella colonna ${k} della sua riga e quello nella riga ${k} della sua colonna.`, perche: `Migliorano ${M[k].flatMap((x, i) => x.flatMap((y, j) => (y !== M[k - 1][i][j] ? [`$D[${i + 1}, ${j + 1}] = ${s(y)}$`.replace('−', '-')] : []))).join(', ')}.` })),
        { k: 'scelta', t: 'Quanto costa l’algoritmo su $n$ vertici?', ...mescola(r, ['$\\Theta(n^3)$', '$\\Theta(n^2)$', '$O(m \\log n)$', '$\\Theta(n \\cdot m)$']), punti: 1, perche: 'Tre cicli annidati da $n$ giri.' },
      ],
      soluzione: `La matrice iniziale ha i pesi degli archi, 0 sulla diagonale e $\\infty$ altrove. All’iterazione $k$ si calcola $D[x, y] = \\min\\{D[x, y],\\; D[x, k] + D[k, y]\\}$ per ogni coppia.\n\n${M.map((m, k) => `${k ? `**Dopo $k = ${k}$**${m.flat().join() === M[k - 1].flat().join() ? ', nessun cambiamento' : ''}` : '**All’inizio**'}\n\n${tab(m)}`).join('\n\n')}`,
    }
  },
  // Kruskal e Prim
  (r) => {
    const g = grafo(r, { pesato: true, n: 6, min: -2, max: 12, extra: 4 }, (x) => bfsDa(x, 1).ordine.length === 6 && x.edges.length === 9 && new Set(x.edges.map((e) => e.w)).size === 9)
    const k = kruskalDi(g)
    const scarta = k.scartati.filter((e) => e.w < k.presi.at(-1)!.w)
    // Prim da 1
    const dentro = new Set([1])
    const prim: number[] = []
    while (dentro.size < 6) {
      const e = g.edges.filter((x) => dentro.has(x.u) !== dentro.has(x.v)).sort((a, b) => a.w - b.w)[0]
      prim.push(e.w)
      dentro.add(e.u).add(e.v)
    }
    return {
      titolo: 'Un minimo albero di copertura a mano',
      testo: 'Disegna un minimo albero di copertura del grafo non orientato pesato in figura, spiegando come l’hai calcolato.',
      figura: disegno(g, true),
      passi: [
        { k: 'fila', t: 'Usa **Kruskal**. Scrivi i pesi degli archi scelti, nell’ordine.', ok: k.presi.map((e) => e.w), punti: 3, aiuto: 'Dal più leggero al più pesante. Un arco si salta se i suoi estremi sono già collegati.', perche: `Si scelgono ${elenco(k.presi.map((e) => s(e.w)))}${scarta.length ? `, saltando ${elenco(scarta.map((e) => s(e.w)))} che chiuderebbe un ciclo` : ''}.` },
        { k: 'numero', t: 'Quanto pesa in tutto l’albero?', ok: k.tot, punti: 1.5, perche: `La somma è ${s(k.tot)}.` },
        { k: 'fila', t: 'Ora usa **Prim** partendo dal vertice 1. In che ordine si scelgono i pesi?', ok: prim, punti: 2.5, aiuto: 'A ogni passo l’arco più leggero fra quelli che escono dall’albero già costruito.', perche: `Si scelgono ${elenco(prim.map(s))}. Gli archi sono gli stessi, cambia solo l’ordine.` },
        { k: 'scelta', t: 'Perché i due algoritmi trovano lo stesso albero?', ...mescola(r, ['Perché i pesi sono tutti diversi, quindi il minimo albero di copertura è unico', 'Perché partono dallo stesso vertice', 'È un caso, di solito sono diversi', 'Perché il grafo ha pochi vertici']), punti: 1, perche: 'Con pesi tutti diversi il minimo albero di copertura è uno solo. Con pesi ripetuti possono essercene di più, tutti con lo stesso peso totale.' },
      ],
      soluzione: `**Kruskal.** Si ordinano gli archi per peso e si aggiungono quelli che non chiudono un ciclo. Si scelgono ${k.presi.map((e) => `{${e.u}, ${e.v}} di peso ${s(e.w)}`).join(', ')}.${scarta.length ? ` Vengono saltati ${scarta.map((e) => `{${e.u}, ${e.v}} di peso ${s(e.w)}`).join(', ')}, perché i loro estremi erano già collegati.` : ''} Con 5 archi su 6 vertici l’albero è completo, e pesa ${s(k.tot)}.\n\n**Prim.** Partendo da 1 si aggiunge ogni volta l’arco più leggero che esce dall’albero, nell’ordine ${elenco(prim.map(s))}. L’albero è lo stesso, perché i pesi sono tutti diversi.`,
    }
  },
]

export const famiglieGrafi: Famiglia[] = [
  { id: 'ampiezza', tipo: 4, nome: 'Visite in ampiezza', cap: [12, 11], algo: 'bfs', varianti: ampiezza },
  { id: 'profondita', tipo: 4, nome: 'Visite in profondità', cap: [12, 11], algo: 'dfs', varianti: profondita },
  { id: 'pesati', tipo: 4, nome: 'Cammini minimi con pesi', cap: [14], algo: 'dijkstra', varianti: pesati },
  { id: 'a-mano', tipo: 4, nome: 'Algoritmi su grafi a mano', cap: [12, 13, 14], algo: 'floyd-warshall', varianti: aMano },
  { id: 'copertura', tipo: 4, nome: 'Alberi di copertura', cap: [13], algo: 'kruskal', varianti: copertura },
]

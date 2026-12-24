import { AnimatePresence, motion } from 'framer-motion'
import { Dices, Eraser, Link2, Plus, Search, Trash2, X } from 'lucide-react'
import { useRef, useState, type FormEvent } from 'react'
import { useSearchParams } from 'react-router-dom'
import { heapTree } from '../algorithms/heap'
import { BST, avlDelete, avlInsert, bf, predecessor, recomputeHeights, snapshot, type BNode } from '../algorithms/trees'
import { UF, type UFKind } from '../algorithms/unionfind'
import { useProgress } from '../../../lib/progress'
import { makeRng } from '../../../lib/rng'
import type { Cell, Tone, TreeView, View } from '../../../lib/types'
import { ViewRender } from '../../../viz/Views'

type Kind = 'bst' | 'avl' | 'heap' | 'uf'
const TABS: { id: Kind; label: string; ink: string }[] = [
  { id: 'bst', label: 'BST', ink: '#7550cf' },
  { id: 'avl', label: 'AVL', ink: '#4fc0b5' },
  { id: 'heap', label: 'Max-heap', ink: '#d03a28' },
  { id: 'uf', label: 'Union-Find', ink: '#1c73b3' },
]

interface Log {
  id: number
  text: string
  tone: 'ok' | 'info' | 'warn'
}

function bstDelete(T: BST, k: number): { removed: boolean; msg: string } {
  const v = T.search(k)
  if (!v) return { removed: false, msg: `${k} non c’è, quindi non resta niente da cancellare.` }
  let target: BNode = v
  let msg = ''
  if (v.left && v.right) {
    const u = predecessor(v)!
    msg = `${k} ha due figli. Al suo posto va il predecessore ${u.key}, cioè il massimo del sottoalbero sinistro, e poi si stacca quel nodo. `
    v.key = u.key
    target = u
  } else msg = v.left || v.right ? `${k} ha un solo figlio, che prende il suo posto. ` : `${k} è una foglia, basta staccarla. `
  const p = target.parent
  const c = target.right ?? target.left
  if (c) c.parent = p
  if (!p) T.root = c
  else if (p.left === target) p.left = c
  else p.right = c
  recomputeHeights(T.root)
  return { removed: true, msg }
}

export function StructLab() {
  const [params, setParams] = useSearchParams()
  const kind = (TABS.find((t) => t.id === params.get('s'))?.id ?? 'bst') as Kind
  const setKind = (k: Kind) => setParams({ s: k }, { replace: true })
  const tab = TABS.find((t) => t.id === kind)!
  return (
    <div>
      <div className="mb-5 flex flex-wrap gap-2" role="tablist" aria-label="Struttura">
        {TABS.map((t) => (
          <button key={t.id} role="tab" aria-selected={kind === t.id} onClick={() => setKind(t.id)} className="relative rounded-xl border-[1.5px] border-line px-4 py-2 font-display text-lg font-semibold" style={kind === t.id ? { background: t.ink, color: 'white', boxShadow: '3px 3px 0 #15213a' } : { background: 'white' }}>
            {t.label}
          </button>
        ))}
      </div>
      {kind === 'bst' || kind === 'avl' ? <TreeLab key={kind} avl={kind === 'avl'} ink={tab.ink} /> : kind === 'heap' ? <HeapLab ink={tab.ink} /> : <UFLab ink={tab.ink} />}
    </div>
  )
}

/* ------------------------------------------------------------ guscio */
function Shell({ ink, view, logs, controls, info }: { ink: string; view: View; logs: Log[]; controls: React.ReactNode; info?: React.ReactNode }) {
  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
      <div className="paper min-w-0 overflow-hidden">
        <div className="border-b border-line px-4 py-3" style={{ background: `color-mix(in srgb, ${ink} 14%, white)` }}>
          {controls}
        </div>
        <div className="overflow-x-auto p-4">
          <ViewRender v={view} />
        </div>
        {info && <div className="border-t border-dashed border-ink/20 px-4 py-2 text-sm font-semibold text-ink-soft">{info}</div>}
      </div>
      <aside className="paper-flat flex max-h-[70vh] flex-col p-4" aria-label="Registro delle operazioni">
        <h3 className="font-display text-lg font-semibold">Cosa è successo</h3>
        <ol className="mt-2 flex flex-1 flex-col gap-2 overflow-y-auto pr-1" aria-live="polite">
          <AnimatePresence initial={false}>
            {logs.map((l) => (
              <motion.li key={l.id} layout initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} className={`rounded-xl border-[1.5px] p-2 text-sm ${l.tone === 'ok' ? 'border-green bg-green-soft' : l.tone === 'warn' ? 'border-orange bg-orange-soft' : 'border-ink/20 bg-white'}`}>
                {l.text}
              </motion.li>
            ))}
          </AnimatePresence>
          {!logs.length && <li className="text-sm text-lead">Per ora non è successo niente. Prova la prima operazione.</li>}
        </ol>
      </aside>
    </div>
  )
}

function useLog() {
  const [logs, setLogs] = useState<Log[]>([])
  const id = useRef(0)
  const push = (text: string, tone: Log['tone'] = 'info') => setLogs((l) => [{ id: ++id.current, text, tone }, ...l].slice(0, 40))
  return { logs, push, clear: () => setLogs([]) }
}

function KeyForm({ onSubmit, buttons, placeholder = 'chiave' }: { onSubmit: (k: number, action: string) => void; buttons: { action: string; label: string; icon: React.ReactNode; cls?: string }[]; placeholder?: string }) {
  const [v, setV] = useState('')
  const act = useRef(buttons[0].action)
  const submit = (e: FormEvent) => {
    e.preventDefault()
    const k = Number(v)
    if (v.trim() === '' || !Number.isFinite(k)) return
    onSubmit(Math.round(k), act.current)
    setV('')
  }
  return (
    <form onSubmit={submit} className="flex flex-wrap items-center gap-2">
      <label className="sr-only" htmlFor="lab-key">
        Chiave
      </label>
      <input id="lab-key" value={v} onChange={(e) => setV(e.target.value)} inputMode="numeric" placeholder={placeholder} className="field w-24 !py-1.5 font-mono" />
      {buttons.map((b) => (
        <button key={b.action} type="submit" onClick={() => (act.current = b.action)} className={`btn btn-sm ${b.cls ?? ''}`}>
          {b.icon} {b.label}
        </button>
      ))}
    </form>
  )
}

/* ------------------------------------------------------------ BST / AVL */
function TreeLab({ avl, ink }: { avl: boolean; ink: string }) {
  const { flag } = useProgress()
  const T = useRef(new BST())
  const [, force] = useState(0)
  const [tones, setTones] = useState<Record<string, Tone>>({})
  const [badges, setBadges] = useState<'bf' | 'height' | null>(avl ? 'bf' : null)
  const { logs, push, clear } = useLog()
  const redraw = () => force((x) => x + 1)

  const insert = (k: number) => {
    if (T.current.search(k)) {
      push(`${k} c’è già. Le chiavi devono essere tutte diverse.`, 'warn')
      return
    }
    if (avl) {
      const msgs: string[] = []
      const v = avlInsert(T.current, k, (kind, data) => {
        if (kind === 'unbalanced') msgs.push(`Il nodo ${data.key} ha |β| = 2.`)
        if (kind === 'rot') msgs.push(String(data))
      })
      setTones({ [v.id]: 'active' })
      push(`Inserito ${k}. ${msgs.length ? msgs.join(' ') : 'Nessuno sbilanciamento.'}`, msgs.length ? 'warn' : 'ok')
    } else {
      const path: string[] = []
      let t = T.current.root
      while (t) {
        path.push(String(t.key))
        t = k < t.key ? t.left : t.right
      }
      const v = T.current.insert(k)
      recomputeHeights(T.current.root)
      setTones({ [v.id]: 'active' })
      push(path.length ? `Inserito ${k} scendendo per ${path.join(' → ')}.` : `Inserito ${k} come radice.`, 'ok')
    }
    flag('lab:strutture')
    redraw()
  }
  const remove = (k: number) => {
    if (avl) {
      const msgs: string[] = []
      const had = T.current.search(k)
      avlDelete(T.current, k, (kind, data) => {
        if (kind === 'unbalanced') msgs.push(`Il nodo ${data.key} è sbilanciato.`)
        if (kind === 'rot') msgs.push(String(data))
      })
      push(had ? `Cancellato ${k}. ${msgs.join(' ') || 'Albero ancora bilanciato.'}` : `${k} non c'è.`, had ? (msgs.length ? 'warn' : 'ok') : 'info')
    } else {
      const r = bstDelete(T.current, k)
      push(r.msg, r.removed ? 'ok' : 'info')
    }
    setTones({})
    redraw()
  }
  const search = (k: number) => {
    const tm: Record<string, Tone> = {}
    const path: number[] = []
    let t = T.current.root
    while (t && t.key !== k) {
      tm[t.id] = 'compare'
      path.push(t.key)
      t = k < t.key ? t.left : t.right
    }
    if (t) tm[t.id] = 'done'
    setTones(tm)
    push(t ? `Trovato ${k} dopo ${path.length} confronti${path.length ? ` (${path.join(', ')})` : ''}.` : `${k} non c’è. Il cammino ${path.join(' → ') || '(albero vuoto)'} arriva fino a NIL.`, t ? 'ok' : 'info')
  }
  const random = () => {
    const r = makeRng()
    T.current = new BST()
    const keys = r.sample(Array.from({ length: 60 }, (_, i) => i + 1), r.int(7, 10))
    keys.forEach((k) => (avl ? avlInsert(T.current, k) : T.current.insert(k)))
    recomputeHeights(T.current.root)
    setTones({})
    push(`Nuovo albero da ${keys.join(', ')}.`)
    redraw()
  }
  const worst = () => {
    T.current = new BST()
    const keys = [10, 20, 30, 40, 50, 60, 70]
    keys.forEach((k) => (avl ? avlInsert(T.current, k) : T.current.insert(k)))
    recomputeHeights(T.current.root)
    setTones({})
    push(avl ? 'Con chiavi crescenti un AVL resta basso grazie alle rotazioni. Qui l’altezza è 2.' : 'Con chiavi crescenti un BST diventa una lista, di altezza n − 1.', 'warn')
    redraw()
  }

  const root = T.current.root
  const all = T.current.all()
  const h = root ? root.height : -1
  const unbalanced = all.filter((n) => Math.abs(bf(n)) > 1).length
  return (
    <Shell
      ink={ink}
      logs={logs}
      view={snapshot(T.current, tones, { badges })}
      controls={
        <div className="flex flex-wrap items-center gap-2">
          <KeyForm
            onSubmit={(k, a) => (a === 'ins' ? insert(k) : a === 'del' ? remove(k) : search(k))}
            buttons={[
              { action: 'ins', label: 'Inserisci', icon: <Plus size={14} />, cls: 'btn-green' },
              { action: 'find', label: 'Cerca', icon: <Search size={14} /> },
              { action: 'del', label: 'Cancella', icon: <Trash2 size={14} /> },
            ]}
          />
          <span className="mx-1 hidden h-6 w-0.5 bg-ink/20 sm:block" />
          <button onClick={random} className="btn btn-sm btn-violet">
            <Dices size={14} /> Casuale
          </button>
          <button onClick={worst} className="btn btn-sm">
            Chiavi crescenti
          </button>
          <button
            onClick={() => {
              T.current = new BST()
              clear()
              redraw()
            }}
            className="btn btn-sm"
          >
            <Eraser size={14} /> Svuota
          </button>
          <select value={badges ?? ''} onChange={(e) => setBadges((e.target.value || null) as 'bf' | 'height' | null)} className="field !py-1 text-[16px]" aria-label="Etichette sui nodi">
            <option value="">nessuna etichetta</option>
            <option value="bf">fattore β</option>
            <option value="height">altezza</option>
          </select>
        </div>
      }
      info={
        <span>
          {all.length} nodi · altezza {h} · minima possibile {all.length ? Math.floor(Math.log2(all.length)) : -1}
          {!avl && unbalanced > 0 && ` · ${unbalanced} nodi con |β| > 1 (in un AVL andrebbero ribilanciati)`}
        </span>
      }
    />
  )
}

/* ------------------------------------------------------------ heap */
let hid = 0
function HeapLab({ ink }: { ink: string }) {
  const { flag } = useProgress()
  const [a, setA] = useState<Cell[]>(() => [50, 30, 40, 10, 20, 35, 5].map((v) => ({ id: `h${hid++}`, v })))
  const [tm, setTm] = useState<Record<number, Tone>>({})
  const { logs, push } = useLog()

  const insert = (k: number) => {
    const b = [...a, { id: `h${hid++}`, v: k }]
    let i = b.length - 1
    let swaps = 0
    while (i > 0 && Number(b[Math.floor((i - 1) / 2)].v) < Number(b[i].v)) {
      const p = Math.floor((i - 1) / 2)
      ;[b[i], b[p]] = [b[p], b[i]]
      i = p
      swaps++
    }
    setA(b)
    setTm({ [i]: 'active' })
    push(`Inserito ${k} in fondo (posizione ${b.length}), poi risale con ${swaps} scambi fino alla posizione ${i + 1}.`, 'ok')
    flag('lab:strutture')
  }
  const fixDown = (b: Cell[], i: number, size: number) => {
    let swaps = 0
    for (;;) {
      const l = 2 * i + 1
      const r = l + 1
      let m = i
      if (l < size && Number(b[l].v) > Number(b[m].v)) m = l
      if (r < size && Number(b[r].v) > Number(b[m].v)) m = r
      if (m === i) return { i, swaps }
      ;[b[i], b[m]] = [b[m], b[i]]
      i = m
      swaps++
    }
  }
  const deleteMax = () => {
    if (!a.length) return push('Lo heap è vuoto.', 'warn')
    const b = [...a]
    const max = b[0].v
    b[0] = b[b.length - 1]
    b.pop()
    const { i, swaps } = b.length ? fixDown(b, 0, b.length) : { i: 0, swaps: 0 }
    setA(b)
    setTm(b.length ? { [i]: 'active' } : {})
    push(`Tolto il massimo ${max}. L'ultimo elemento va in radice e scende con ${swaps} scambi (FixHeap).`, 'ok')
  }
  const heapify = () => {
    const r = makeRng()
    const vals = r.sample(Array.from({ length: 90 }, (_, i) => i + 1), r.int(8, 12))
    const b = vals.map((v) => ({ id: `h${hid++}`, v }))
    let swaps = 0
    for (let i = Math.floor(b.length / 2) - 1; i >= 0; i--) swaps += fixDown(b, i, b.length).swaps
    setA(b)
    setTm({})
    push(`Heapify su [${vals.join(', ')}] chiama FixHeap dai nodi interni verso la radice. Sono serviti ${swaps} scambi, il costo è Θ(n).`, 'ok')
  }
  return (
    <Shell
      ink={ink}
      logs={logs}
      view={{ kind: 'stack', views: [heapTree(a, a.length, 2, tm), { kind: 'array', title: 'Array heap', cells: a, tones: tm, showIndex: true, key: 'H' }] }}
      controls={
        <div className="flex flex-wrap items-center gap-2">
          <KeyForm onSubmit={(k) => insert(k)} buttons={[{ action: 'ins', label: 'Inserisci', icon: <Plus size={14} />, cls: 'btn-green' }]} />
          <button onClick={deleteMax} className="btn btn-sm btn-pink">
            <X size={14} /> Togli il massimo
          </button>
          <button onClick={heapify} className="btn btn-sm btn-violet">
            <Dices size={14} /> Heapify casuale
          </button>
        </div>
      }
      info={<span>{a.length} elementi · altezza {a.length ? Math.floor(Math.log2(a.length)) : -1} · figli di i in 2i e 2i + 1</span>}
    />
  )
}

/* ------------------------------------------------------------ Union-Find */
function ufView(u: UF, tm: Record<number, Tone>, kind: UFKind): TreeView {
  const nodes: TreeView['nodes'] = {}
  const roots: string[] = []
  for (let x = 1; x <= u.n; x++) {
    const kids: string[] = []
    for (let y = 1; y <= u.n; y++) if (y !== x && u.parent[y] === x) kids.push(`u${y}`)
    nodes[`u${x}`] = { id: `u${x}`, label: x, children: kids, tone: tm[x], badge: kind === 'qur' && u.parent[x] === x ? `r${u.rank[x]}` : kind === 'qfw' && u.parent[x] === x ? `${u.size[x]}` : undefined }
    if (u.parent[x] === x) roots.push(`u${x}`)
  }
  return { kind: 'tree', nodes, roots, binary: false, title: 'Foresta (ogni albero è un insieme)' }
}

function UFLab({ ink }: { ink: string }) {
  const { flag } = useProgress()
  const [kind, setKind] = useState<UFKind>('qur')
  const [n, setN] = useState(8)
  const U = useRef(new UF(8, 'qur'))
  const [, force] = useState(0)
  const [tm, setTm] = useState<Record<number, Tone>>({})
  const [a, setA] = useState(1)
  const [b, setB] = useState(2)
  const { logs, push, clear } = useLog()
  const reset = (k = kind, nn = n) => {
    U.current = new UF(nn, k)
    setTm({})
    clear()
    force((x) => x + 1)
  }
  const union = () => {
    const fa = U.current.find(a)
    const fb = U.current.find(b)
    if (fa.root === fb.root) {
      setTm({ [a]: 'compare', [b]: 'compare' })
      push(`${a} e ${b} sono già nello stesso insieme (radice ${fa.root}).`, 'info')
      return
    }
    const r = U.current.union(fa.root, fb.root)
    const other = r.root === fa.root ? fb.root : fa.root
    setTm({ [r.root]: 'done', [other]: 'active' })
    push(`Per union(${a}, ${b}) la find trova le radici ${fa.root} e ${fb.root}, poi ${other} va sotto ${r.root}${kind === 'qf' || kind === 'qfw' ? `, aggiornati ${r.changed} puntatori` : ''}.`, 'ok')
    flag('lab:strutture')
    force((x) => x + 1)
  }
  const find = () => {
    const f = U.current.find(a)
    const t: Record<number, Tone> = {}
    f.path.forEach((x) => (t[x] = 'compare'))
    t[f.root] = 'done'
    setTm(t)
    push(`find(${a}) = ${f.root}, cammino ${f.path.join(' → ')} (${f.path.length - 1} salti).`, 'ok')
  }
  const randomUnions = () => {
    const r = makeRng()
    for (let k = 0; k < Math.floor(n / 2); k++) {
      const x = r.int(1, n)
      const y = r.int(1, n)
      const A = U.current.find(x).root
      const B = U.current.find(y).root
      if (A !== B) U.current.union(A, B)
    }
    setTm({})
    push(`Eseguite ${Math.floor(n / 2)} union casuali.`)
    force((x) => x + 1)
  }
  const sets = new Set(Array.from({ length: n }, (_, i) => U.current.find(i + 1).root)).size
  let height = 0
  for (let x = 1; x <= n; x++) height = Math.max(height, U.current.find(x).path.length - 1)
  const opts = Array.from({ length: n }, (_, i) => i + 1)
  return (
    <Shell
      ink={ink}
      logs={logs}
      view={{ kind: 'stack', views: [ufView(U.current, tm, kind), { kind: 'array', title: 'Vettore dei padri p[x]', cells: U.current.parent.slice(1).map((v, i) => ({ id: `p${i}`, v })), tones: Object.fromEntries(Object.entries(tm).map(([k, v]) => [Number(k) - 1, v])), showIndex: true, key: 'P' }] }}
      controls={
        <div className="flex flex-wrap items-center gap-2 text-sm font-medium">
          <select
            value={kind}
            onChange={(e) => {
              const k = e.target.value as UFKind
              setKind(k)
              reset(k)
            }}
            className="field !py-1"
            aria-label="Variante"
          >
            <option value="qf">QuickFind</option>
            <option value="qfw">QuickFind bilanciato</option>
            <option value="qu">QuickUnion</option>
            <option value="qur">QuickUnion con rango</option>
          </select>
          <select
            value={n}
            onChange={(e) => {
              const nn = Number(e.target.value)
              setN(nn)
              setA(1)
              setB(2)
              reset(kind, nn)
            }}
            className="field !py-1"
            aria-label="Numero di elementi"
          >
            {[6, 8, 10, 12].map((x) => (
              <option key={x} value={x}>
                n = {x}
              </option>
            ))}
          </select>
          <label className="inline-flex items-center gap-1">
            a
            <select value={a} onChange={(e) => setA(Number(e.target.value))} className="field !py-1">
              {opts.map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </label>
          <label className="inline-flex items-center gap-1">
            b
            <select value={b} onChange={(e) => setB(Number(e.target.value))} className="field !py-1">
              {opts.map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </label>
          <button onClick={union} className="btn btn-sm btn-green">
            <Link2 size={14} /> union(a, b)
          </button>
          <button onClick={find} className="btn btn-sm">
            <Search size={14} /> find(a)
          </button>
          <button onClick={randomUnions} className="btn btn-sm btn-violet">
            <Dices size={14} /> Union casuali
          </button>
          <button onClick={() => reset()} className="btn btn-sm">
            <Eraser size={14} /> Ricomincia
          </button>
        </div>
      }
      info={
        <span>
          {sets} insiemi · altezza massima {height}
          {kind === 'qur' && ` · con il rango resta ≤ log₂ n = ${Math.log2(n).toFixed(1)}`}
        </span>
      }
    />
  )
}

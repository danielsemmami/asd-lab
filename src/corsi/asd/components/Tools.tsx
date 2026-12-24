import { uniToTex } from '../../../lib/tex'
import { M, T } from '../../../components/Tex'
import { useLargo } from '../../../lesson/kit'
import { scaleLinear, scaleLog } from 'd3-scale'
import { line as d3line } from 'd3-shape'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowDownToLine, ArrowUpFromLine, Eraser, RotateCcw, Scissors, Shuffle, Sparkles } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { adj, graphView, randomGraph, toGraph, type G } from '../algorithms/graphs'
import { bus, celebrate } from '../../../lib/bus'
import { INK, onHex } from '../../../lib/palette'
import { makeRng } from '../../../lib/rng'
import type { Tone } from '../../../lib/types'
import { PickCtx } from '../../../viz/PickContext'
import { GraphRender, TreeRender } from '../../../viz/Views'

function ToolCard({ title, sub, children }: { title: string; sub?: string; children: React.ReactNode }) {
  return (
    <section className="paper p-5">
      <h3 className="font-display text-2xl font-semibold">{title}</h3>
      {sub && <p className="mt-1 max-w-[70ch] text-[15.5px] text-ink-soft"><T s={sub} /></p>}
      <div className="mt-4">{children}</div>
    </section>
  )
}

/* --------------------------- Crescita delle funzioni ------------------------ */
// colore + tratteggio: le curve restano distinguibili anche senza colore
const FUNCS = [
  { id: 'log', label: 'log n', f: (n: number) => Math.log2(n), color: INK.green, dash: '' },
  { id: 'sqrt', label: '√n', f: (n: number) => Math.sqrt(n), color: INK.teal, dash: '2 4' },
  { id: 'n', label: 'n', f: (n: number) => n, color: INK.ink, dash: '' },
  { id: 'nlogn', label: 'n log n', f: (n: number) => n * Math.log2(n), color: INK.blue, dash: '8 4' },
  { id: 'n2', label: 'n²', f: (n: number) => n * n, color: INK.violet, dash: '' },
  { id: 'n3', label: 'n³', f: (n: number) => n ** 3, color: INK.orange, dash: '10 3 2 3' },
  { id: '2n', label: '2ⁿ', f: (n: number) => 2 ** n, color: INK.pink, dash: '' },
  { id: 'fact', label: 'n!', f: (n: number) => { let p = 1; for (let i = 2; i <= Math.round(n); i++) p *= i; return p }, color: INK.red, dash: '3 3' },
]

export function GrowthChart() {
  const [N, setN] = useState(20)
  const [logScale, setLogScale] = useState(true)
  const [on, setOn] = useState<Record<string, boolean>>({ log: true, n: true, nlogn: true, n2: true, '2n': true })
  const [cornice, W] = useLargo(640)
  const H = 320
  const m = { l: 50, r: W < 460 ? 58 : 70, t: 14, b: 34 }
  const active = FUNCS.filter((f) => on[f.id])
  const maxY = Math.max(4, ...active.map((f) => f.f(N)))
  const x = scaleLinear().domain([1, N]).range([m.l, W - m.r])
  const y = logScale ? scaleLog().domain([1, maxY]).range([H - m.b, m.t]).clamp(true) : scaleLinear().domain([0, maxY]).range([H - m.b, m.t]).clamp(true)
  const ticks = logScale ? (y as ReturnType<typeof scaleLog>).ticks(5).filter((_t, i, a) => a.length < 8 || i % 3 === 0) : (y as ReturnType<typeof scaleLinear>).ticks(5)
  const fmt = (v: number) => (v >= 1e6 ? v.toExponential(0).replace('e+', 'e') : v.toLocaleString('it-IT'))
  // etichette dirette alla fine delle curve, distanziate per non sovrapporsi
  const labels = active.map((f) => ({ f, y: y(Math.max(1, f.f(N))) })).sort((a, b) => a.y - b.y)
  for (let i = 1; i < labels.length; i++) if (labels[i].y - labels[i - 1].y < 15) labels[i].y = labels[i - 1].y + 15
  const pathOf = (f: (n: number) => number) =>
    d3line<number>()
      .x((n) => x(n))
      .y((n) => y(Math.max(logScale ? 1 : 0, f(n))))(Array.from({ length: 90 }, (_, i) => 1 + (i / 89) * (N - 1))) ?? ''
  return (
    <ToolCard title="Crescita delle funzioni" sub="Scegli qualche funzione, sposta il cursore e guarda chi scappa via. In scala logaritmica le polinomiali si appiattiscono, 2ⁿ diventa una retta e n! continua a salire sempre più in fretta.">
      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Funzioni da mostrare">
        {FUNCS.map((f) => (
          <button key={f.id} onClick={() => setOn((o) => ({ ...o, [f.id]: !o[f.id] }))} aria-pressed={!!on[f.id]} className="chip font-mono" style={{ ['--chip' as string]: f.color, borderColor: f.color, ...(on[f.id] ? { background: f.color, color: onHex(f.color) } : {}) }}>
            {f.label}
          </button>
        ))}
      </div>
      <div ref={cornice} className="mt-3">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-labelledby="gc-t gc-d">
        <title id="gc-t">Funzioni di crescita fino a n = {N}</title>
        <desc id="gc-d">{active.map((f) => `${f.label} vale ${fmt(Math.round(f.f(N)))}`).join(', ')}.</desc>
        {ticks.map((t) => (
          <g key={t}>
            <line x1={m.l} x2={W - m.r} y1={y(t)} y2={y(t)} stroke="#dfe5ee" strokeDasharray="2 4" />
            <text x={m.l - 6} y={y(t)} dy="0.32em" textAnchor="end" fontSize={12} fill="#546079">
              {fmt(t)}
            </text>
          </g>
        ))}
        <line x1={m.l} y1={H - m.b} x2={W - m.r} y2={H - m.b} stroke={INK.ink} strokeWidth={2} />
        <line x1={m.l} y1={m.t} x2={m.l} y2={H - m.b} stroke={INK.ink} strokeWidth={2} />
        {x.ticks(W < 460 ? 4 : 6).map((t) => (
          <text key={t} x={x(t)} y={H - m.b + 18} textAnchor="middle" fontSize={12} fill="#546079">
            {t}
          </text>
        ))}
        <text x={W - m.r} y={H - 4} textAnchor="end" fontSize={12} fontWeight={700} fill={INK.ink}>
          n
        </text>
        {active.map((f) => (
          <motion.path key={f.id} initial={false} animate={{ d: pathOf(f.f) }} transition={{ type: 'spring', stiffness: 120, damping: 20 }} fill="none" stroke={f.color} strokeWidth={3.2} strokeDasharray={f.dash} strokeLinecap="round" />
        ))}
        {labels.map(({ f, y: ly }) => (
          <text key={f.id} x={W - m.r + 8} y={ly} dy="0.32em" fontSize={13} fontWeight={600} fill={f.color}>
            {f.label}
          </text>
        ))}
      </svg>
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-x-6 gap-y-2 text-[15.5px] font-medium">
        <label className="flex min-h-11 items-center gap-2.5">
          <span><M>n</M> fino a</span> <input type="range" min={4} max={60} value={N} onChange={(e) => setN(Number(e.target.value))} /> <output className="w-7 text-[17px] font-semibold tabular-nums">{N}</output>
        </label>
        <label className="flex min-h-11 items-center gap-2.5">
          <input type="checkbox" checked={logScale} onChange={(e) => setLogScale(e.target.checked)} /> scala logaritmica
        </label>
      </div>
      <div className="mt-4 overflow-x-auto rounded-xl border-[1.5px] border-line">
        <table className="w-full whitespace-nowrap text-[15px] tabular-nums">
          <thead className="bg-paper-deep">
            <tr>
              {['n', '\\log_2 n', 'n \\log_2 n', 'n^2', '2^n'].map((t) => <th key={t} className="px-3 py-2 text-right"><M>{t}</M></th>)}
            </tr>
          </thead>
          <tbody>
            {[10, 100, 1000, 1e6].map((n) => (
              <tr key={n} className="border-t border-rule text-right">
                <td className="px-3 py-1.5 font-semibold">{n.toLocaleString('it-IT')}</td>
                <td className="px-3 py-1.5">{Math.round(Math.log2(n))}</td>
                <td className="px-3 py-1.5">{Math.round(n * Math.log2(n)).toLocaleString('it-IT')}</td>
                <td className="px-3 py-1.5">{n >= 1e6 ? <M>{'10^{12}'}</M> : (n * n).toLocaleString('it-IT')}</td>
                <td className="px-3 py-1.5">{n <= 10 ? '1.024' : <M>{`\\approx 10^{${Math.round(n * Math.log10(2)).toLocaleString('it-IT').replace('.', '\\,')}}`}</M>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </ToolCard>
  )
}

/* ------------------------------ Master Theorem ----------------------------- */
const pw = (e: number) => (Math.abs(e) < 1e-9 ? '1' : Math.abs(e - 1) < 1e-9 ? 'n' : `n^${Number.isInteger(e) ? e : e.toFixed(2)}`)

const virgola = (t: string) => t.replace(/(\d)\.(\d)/g, '$1{,}$2')

export function MasterCalc() {
  const [a, setA] = useState(2)
  const [b, setB] = useState(2)
  const [beta, setBeta] = useState(1)
  const alpha = Math.log(a) / Math.log(b)
  const eq = Math.abs(alpha - beta) < 1e-9
  const res = eq ? `Θ(${pw(alpha) === '1' ? 'log n' : pw(alpha) + ' log n'})` : alpha > beta ? `Θ(${pw(alpha)})` : `Θ(${pw(beta)})`
  const caseN = eq ? 2 : alpha > beta ? 1 : 3
  const L = 6
  const n = b ** L
  const levels = Array.from({ length: L + 1 }, (_, i) => a ** i * (n / b ** i) ** beta)
  const maxL = Math.max(...levels)
  const col = caseN === 1 ? INK.pink : caseN === 2 ? INK.blue : INK.green
  return (
    <ToolCard title="Master Theorem, livello per livello" sub="La ricorrenza è T(n) = a·T(n/b) + n^β. Ogni barra è il costo totale di un livello dell’albero di ricorsione, così vedi dove si concentra il lavoro.">
      <div className="flex flex-wrap gap-5">
        {[
          { l: 'a', d: 'sottoproblemi', v: a, s: setA, min: 1, max: 9, step: 1 },
          { l: 'b', d: 'fattore di riduzione', v: b, s: setB, min: 2, max: 4, step: 1 },
          { l: 'β', d: 'esponente del lavoro locale', v: beta, s: setBeta, min: 0, max: 3, step: 0.5 },
        ].map((c) => (
          <label key={c.l} className="flex flex-col gap-1 text-sm font-medium">
            <span>
              <b className="text-xl text-pink-deep"><M>{uniToTex(c.l)}</M></b> {c.d}
            </span>
            <span className="flex items-center gap-2">
              <input type="range" min={c.min} max={c.max} step={c.step} value={c.v} onChange={(e) => c.s(Number(e.target.value))} />
              <output className="w-8 font-mono text-lg font-bold">{c.v}</output>
            </span>
          </label>
        ))}
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 rounded-2xl border-[1.5px] border-line bg-white px-4 py-3 text-[17px]">
        <M>{`T(n) = ${a === 1 ? '' : a}\\,T(n/${b}) + ${virgola(uniToTex(pw(beta)))}`}</M>
        <M>{`\\alpha = \\log_{${b}} ${a} = ${alpha.toFixed(2).replace(/\.?0+$/, '').replace('.', '{,}')}`}</M>
        <M>{`\\beta = ${beta}`}</M>
        <span className="rounded-md border-[1.5px] border-line px-2 py-0.5 text-[15px] font-semibold" style={{ background: col, color: onHex(col) }}>
          caso {caseN}
        </span>
        <motion.b key={res} initial={{ scale: 1.4 }} animate={{ scale: 1 }} className="inline-block text-[22px]">
          <M>{virgola(uniToTex(res))}</M>
        </motion.b>
      </div>
      <div className="mt-4 flex flex-col gap-1.5" role="img" aria-label={`Il costo per livello ${caseN === 1 ? 'cresce scendendo' : caseN === 2 ? 'resta uguale' : 'cala scendendo'}`}>
        {levels.map((c, i) => (
          <div key={i} className="grid grid-cols-[62px_1fr_96px] items-center gap-2 text-[14px] font-medium sm:grid-cols-[72px_1fr_120px]">
            <span className="text-ink-soft">livello {i}</span>
            <div className="h-5 rounded-md border-[1.5px] border-ink/10 bg-paper">
              <motion.div className="h-full rounded-[4px] border-r border-line" style={{ background: col }} initial={false} animate={{ width: `${Math.max(1.5, (c / maxL) * 100)}%` }} transition={{ type: 'spring', stiffness: 140, damping: 18 }} />
            </div>
            <span className="text-right tabular-nums text-ink-soft">{(a ** i).toLocaleString('it-IT')} {a ** i === 1 ? 'nodo' : 'nodi'}</span>
          </div>
        ))}
      </div>
      <p className="mt-3 rounded-xl bg-yellow-soft px-3 py-2 text-[15px] font-medium">
        {caseN === 1 && <T s="Con α > β il costo cresce scendendo, quindi contano soprattutto le foglie, che sono a^(log_b n) = n^α." />}
        {caseN === 2 && <T s="Con α = β ogni livello costa uguale e i livelli sono log n. Il fattore log n viene da qui." />}
        {caseN === 3 && <T s="Con α < β il costo cala scendendo, quindi conta soprattutto il lavoro fatto alla radice." />}
      </p>
    </ToolCard>
  )
}

/* ---------------------------- Rappresentazioni grafo ------------------------ */
export function GraphRepr() {
  const [seed, setSeed] = useState(7)
  const [directed, setDirected] = useState(false)
  const [hover, setHover] = useState<number | null>(null)
  const g = useMemo(() => toGraph(randomGraph(makeRng(seed), { n: 6, weighted: false, directed })), [seed, directed])
  const A = adj(g)
  const mat = Array.from({ length: g.n }, (_, i) => Array.from({ length: g.n }, (_, j) => (A[i + 1].some((x) => x.v === j + 1) ? 1 : 0)))
  const view = graphView(g, { weighted: false, nodeTones: hover ? { [hover]: 'active', ...Object.fromEntries(A[hover].map((x) => [x.v, 'compare' as const])) } : {} })
  return (
    <ToolCard title="Matrice e liste di adiacenza" sub="Scegli un vertice, una riga della matrice o una lista. I vicini si accendono in tutte e tre le viste.">
      <div className="mb-3 flex flex-wrap gap-2">
        <button onClick={() => setDirected((d) => !d)} aria-pressed={directed} className="btn btn-sm">
          {directed ? 'Orientato' : 'Non orientato'}
        </button>
        <button onClick={() => setSeed((s) => s + 1)} className="btn btn-sm btn-green">
          <Shuffle size={14} /> Nuovo grafo
        </button>
      </div>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div onMouseLeave={() => setHover(null)}>
          <div className="[&_g[role]]:cursor-pointer" onMouseOver={(e) => {
            const t = (e.target as Element).closest('g')
            const label = t?.querySelector('text')?.textContent
            if (label && /^\d+$/.test(label)) setHover(Number(label))
          }}>
            <GraphRender v={view} />
          </div>
        </div>
        <table className="self-start justify-self-start border-separate border-spacing-1 font-mono text-sm" aria-label="Matrice di adiacenza">
          <thead>
            <tr>
              <th />
              {mat.map((_, j) => (
                <th key={j} className="text-pink-deep">
                  {j + 1}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {mat.map((row, i) => (
              <tr key={i} onMouseEnter={() => setHover(i + 1)} onMouseLeave={() => setHover(null)}>
                <th className="pr-1 text-blue">{i + 1}</th>
                {row.map((c, j) => (
                  <td key={j} className={`h-7 w-7 rounded-md border-[1.5px] text-center font-semibold transition ${hover === i + 1 ? (c ? 'border-ink bg-yellow' : 'border-ink/30 bg-yellow-soft') : c ? 'border-ink bg-white' : 'border-rule text-lead/40'}`}>
                    {c}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        <div className="flex flex-col gap-1 self-start font-mono text-sm" aria-label="Liste di adiacenza">
          {A.slice(1).map((l, i) => (
            <div key={i} onMouseEnter={() => setHover(i + 1)} onMouseLeave={() => setHover(null)} className={`flex items-center gap-1 rounded-lg px-1.5 py-0.5 transition ${hover === i + 1 ? 'bg-yellow' : ''}`}>
              <span className="w-5 font-bold text-blue">{i + 1}</span>→
              {l.length ? l.map((x, k) => <span key={k} className="rounded-md border-[1.5px] border-line bg-white px-1.5">{x.v}</span>) : <span className="text-lead">∅</span>}
            </div>
          ))}
        </div>
      </div>
      <p className="mt-3 text-sm font-medium">
        La matrice usa {g.n}² = {g.n * g.n} celle, sempre. Le liste usano {g.n} teste + {A.slice(1).reduce((s, l) => s + l.length, 0)} nodi{directed ? '' : ' (ogni arco compare due volte)'}.
      </p>
    </ToolCard>
  )
}

/* ------------------------------- Array circolare --------------------------- */
export function CircularQueue() {
  const LEN = 8
  const [buf, setBuf] = useState<(number | null)[]>(Array(LEN).fill(null))
  const [head, setHead] = useState(1)
  const [tail, setTail] = useState(1)
  const [size, setSize] = useState(0)
  const [msg, setMsg] = useState('La coda è vuota, con head = tail = 1 e size = 0.')
  const [err, setErr] = useState(false)
  const next = (i: number) => (i % LEN) + 1 // (i % length) + 1, indici da 1
  const enqueue = () => {
    if (size === LEN) {
      setErr(true)
      setMsg('Non c’è più posto, perché size == length. È un overflow.')
      bus.emit({ type: 'sound', kind: 'ko' })
      return
    }
    const x = Math.floor(Math.random() * 90) + 10
    setBuf((b) => b.map((v, k) => (k === tail - 1 ? x : v)))
    setMsg(`Con Enqueue(${x}) si scrive buf[${tail}] = ${x}, poi tail = (${tail} % ${LEN}) + 1 = ${next(tail)}.`)
    setTail(next(tail))
    setSize(size + 1)
    setErr(false)
    bus.emit({ type: 'sound', kind: 'pop' })
  }
  const dequeue = () => {
    if (size === 0) {
      setErr(true)
      setMsg('La coda è vuota, non c’è niente da togliere. È un underflow.')
      bus.emit({ type: 'sound', kind: 'ko' })
      return
    }
    const x = buf[head - 1]
    setBuf((b) => b.map((v, k) => (k === head - 1 ? null : v)))
    setMsg(`Dequeue() restituisce ${x}, poi head = (${head} % ${LEN}) + 1 = ${next(head)}.`)
    setHead(next(head))
    setSize(size - 1)
    setErr(false)
    bus.emit({ type: 'sound', kind: 'tick' })
  }
  const R = 108
  return (
    <ToolCard title="La coda su array circolare" sub="Dopo l’ultima cella si ricomincia dalla prima, come su una giostra. Aggiungi e togli elementi finché tail fa il giro. Nessun elemento si sposta, quindi ogni operazione costa O(1).">
      <div className="grid grid-cols-1 items-center gap-6 md:grid-cols-[auto_1fr]">
        <svg viewBox="-150 -150 300 300" className="mx-auto w-full max-w-[300px]" role="img" aria-label={`Array circolare di ${LEN} celle, ${size} elementi, head ${head}, tail ${tail}`}>
          {buf.map((v, k) => {
            const a = (k / LEN) * Math.PI * 2 - Math.PI / 2
            const x = Math.cos(a) * R
            const y = Math.sin(a) * R
            const isH = k === head - 1
            const isT = k === tail - 1
            return (
              <g key={k}>
                <motion.rect x={x - 22} y={y - 22} width={44} height={44} rx={10} stroke={INK.ink} strokeWidth={2.5} initial={false} animate={{ fill: v === null ? '#ffffff' : '#d9f5cd' }} />
                <text x={x} y={y} dy="0.35em" textAnchor="middle" fontSize={16} fontWeight={600} fill={INK.ink} style={{ fontFamily: "'Atkinson Hyperlegible Next Variable'" }}>
                  {v ?? ''}
                </text>
                <text x={Math.cos(a) * (R + 36)} y={Math.sin(a) * (R + 36)} dy="0.35em" textAnchor="middle" fontSize={13} fill="#546079">
                  {k + 1}
                </text>
                {(isH || isT) && (
                  <text x={Math.cos(a) * (R - 44)} y={Math.sin(a) * (R - 44)} dy="0.35em" textAnchor="middle" fontSize={13} fontWeight={600} fill={isH && isT ? INK.violet : isH ? INK.pink : INK.blue}>
                    {isH && isT ? 'h=t' : isH ? 'head' : 'tail'}
                  </text>
                )}
              </g>
            )
          })}
          <text textAnchor="middle" dy="-0.2em" fontSize={34} fontWeight={600} fill={INK.ink} style={{ fontFamily: "'Literata Variable'" }}>
            {size}
          </text>
          <text textAnchor="middle" dy="1.7em" fontSize={13} fill="#546079">
            size
          </text>
        </svg>
        <div>
          <div className="flex flex-wrap gap-2">
            <button onClick={enqueue} className="btn btn-green">
              <ArrowDownToLine size={17} /> Enqueue
            </button>
            <button onClick={dequeue} className="btn btn-pink">
              <ArrowUpFromLine size={17} /> Dequeue
            </button>
            <button onClick={() => { setBuf(Array(LEN).fill(null)); setHead(1); setTail(1); setSize(0); setErr(false); setMsg('Coda svuotata.') }} className="btn">
              <RotateCcw size={16} /> Svuota
            </button>
          </div>
          <AnimatePresence mode="wait">
            <motion.p key={msg} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className={`mt-4 rounded-xl border-[1.5px] px-3 py-2 text-[15.5px] ${err ? 'border-red bg-red-soft' : 'border-ink bg-white'}`} aria-live="polite">
              {msg}
            </motion.p>
          </AnimatePresence>
          <ul className="mt-3 space-y-1 text-sm text-ink-soft">
            <li><b className="text-pink-deep">head</b> punta al primo elemento, <b className="text-blue">tail</b> alla prima cella libera.</li>
            <li>Con la coda piena head = tail, proprio come con la coda vuota. Per distinguerle serve <b>size</b>.</li>
          </ul>
        </div>
      </div>
    </ToolCard>
  )
}

/* ------------------------------- Alberi di Fibonacci ----------------------- */
function fibTree(h: number): { nodes: Record<string, { id: string; label: string; children: (string | null)[]; tone?: Tone; badge?: string }>; root: string; count: number } {
  const nodes: Record<string, { id: string; label: string; children: (string | null)[]; tone?: Tone; badge?: string }> = {}
  let id = 0
  const build = (k: number): string => {
    const me = `f${id++}`
    nodes[me] = { id: me, label: String(k), children: [null, null] }
    if (k >= 1) nodes[me].children[0] = build(k - 1)
    if (k >= 2) nodes[me].children[1] = build(k - 2)
    const isLeaf = !nodes[me].children[0] && !nodes[me].children[1]
    nodes[me].badge = isLeaf ? undefined : nodes[me].children[1] ? '+1' : '+1'
    nodes[me].tone = isLeaf ? 'done' : 'idle'
    return me
  }
  const root = build(h)
  return { nodes, root, count: id }
}

export function FibTrees() {
  const [h, setH] = useState(3)
  const t = useMemo(() => fibTree(h), [h])
  const F = (k: number) => {
    let a = 0
    let b = 1
    for (let i = 0; i < k; i++) [a, b] = [b, a + b]
    return a
  }
  const full = 2 ** (h + 1) - 1
  return (
    <ToolCard title="Alberi di Fibonacci" sub="Sono gli AVL più sbilanciati che si possono fare. Tₕ ha come figli Tₕ₋₁ e Tₕ₋₂, quindi ogni nodo interno ha |β| = 1. A parità di altezza h è quello con meno nodi, e da qui si ricava che h = Θ(log n).">
      <label className="flex items-center gap-3 text-[16px] font-medium">
        <span>
          Altezza <M>h</M>
        </span>
        <input type="range" className="h-8 min-w-0 max-w-72 flex-1" min={0} max={6} value={h} onChange={(e) => setH(Number(e.target.value))} />
        <output className="text-xl font-bold">{h}</output>
      </label>
      <div className="mt-3 overflow-x-auto">
        <TreeRender v={{ kind: 'tree', binary: true, roots: [t.root], nodes: Object.fromEntries(Object.entries(t.nodes).map(([k, v]) => [k, { ...v, badge: undefined }])) }} />
        <p className="mt-1 text-[14.5px] text-ink-soft">Il numero in ogni nodo è l’altezza del suo sottoalbero. A sinistra ce n’è sempre una in più che a destra.</p>
      </div>
      <dl className="mt-4 grid grid-cols-1 border-t border-line sm:grid-cols-2">
        <div className="border-b border-rule py-3 sm:pr-4">
          <dt className="text-[15px] font-medium text-ink-soft">Nodi di questo albero, il minimo possibile</dt>
          <dd className="mt-1 text-[21px]">
            <M>{`F_{${h + 3}} - 1 = ${F(h + 3)} - 1 = \\mathbf{${t.count}}`}</M>
          </dd>
        </div>
        <div className="border-b border-rule py-3 sm:border-l sm:pl-4">
          <dt className="text-[15px] font-medium text-ink-soft">Nodi di un albero perfetto, il massimo</dt>
          <dd className="mt-1 text-[21px]">
            <M>{`2^{${h}+1} - 1 = \\mathbf{${full}}`}</M>
          </dd>
        </div>
      </dl>
    </ToolCard>
  )
}

/* ---------------------------- Regole del taglio e del ciclo ---------------- */
type EColor = 'none' | 'blue' | 'red'

export function MstRules() {
  const [seed, setSeed] = useState(3)
  const g: G = useMemo(() => toGraph(randomGraph(makeRng(seed), { n: 7, weighted: true, directed: false, extra: 5 })), [seed])
  const [S, setS] = useState<Set<number>>(new Set([1]))
  const [col, setCol] = useState<EColor[]>(() => g.edges.map(() => 'none'))
  const [cycle, setCycle] = useState<number[] | null>(null)
  const [note, setNote] = useState('Tocca i vertici per costruire l’insieme S del taglio, poi colora di blu l’arco leggero.')
  const reset = (s = seed) => {
    setSeed(s)
    setS(new Set([1]))
    setCycle(null)
    setNote('Tocca i vertici per costruire l’insieme S del taglio, poi colora di blu l’arco leggero.')
  }
  // colori reinizializzati quando cambia il grafo
  useEffect(() => setCol(g.edges.map(() => 'none')), [g])

  const crossing = g.edges.map((_e, i) => i).filter((i) => S.has(g.edges[i].u) !== S.has(g.edges[i].v))
  const respects = crossing.every((i) => col[i] !== 'blue')
  const candidates = crossing.filter((i) => col[i] === 'none')
  const light = candidates.length ? candidates.reduce((b, i) => (g.edges[i].w < g.edges[b].w ? i : b), candidates[0]) : -1
  const blues = col.filter((c) => c === 'blue').length
  const done = blues === g.n - 1

  const applyCut = () => {
    if (!respects) {
      setNote('Nessun arco blu può attraversare il taglio. Prova a cambiare S.')
      bus.emit({ type: 'sound', kind: 'ko' })
      return
    }
    if (light < 0) {
      setNote('Nessun arco non colorato attraversa questo taglio.')
      return
    }
    const e = g.edges[light]
    setCol((c) => c.map((x, i) => (i === light ? 'blue' : x)))
    setNote(`{${e.u}, ${e.v}} di peso ${e.w} è il più leggero che attraversa il taglio, quindi diventa blu.`)
    bus.emit({ type: 'sound', kind: 'ok' })
    if (blues + 1 === g.n - 1) celebrate(null, 1)
  }
  const applyCycle = () => {
    // cerca un ciclo semplice fatto di archi non rossi che contenga almeno un arco non colorato
    const usable = g.edges.map((_, i) => i).filter((i) => col[i] !== 'red')
    for (const start of usable.filter((i) => col[i] === 'none')) {
      const { u, v } = g.edges[start]
      // cammino da u a v senza usare start (BFS sugli archi non rossi)
      const prev = new Map<number, [number, number]>()
      const q = [u]
      const seen = new Set([u])
      while (q.length) {
        const x = q.shift()!
        if (x === v) break
        for (const i of usable) {
          if (i === start) continue
          const e = g.edges[i]
          const y = e.u === x ? e.v : e.v === x ? e.u : -1
          if (y < 0 || seen.has(y)) continue
          seen.add(y)
          prev.set(y, [x, i])
          q.push(y)
        }
      }
      if (!seen.has(v)) continue
      const cyc = [start]
      let x = v
      while (x !== u) {
        const [p, i] = prev.get(x)!
        cyc.push(i)
        x = p
      }
      const unc = cyc.filter((i) => col[i] === 'none')
      const heavy = unc.reduce((b, i) => (g.edges[i].w > g.edges[b].w ? i : b), unc[0])
      setCycle(cyc)
      setCol((c) => c.map((xx, i) => (i === heavy ? 'red' : xx)))
      const e = g.edges[heavy]
      setNote(`Nel ciclo evidenziato l’arco non colorato più pesante è {${e.u}, ${e.v}} (peso ${e.w}), quindi diventa rosso.`)
      bus.emit({ type: 'sound', kind: 'tick' })
      return
    }
    setNote('Non ci sono più cicli con archi non colorati.')
  }

  const edgeTones: Record<number, Tone> = {}
  g.edges.forEach((_, i) => {
    if (col[i] === 'blue') edgeTones[i] = 'path'
    else if (col[i] === 'red') edgeTones[i] = 'muted'
    else if (cycle?.includes(i)) edgeTones[i] = 'active'
    else if (i === light && respects) edgeTones[i] = 'swap'
    else if (crossing.includes(i)) edgeTones[i] = 'frontier'
  })
  const nodeTones: Record<number, Tone> = {}
  for (let v = 1; v <= g.n; v++) nodeTones[v] = S.has(v) ? 'pivot' : 'idle'
  const view = graphView(g, { nodeTones, edgeTones })
  const total = g.edges.reduce((s, e, i) => s + (col[i] === 'blue' ? e.w : 0), 0)

  return (
    <ToolCard title="Regola del taglio e regola del ciclo" sub="Colora di blu l’arco leggero di un taglio che nessun arco blu attraversa, oppure di rosso l’arco più pesante di un ciclo senza archi rossi. Quando gli archi blu sono n − 1 hai un MST.">
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div className="rounded-2xl border-[1.5px] border-dashed border-rule bg-paper/50 p-2">
          <PickCtx.Provider
            value={{
              enabled: true,
              target: 'node',
              onPick: (id) => {
                const v = Number(id.slice(1))
                setCycle(null)
                setS((s) => {
                  const n = new Set(s)
                  if (n.has(v)) n.delete(v)
                  else n.add(v)
                  return n
                })
              },
            }}
          >
            <GraphRender v={view} />
          </PickCtx.Provider>
        </div>
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap gap-2">
            <button onClick={applyCut} disabled={done} className="btn btn-blue btn-sm">
              <Scissors size={15} /> Regola del taglio
            </button>
            <button onClick={applyCycle} disabled={done} className="btn btn-sm btn-pink">
              <Eraser size={15} /> Regola del ciclo
            </button>
            <button onClick={() => reset(seed + 1)} className="btn btn-sm">
              <Shuffle size={15} /> Nuovo grafo
            </button>
          </div>
          <p className="rounded-xl border-[1.5px] border-line bg-white px-3 py-2 text-sm font-medium" aria-live="polite">
            {done ? (
              <span className="inline-flex items-center gap-1 font-semibold text-green-deep">
                <Sparkles size={16} /> Ecco l’MST, con {g.n - 1} archi blu, peso totale {total}.
              </span>
            ) : (
              note
            )}
          </p>
          <ul className="space-y-1.5 text-[14.5px] font-medium text-ink-soft">
            <li className="flex items-center gap-2"><span className="h-3 w-3 rounded-full border-[1.5px] border-line bg-violet" /> vertice in S</li>
            <li className="flex items-center gap-2"><span className="h-1 w-5 rounded bg-orange" /> arco che attraversa il taglio</li>
            <li className="flex items-center gap-2"><span className="h-1 w-5 rounded bg-pink" /> arco leggero del taglio</li>
            <li className="flex items-center gap-2"><span className="h-1 w-5 rounded bg-blue" /> blu, è nell’MST ({blues}/{g.n - 1})</li>
            <li className="flex items-center gap-2"><span className="h-1 w-5 rounded border border-dashed border-lead" /> rosso: scartato</li>
          </ul>
          {!respects && <p className="rounded-lg bg-red-soft px-2 py-1 text-[14.5px] font-semibold text-red">Un arco blu attraversa questo taglio, quindi il taglio non va bene.</p>}
        </div>
      </div>
    </ToolCard>
  )
}

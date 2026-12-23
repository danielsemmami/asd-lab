import { forceCenter, forceCollide, forceLink, forceManyBody, forceSimulation, type SimulationNodeDatum } from 'd3-force'
import { motion } from 'framer-motion'
import { Minus, Network, Plus, Shuffle, Sparkles, Trash2, Wand2 } from 'lucide-react'
import { useEffect, useMemo, useRef, useState, type PointerEvent as RPE } from 'react'
import { algoById } from '../content/chapters'
import { edgesToString, parseEdges, randomGraph } from '../algorithms/graphs'
import { useProgress } from '../../../lib/progress'
import { makeRng } from '../../../lib/rng'
import { Player, type Mode } from '../../../viz/Player'

type E = { u: number; v: number; w: number }
const ALGOS = ['bfs', 'dfs', 'cc', 'kruskal', 'prim', 'dijkstra', 'bellman-ford', 'floyd-warshall']
const MAXN = 10

const EXAMPLE = {
  pos: [[12, 50], [35, 18], [35, 82], [62, 18], [62, 82], [88, 30], [88, 75]] as [number, number][],
  edges: parseEdges('1-2:4 1-3:2 2-3:5 2-4:10 3-5:3 4-5:4 4-6:11 5-7:6 6-7:1 5-6:8', 7),
}

export function GraphLab() {
  const { flag } = useProgress()
  const [pos, setPos] = useState<[number, number][]>(EXAMPLE.pos)
  const [edges, setEdges] = useState<E[]>(EXAMPLE.edges)
  const [directed, setDirected] = useState(false)
  const [sel, setSel] = useState<number | null>(null) // vertice selezionato (1-based)
  const [selEdge, setSelEdge] = useState<number | null>(null)
  const [nextW, setNextW] = useState(5)
  const [algoId, setAlgoId] = useState('dijkstra')
  const [source, setSource] = useState(1)
  const [mode, setMode] = useState<Mode>('watch')
  const [run, setRun] = useState(0) // 0 = in modifica
  const [edgeText, setEdgeText] = useState('')
  const svgRef = useRef<SVGSVGElement>(null)
  const drag = useRef<{ i: number; moved: boolean; sx: number; sy: number } | null>(null)

  const n = pos.length
  const algo = algoById[algoId]
  const allowsDirected = algo.fields.some((f) => f.key === 'directed')
  const weighted = algo.fields.some((f) => f.key === 'edges' && /peso/.test(f.label))
  const needsSource = algo.fields.some((f) => f.key === 's')
  const effDirected = directed && allowsDirected

  useEffect(() => setEdgeText(edgesToString(edges, true)), [edges])
  useEffect(() => {
    if (source > n) setSource(1)
  }, [n, source])

  const toSvg = (e: { clientX: number; clientY: number }) => {
    const svg = svgRef.current!
    const pt = svg.createSVGPoint()
    pt.x = e.clientX
    pt.y = e.clientY
    const p = pt.matrixTransform(svg.getScreenCTM()!.inverse())
    return [Math.max(5, Math.min(95, p.x)), Math.max(5, Math.min(95, p.y))] as [number, number]
  }

  const edit = () => setRun(0)

  const onBg = (e: RPE<SVGSVGElement>) => {
    if (e.target !== e.currentTarget && !(e.target as Element).classList.contains('bg')) return
    setSelEdge(null)
    if (sel !== null) {
      setSel(null)
      return
    }
    if (n >= MAXN) return
    edit()
    setPos((p) => [...p, toSvg(e)])
  }

  const onNodeDown = (e: RPE, i: number) => {
    e.stopPropagation()
    ;(e.target as Element).setPointerCapture?.(e.pointerId)
    drag.current = { i, moved: false, sx: e.clientX, sy: e.clientY }
  }
  const onMove = (e: RPE) => {
    const d = drag.current
    if (!d) return
    if (Math.hypot(e.clientX - d.sx, e.clientY - d.sy) > 4) d.moved = true
    if (d.moved) {
      const p = toSvg(e)
      setPos((ps) => ps.map((q, k) => (k === d.i ? p : q)))
    }
  }
  const onUp = () => {
    const d = drag.current
    drag.current = null
    if (!d || d.moved) return
    const v = d.i + 1
    if (sel === null) setSel(v)
    else if (sel === v) setSel(null)
    else {
      const exists = edges.findIndex((x) => (x.u === sel && x.v === v) || (!effDirected && x.u === v && x.v === sel))
      if (exists >= 0) setSelEdge(exists)
      else {
        edit()
        setEdges((es) => [...es, { u: sel, v, w: nextW }])
      }
      setSel(null)
    }
  }

  const removeNode = (v: number) => {
    edit()
    setPos((p) => p.filter((_, k) => k !== v - 1))
    setEdges((es) => es.filter((x) => x.u !== v && x.v !== v).map((x) => ({ ...x, u: x.u > v ? x.u - 1 : x.u, v: x.v > v ? x.v - 1 : x.v })))
    setSel(null)
  }
  const setW = (i: number, w: number) => {
    edit()
    setEdges((es) => es.map((x, k) => (k === i ? { ...x, w } : x)))
  }

  const layout = () => {
    type Nd = SimulationNodeDatum & { i: number }
    const nodes: Nd[] = pos.map((p, i) => ({ i, x: p[0], y: p[1] }))
    const links = edges.map((e) => ({ source: e.u - 1, target: e.v - 1 }))
    const sim = forceSimulation(nodes)
      .force('link', forceLink(links).distance(30).strength(0.7))
      .force('charge', forceManyBody().strength(-160))
      .force('center', forceCenter(50, 50))
      .force('collide', forceCollide(9))
      .stop()
    for (let k = 0; k < 300; k++) sim.tick()
    const xs = nodes.map((d) => d.x!)
    const ys = nodes.map((d) => d.y!)
    const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)]
    const s = Math.min(80 / Math.max(1, x1 - x0), 80 / Math.max(1, y1 - y0), 2.5)
    setPos(nodes.map((d) => [50 + (d.x! - (x0 + x1) / 2) * s, 50 + (d.y! - (y0 + y1) / 2) * s] as [number, number]))
  }

  const randomize = () => {
    const r = makeRng()
    const inp = randomGraph(r, { n: r.int(6, 8), weighted: true, directed, extra: 3 })
    edit()
    setPos(inp.pos as [number, number][])
    setEdges(parseEdges(String(inp.edges), Number(inp.n)))
    setSel(null)
    setSelEdge(null)
  }

  const input = useMemo(() => ({ n, edges: edgesToString(edges, weighted), directed: effDirected ? 'yes' : 'no', s: source, pos }), [n, edges, weighted, effDirected, source, pos])
  const frames = useMemo(() => (run ? algo.run(input) : []), [run, algo, input])
  const pseudo = typeof algo.pseudo === 'function' ? algo.pseudo(input) : algo.pseudo

  const go = (m: Mode) => {
    if (n < 2) return
    setMode(m)
    setRun((x) => x + 1)
    flag('lab:grafi')
  }

  const R = 4.8
  const pairs = new Set(edges.map((e) => `${e.u}>${e.v}`))
  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
      <div className="min-w-0">
        {run ? (
          <div>
            <button onClick={edit} className="btn btn-sm mb-3">
              <Network size={15} /> Torna a modificare il grafo
            </button>
            <Player key={run} frames={frames} pseudo={pseudo} mode={mode} />
          </div>
        ) : (
          <div className="paper overflow-hidden">
            <div className="flex flex-wrap items-center gap-2 border-b border-line bg-teal-soft px-4 py-2 text-sm font-medium">
              <span>{sel !== null ? `Hai scelto il vertice ${sel}. Tocca un altro vertice per collegarli (peso ${nextW}).` : n >= MAXN ? 'Si arriva a 10 vertici. Tocca due vertici per collegarli.' : 'Tocca il foglio per aggiungere un vertice, poi tocca due vertici per collegarli. Trascinandoli li sposti.'}</span>
            </div>
            <svg ref={svgRef} viewBox="0 0 100 100" className="block w-full touch-none select-none bg-[radial-gradient(#cdc8e6_0.6px,transparent_0.6px)] [background-size:16px_16px]" style={{ maxHeight: 560 }} onPointerDown={onBg} onPointerMove={onMove} onPointerUp={onUp} role="application" aria-label="Editor del grafo">
              <rect className="bg" x={0} y={0} width={100} height={100} fill="transparent" />
              <defs>
                <marker id="ed-arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="4" markerHeight="4" orient="auto-start-reverse">
                  <path d="M0,0 L10,5 L0,10 z" fill="#15213a" />
                </marker>
              </defs>
              {edges.map((e, i) => {
                const a = pos[e.u - 1]
                const b = pos[e.v - 1]
                if (!a || !b) return null
                const dx = b[0] - a[0]
                const dy = b[1] - a[1]
                const L = Math.hypot(dx, dy) || 1
                const ux = dx / L
                const uy = dy / L
                const off = effDirected && pairs.has(`${e.v}>${e.u}`) ? 2 : 0
                const nx = -uy * off
                const ny = ux * off
                const x1 = a[0] + ux * R + nx
                const y1 = a[1] + uy * R + ny
                const x2 = b[0] - ux * (R + (effDirected ? 1 : 0)) + nx
                const y2 = b[1] - uy * (R + (effDirected ? 1 : 0)) + ny
                const on = selEdge === i
                return (
                  <g
                    key={i}
                    onPointerDown={(ev) => {
                      ev.stopPropagation()
                      setSelEdge(i)
                      setSel(null)
                    }}
                    className="cursor-pointer"
                  >
                    <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="transparent" strokeWidth={5} />
                    <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={on ? '#ee829c' : '#15213a'} strokeWidth={on ? 1.4 : 0.8} markerEnd={effDirected ? 'url(#ed-arr)' : undefined} />
                    {weighted && (
                      <g transform={`translate(${(x1 + x2) / 2 + nx * 1.4} ${(y1 + y2) / 2 + ny * 1.4})`}>
                        <rect x={-3.4} y={-2.6} width={6.8} height={5.2} rx={1.4} fill={on ? '#ee829c' : '#f7bf3c'} stroke="#15213a" strokeWidth={0.5} />
                        <text textAnchor="middle" dy="1.15" fontSize={3.3} fontWeight={600} fill="#15213a" style={{ fontFamily: "'Atkinson Hyperlegible Next Variable'" }}>
                          {e.w}
                        </text>
                      </g>
                    )}
                  </g>
                )
              })}
              {pos.map((p, i) => {
                const v = i + 1
                const on = sel === v
                const isS = needsSource && source === v
                return (
                  <motion.g key={i} initial={{ scale: 0 }} animate={{ scale: 1 }} onPointerDown={(e) => onNodeDown(e, i)} className="cursor-grab active:cursor-grabbing">
                    <circle cx={p[0] + 0.8} cy={p[1] + 0.8} r={R} fill={on ? '#ee829c' : '#4fc0b5'} />
                    <circle cx={p[0]} cy={p[1]} r={R} fill={on ? '#fbe6eb' : isS ? '#f7bf3c' : 'white'} stroke="#15213a" strokeWidth={0.8} />
                    <text x={p[0]} y={p[1]} dy="1.3" textAnchor="middle" fontSize={3.8} fontWeight={600} fill="#15213a" style={{ fontFamily: "'Literata Variable'", pointerEvents: 'none' }}>
                      {v}
                    </text>
                  </motion.g>
                )
              })}
            </svg>
          </div>
        )}
      </div>

      <aside className="flex flex-col gap-4" aria-label="Controlli dell'editor">
        <div className="paper-flat p-4">
          <h3 className="font-display text-lg font-semibold">Grafo</h3>
          <div className="mt-2 flex flex-wrap gap-2">
            <button onClick={randomize} className="btn btn-sm btn-violet">
              <Shuffle size={14} /> Casuale
            </button>
            <button onClick={layout} className="btn btn-sm" disabled={n < 2}>
              <Wand2 size={14} /> Disponi
            </button>
            <button
              onClick={() => {
                edit()
                setPos(EXAMPLE.pos)
                setEdges(EXAMPLE.edges)
              }}
              className="btn btn-sm"
            >
              Esempio
            </button>
            <button
              onClick={() => {
                edit()
                setPos([])
                setEdges([])
                setSel(null)
              }}
              className="btn btn-sm"
            >
              <Trash2 size={14} /> Svuota
            </button>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-3 text-sm font-medium">
            <label className="inline-flex items-center gap-2">
              <input type="checkbox" checked={directed} onChange={(e) => (edit(), setDirected(e.target.checked))} /> orientato
            </label>
            <label className="inline-flex items-center gap-2">
              peso nuovi archi
              <input type="number" value={nextW} onChange={(e) => setNextW(Number(e.target.value) || 0)} className="field w-16 !py-1 font-mono" />
            </label>
          </div>
          {sel !== null && (
            <button onClick={() => removeNode(sel)} className="btn btn-sm mt-3 !bg-red-soft">
              <Trash2 size={14} /> Elimina il vertice {sel}
            </button>
          )}
          {selEdge !== null && edges[selEdge] && (
            <div className="mt-3 flex flex-wrap items-center gap-2 rounded-xl border-[1.5px] border-pink bg-pink-soft p-2 text-sm font-semibold">
              Arco {edges[selEdge].u}–{edges[selEdge].v}
              <button className="btn btn-sm !px-2" onClick={() => setW(selEdge, edges[selEdge].w - 1)} aria-label="Diminuisci il peso">
                <Minus size={14} />
              </button>
              <span className="w-7 text-center font-mono">{edges[selEdge].w}</span>
              <button className="btn btn-sm !px-2" onClick={() => setW(selEdge, edges[selEdge].w + 1)} aria-label="Aumenta il peso">
                <Plus size={14} />
              </button>
              <button
                className="btn btn-sm !px-2"
                onClick={() => {
                  edit()
                  setEdges((es) => es.filter((_, k) => k !== selEdge))
                  setSelEdge(null)
                }}
                aria-label="Elimina l'arco"
              >
                <Trash2 size={14} />
              </button>
            </div>
          )}
          <label className="mt-3 block text-xs font-semibold text-ink-soft">
            Oppure scrivi gli archi, nella forma u-v:peso
            <textarea
              value={edgeText}
              onChange={(e) => setEdgeText(e.target.value)}
              onBlur={() => {
                edit()
                setEdges(parseEdges(edgeText, n))
              }}
              rows={2}
              className="field mt-1 w-full font-mono text-sm"
            />
          </label>
        </div>

        <div className="paper-flat p-4">
          <h3 className="font-display text-lg font-semibold">Algoritmo</h3>
          <div className="mt-2 flex flex-wrap gap-1.5" role="radiogroup" aria-label="Algoritmo da eseguire">
            {ALGOS.map((id) => (
              <button key={id} role="radio" aria-checked={algoId === id} aria-pressed={algoId === id} onClick={() => (edit(), setAlgoId(id))} className="chip" style={{ ['--chip' as string]: '#4fc0b5', ...(algoId === id ? { background: '#4fc0b5', color: '#15213a' } : {}) }}>
                {algoById[id].name.replace(/\s*\(.*\)/, '')}
              </button>
            ))}
          </div>
          {needsSource && (
            <label className="mt-3 flex items-center gap-2 text-sm font-medium">
              sorgente
              <select value={source} onChange={(e) => (edit(), setSource(Number(e.target.value)))} className="field !py-1">
                {pos.map((_, i) => (
                  <option key={i} value={i + 1}>
                    {i + 1}
                  </option>
                ))}
              </select>
            </label>
          )}
          {directed && !allowsDirected && <p className="mt-2 rounded-lg bg-yellow-soft p-2 text-xs font-medium">{algo.name} lavora su grafi non orientati, quindi non terrà conto delle frecce.</p>}
          {algoId === 'dijkstra' && edges.some((e) => e.w < 0) && <p className="mt-2 rounded-lg bg-red-soft p-2 text-xs font-medium">Con i pesi negativi Dijkstra può sbagliare. Guarda cosa succede, poi prova Bellman-Ford.</p>}
          <div className="mt-4 grid grid-cols-2 gap-2">
            <button onClick={() => go('watch')} disabled={n < 2} className="btn btn-teal !bg-teal !text-ink">
              <Sparkles size={15} /> Guarda
            </button>
            <button onClick={() => go('try')} disabled={n < 2} className="btn btn-pink">
              Prova tu
            </button>
          </div>
        </div>
      </aside>
    </div>
  )
}

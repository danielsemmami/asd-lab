import { motion } from 'framer-motion'
import { ArrowDown, Merge, RotateCcw } from 'lucide-react'
import { useMemo, useState } from 'react'
import { M } from '../../../components/Tex'
import { Fig, INKS, Pick, Slide, serif, serifI, useLargo } from '../../../lesson/kit'

/* --------------------------------------- il più piccolo albero di rango k */
function binom(k: number, x: number, y: number, out: { x: number; y: number; px?: number; py?: number; g: number }[], px?: number, py?: number, g = 0) {
  out.push({ x, y, px, py, g })
  // radice di rango k: figli di rango k−1, …, 0
  let cx = x
  for (let j = k - 1; j >= 0; j--) {
    const wj = 2 ** Math.max(0, j - 1)
    cx = j === k - 1 ? x : cx
    binom(j, cx, y + 1, out, x, y, j === k - 1 ? 1 : g)
    cx += wj
  }
}
export function RankTrees() {
  const [k, setK] = useState(1)
  const nodes = useMemo(() => { const o: { x: number; y: number; px?: number; py?: number; g: number }[] = []; binom(k, 0, 0, o); return o }, [k])
  const maxX = Math.max(...nodes.map((n) => n.x), 1)
  const [cornice, W] = useLargo()
  const passo = Math.min(62, (W - 44) / maxX)
  const X = (v: number) => W / 2 - (maxX * passo) / 2 + v * passo
  const Y = (v: number) => 34 + v * 52
  return (
    <Fig title="Quanti nodi servono per salire di rango?" hint="Il rango cresce solo quando si uniscono due alberi dello **stesso** rango. Quindi per salire bisogna ogni volta raddoppiare." say={`Rango $${k}$, almeno $2^${k} = ${2 ** k}$ nodi. Se i nodi sono $n$, il rango non può superare $\\log_2 n$, e nemmeno il costo di una find.`}>
      <div ref={cornice}>
      <svg viewBox={`0 0 ${W} 260`} className="w-full" role="img" aria-label={`Albero di rango ${k} con ${2 ** k} nodi`}>
        {nodes.map((n, i) => n.px !== undefined && <motion.line key={`${k}l${i}`} initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} x1={X(n.x)} y1={Y(n.y)} x2={X(n.px)} y2={Y(n.py!)} stroke={INKS.ink} strokeWidth="2.5" />)}
        {nodes.map((n, i) => <motion.circle key={`${k}c${i}`} initial={{ scale: 0.4 }} animate={{ scale: 1 }} cx={X(n.x)} cy={Y(n.y)} r="15" fill={i === 0 ? '#f7bf3c' : n.g ? 'var(--accent)' : 'var(--accent-soft)'} stroke={INKS.ink} strokeWidth="2.5" />)}
        <text x={X(0)} y={Y(0)} dy="0.34em" textAnchor="middle" fontSize="16" fontWeight="600" fill={INKS.ink} style={serif}>{k}</text>
      </svg>
      </div>
      <div className="flex flex-wrap gap-3">
        <button className="btn btn-sm btn-ink" disabled={k >= 4} onClick={() => setK(k + 1)}><Merge size={15} /> Unisci con una copia</button>
        <button className="btn btn-sm" onClick={() => setK(0)}><RotateCcw size={14} /> Un nodo solo</button>
      </div>
    </Fig>
  )
}

/* ------------------------------------------------ greedy contro ottimo */
const SETS = [[4, 3, 1], [10, 5, 2, 1], [6, 5, 4, 3], [10, 5, 2]]
export function Coins() {
  const [s, setS] = useState(0)
  const [R, setR] = useState(6)
  const T = SETS[s]
  const greedy: number[] = []
  let left = R
  for (const t of T) while (t <= left) { greedy.push(t); left -= t }
  const best: (number[] | null)[] = [[]]
  for (let l = 1; l <= R; l++) {
    let b: number[] | null = null
    for (const t of T) if (t <= l && best[l - t] && (!b || best[l - t]!.length + 1 < b.length)) b = [t, ...best[l - t]!]
    best.push(b)
  }
  const opt = best[R]
  const say = !opt ? `Con questi tagli $${R}$ non si può comporre, quindi $m(${R}) = \\infty$.` : left ? `Il greedy si blocca e lascia fuori $${left}$, eppure una soluzione esiste.` : greedy.length > opt.length ? `Il greedy usa $${greedy.length}$ pezzi, l’ottimo è $${opt.length}$, quindi questo sistema non è canonico.` : `Qui il greedy arriva all’ottimo, ma un caso favorevole non dimostra niente. Prova altri valori.`
  const Row = ({ name, v, rest }: { name: string; v: number[] | null; rest?: number }) => (
    <div>
      <p className="flex justify-between gap-4 text-[15.5px] font-semibold"><span>{name}</span><span className="shrink-0">{v && !rest ? `${v.length} ${v.length === 1 ? 'pezzo' : 'pezzi'}` : 'nessuna soluzione'}</span></p>
      <div className="mt-1 flex h-12 overflow-hidden rounded-lg border-[1.5px] border-line bg-paper">
        {(v ?? []).map((c, i) => <motion.span key={`${i}-${c}`} initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }} className="grid place-items-center border-r border-line text-[18px] font-semibold" style={{ width: `${(c / R) * 100}%`, background: `color-mix(in srgb, var(--accent) ${25 + (75 * c) / T[0]}%, white)`, ...serif }}>{c}</motion.span>)}
        {!!rest && <span className="hatch grid flex-1 place-items-center text-red">{rest}</span>}
      </div>
    </div>
  )
  return (
    <Fig title="La scelta golosa contro la tabella" say={say}>
      <div className="flex flex-wrap items-end gap-x-6 gap-y-3">
        <Pick label="Tagli disponibili" value={s} onChange={setS} options={SETS.map((x, i) => ({ id: i, label: `$${x.join(', ')}$` }))} />
        <Slide label="Quantità da comporre" value={R} min={1} max={24} onChange={setR} />
      </div>
      <div className="mt-4 flex flex-col gap-3">
        <Row name="Il greedy prende sempre il taglio più grande" v={greedy} rest={left} />
        <Row name="Programmazione dinamica" v={opt} />
      </div>
    </Fig>
  )
}

/* ------------------------------------------------------- onde della BFS */
const WV: [number, number][] = [[70, 150], [180, 60], [180, 235], [300, 150], [300, 40], [420, 85], [420, 225], [530, 150], [540, 40]]
const WE: [number, number][] = [[0, 1], [0, 2], [1, 3], [2, 3], [1, 4], [3, 5], [3, 6], [4, 5], [5, 7], [6, 7], [5, 8]]
export function Waves() {
  const [s, setS] = useState(0)
  const [k, setK] = useState(1)
  const dist = useMemo(() => {
    const d = Array(9).fill(Infinity)
    d[s] = 0
    const Q = [s]
    while (Q.length) { const u = Q.shift()!; for (const [a, b] of WE) { const v = a === u ? b : b === u ? a : -1; if (v >= 0 && d[v] === Infinity) { d[v] = d[u] + 1; Q.push(v) } } }
    return d as number[]
  }, [s])
  const max = Math.max(...dist)
  const kk = Math.min(k, max)
  const [cornice, W] = useLargo()
  const q = W / 600
  const R = W < 460 ? 18 : 22
  const front = dist.map((d, i) => (d === kk ? 'ABCDEFGHI'[i] : '')).filter(Boolean)
  return (
    <Fig title="La BFS è un’onda" hint="Tocca un vertice per farlo diventare la sorgente, poi allarga l’onda di un arco alla volta." say={`A distanza $${kk}$ da ${'ABCDEFGHI'[s]} ${front.length === 1 ? 'c’è' : 'ci sono'} ${front.join(', ')}. ${kk === max ? 'Tutto il grafo è stato raggiunto.' : 'La coda contiene al massimo due strati consecutivi.'}`}>
      <div ref={cornice}>
      <svg viewBox={`0 0 ${W} 285`} className="w-full" role="group" aria-label="Grafo con la distanza di ogni vertice dalla sorgente">
        {WE.map(([a, b]) => { const on = Math.max(dist[a], dist[b]) <= kk && dist[a] !== dist[b]; return <line key={`${a}${b}`} x1={WV[a][0] * q} y1={WV[a][1]} x2={WV[b][0] * q} y2={WV[b][1]} stroke={on ? INKS.ink : INKS.rule} strokeWidth={on ? 4 : 2.5} /> })}
        {WV.map(([x0, y], i) => { const x = x0 * q; const on = dist[i] <= kk; return (
          <g key={i} onClick={() => { setS(i); setK(1) }} className="cursor-pointer">
            {dist[i] === kk && <motion.circle cx={x} cy={y} initial={{ r: R, opacity: 0.8 }} animate={{ r: 40, opacity: 0 }} transition={{ duration: 0.9 }} fill="none" stroke="var(--accent)" strokeWidth="5" key={`${s}-${kk}`} />}
            <g role="button" tabIndex={0} aria-label={`Vertice ${'ABCDEFGHI'[i]}, distanza ${dist[i]}`} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setS(i); setK(1) } }}>
            <motion.circle cx={x} cy={y} r={R} initial={false} animate={{ fill: i === s ? '#f7bf3c' : '#ffffff' }} stroke={INKS.ink} strokeWidth="2.5" />
            {on && i !== s && <motion.circle cx={x} cy={y} initial={{ r: 4 }} animate={{ r: R - 1 }} fill={`color-mix(in srgb, var(--accent) ${100 - (dist[i] - 1) * 24}%, white)`} />}
            <text x={x} y={y} dy="0.34em" textAnchor="middle" fontSize="18" fontWeight="700" fill={INKS.ink} style={serif}>{'ABCDEFGHI'[i]}</text>
            </g>
            {on && <text aria-hidden x={x + R + 1} y={y - R + 2} fontSize="18" fontWeight="600" fill={INKS.ink} stroke="#fff" strokeWidth="5" paintOrder="stroke">{dist[i]}</text>}
          </g>) })}
      </svg>
      </div>
      <Slide label="Archi percorsi" value={kk} min={0} max={max} onChange={setK} />
    </Fig>
  )
}

/* -------------------------------------------------------- rilassamento */
export function Relax() {
  const [du, setDu] = useState(5)
  const [w, setW] = useState(2)
  const [dv, setDv] = useState(9)
  const better = du + w < dv
  const [cornice, W] = useLargo()
  const q = W / 600
  const R = W < 460 ? 21 : 25
  return (
    <Fig title="Rilassare un arco" hint="È l’unica operazione che Bellman-Ford e Dijkstra fanno sulle distanze, cioè chiedersi se passare da $u$ conviene." say={better ? `$${du} ${w < 0 ? '-' : '+'} ${Math.abs(w)} = ${du + w} < ${dv}$, quindi passando da $u$ si arriva prima.` : `$${du} ${w < 0 ? '-' : '+'} ${Math.abs(w)} = ${du + w} \\ge ${dv}$, quindi la stima di $v$ resta com’è.`}>
      <div ref={cornice}>
      <svg viewBox={`0 0 ${W} 170`} className="w-full" role="img" aria-label={`Arco da u a v di peso ${w}`}>
        <defs><marker id="rx-a" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="17" markerHeight="17" markerUnits="userSpaceOnUse" orient="auto"><path d="M0 0L10 5L0 10z" fill={INKS.ink} /></marker></defs>
        <path d={`M${50 * q} 66 C${120 * q} 12 ${480 * q} 12 ${536 * q} 60`} fill="none" stroke={INKS.lead} strokeWidth="3" strokeDasharray="4 7" />
        <text x={W / 2} y="15" textAnchor="middle" fontSize="16" fill={INKS.lead} fontWeight="600">strada nota finora, {dv}</text>
        <path d={`M${42 * q + R} 86 L${222 * q - R - 3} 104`} stroke={INKS.lead} strokeWidth="3" strokeDasharray="4 7" />
        <motion.line x1={222 * q + R + 3} y1="109" x2={542 * q - R - 5} y2="92" stroke={better ? INKS.ink : INKS.rule} animate={{ strokeWidth: better ? 6 : 3 }} markerEnd="url(#rx-a)" />
        <text x={382 * q} y="134" textAnchor="middle" fontSize="22" fontWeight="700" fill={INKS.d} style={serif}>{w}</text>
        {([['s', Math.max(R + 2, 42 * q), 85, 0], ['u', 222 * q, 108, du], ['v', Math.min(W - 30, 542 * q), 88, dv]] as const).map(([n, x, y, d]) => (
          <g key={n}>
            <circle cx={x} cy={y} r={R} fill={n === 's' ? '#f7bf3c' : 'var(--accent-soft)'} stroke={INKS.ink} strokeWidth="2.5" />
            <text x={x} y={y} dy="0.3em" textAnchor="middle" fontSize="21" fontWeight="600" fill={INKS.ink} style={serifI}>{n}</text>
            <text x={x} y={Number(y) + 48} textAnchor="middle" fontSize="18" fontWeight="600" fill={INKS.ink}>D = {d}</text>
          </g>
        ))}
      </svg>
      </div>
      <div className="flex flex-wrap gap-x-6 gap-y-2">
        <Slide label="$D[u]$" value={du} min={0} max={12} onChange={setDu} />
        <Slide label="$w(u,v)$" value={w} min={-3} max={8} onChange={setW} />
        <Slide label="$D[v]$" value={dv} min={0} max={16} onChange={setDv} />
      </div>
      <button className="btn btn-sm btn-ink mt-3" disabled={!better} onClick={() => setDv(du + w)}>
        <ArrowDown size={15} /> Rilassa, <M>{`D[v] = ${du + w}`}</M>
      </button>
    </Fig>
  )
}

/* ------------------------------------------- intervalli della DFS */
const DV: Record<string, [number, number]> = { A: [70, 60], B: [180, 40], C: [300, 60], D: [110, 170], E: [230, 170], F: [410, 50], G: [500, 140], H: [380, 170] }
const DE: [string, string][] = [['A', 'B'], ['A', 'D'], ['B', 'C'], ['B', 'E'], ['C', 'E'], ['D', 'E'], ['E', 'A'], ['F', 'G'], ['G', 'H'], ['F', 'H'], ['H', 'C']]
const DT_: Record<string, { dt: number; ft: number; dep: number; par?: string }> = {}
;(() => {
  let t = 0
  const visit = (u: string, dep: number, par?: string) => {
    DT_[u] = { dt: ++t, ft: 0, dep, par }
    for (const [a, b] of DE) if (a === u && !DT_[b]) visit(b, dep + 1, u)
    DT_[u].ft = ++t
  }
  for (const u of Object.keys(DV)) if (!DT_[u]) visit(u, 0)
})()
const DN = Object.keys(DV)
export function Brackets() {
  const [sel, setSel] = useState<string[]>(['B', 'E'])
  const tap = (k: string) => setSel((s) => (s.includes(k) ? s.filter((x) => x !== k) : [...s, k].slice(-2)))
  const [a, b] = [...sel].sort((x, y) => DT_[x].dt - DT_[y].dt)
  const [cornice, W] = useLargo()
  const q = W / 600
  const R = W < 460 ? 17 : 20
  const bordo = Math.min(11, ((W - 44) / 15) * 0.42)
  const X = (t: number) => 22 + ((t - 1) / 15) * (W - 44)
  const iv = (k: string) => `[${DT_[k].dt}, ${DT_[k].ft}]`
  const arc = a && b ? DE.find(([u, v]) => (u === a && v === b) || (u === b && v === a)) : undefined
  let say = 'Scegli due vertici per confrontare i loro intervalli.'
  if (a && b) {
    const inside = DT_[b].ft < DT_[a].ft
    say = inside ? `$${iv(b)} \\subset ${iv(a)}$, quindi ${b} è discendente di ${a}.` : `$${iv(a)}$ e $${iv(b)}$ sono disgiunti, quindi nessuno dei due discende dall’altro.`
    if (arc) {
      const [u, v] = arc
      const tree = DT_[v].par === u
      const kind = tree ? 'dell’albero' : DT_[v].dt < DT_[u].dt && DT_[u].ft < DT_[v].ft ? 'all’indietro, quindi c’è un ciclo' : DT_[u].dt < DT_[v].dt ? 'in avanti' : 'di attraversamento'
      say += ` L’arco (${u}, ${v}) è ${kind}.`
    }
  }
  const col = (k: string) => (k === a ? '#f7bf3c' : k === b ? 'var(--accent)' : '#fff')
  return (
    <Fig title="Ogni vertice è una parentesi" hint="In alto il grafo, con l’albero della DFS più spesso. In basso ogni vertice dura da $dt$ a $ft$. Tocca due vertici." say={say}>
      <div ref={cornice}>
      <svg viewBox={`0 0 ${W} 220`} className="w-full" role="group" aria-label="Grafo orientato con otto vertici">
        <defs>
          {['ink', 'rule'].map((c) => <marker key={c} id={`br-${c}`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" markerUnits="userSpaceOnUse" orient="auto"><path d="M0 0L10 5L0 10z" fill={c === 'ink' ? INKS.ink : INKS.lead} /></marker>)}
        </defs>
        {DE.map(([u, v]) => {
          const [x1, y1] = [DV[u][0] * q, DV[u][1]], [x2, y2] = [DV[v][0] * q, DV[v][1]]
          const L = Math.hypot(x2 - x1, y2 - y1)
          const tree = DT_[v].par === u
          const hot = arc && arc[0] === u && arc[1] === v
          return <line key={u + v} x1={x1 + ((x2 - x1) * R) / L} y1={y1 + ((y2 - y1) * R) / L} x2={x2 - ((x2 - x1) * (R + 3)) / L} y2={y2 - ((y2 - y1) * (R + 3)) / L} stroke={hot ? INKS.b : tree ? INKS.ink : INKS.lead} strokeWidth={hot ? 5 : tree ? 4 : 2} strokeDasharray={tree ? undefined : '6 5'} markerEnd={`url(#br-${tree ? 'ink' : 'rule'})`} />
        })}
        {DN.map((k) => (
          <g key={k} role="button" tabIndex={0} aria-pressed={sel.includes(k)} aria-label={`Vertice ${k}, scoperto a ${DT_[k].dt}, finito a ${DT_[k].ft}`} className="cursor-pointer" onClick={() => tap(k)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tap(k) } }}>
            <circle cx={DV[k][0] * q} cy={DV[k][1]} r={R} fill={col(k)} stroke={INKS.ink} strokeWidth="2.5" />
            <text x={DV[k][0] * q} y={DV[k][1]} dy="0.34em" textAnchor="middle" fontSize={W < 460 ? 16 : 18} fontWeight="700" fill={k === b ? 'var(--on-accent)' : INKS.ink} style={serif}>{k}</text>
          </g>
        ))}
      </svg>
      </div>
      <svg viewBox={`0 0 ${W} 176`} className="w-full" aria-hidden>
        {DN.map((k) => {
          const d = DT_[k]
          const y = 8 + d.dep * 28
          return (
            <g key={k} className="cursor-pointer" onClick={() => tap(k)}>
              <rect x={X(d.dt) - bordo} y={y} width={X(d.ft) - X(d.dt) + 2 * bordo} height="24" rx="7" fill={col(k)} stroke={INKS.ink} strokeWidth="2.2" />
              <text x={X(d.dt)} y={y + 17} textAnchor="middle" fontSize="15" fontWeight="700" fill={k === b ? 'var(--on-accent)' : INKS.ink} style={serif}>{k}</text>
            </g>
          )
        })}
        {Array.from({ length: 16 }, (_, i) => <text key={i} x={X(i + 1)} y="170" textAnchor="middle" fontSize={W < 460 ? 12 : 13} fontWeight="600" fill={INKS.lead}>{i + 1}</text>)}
      </svg>
    </Fig>
  )
}

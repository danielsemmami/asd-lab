import { motion } from 'framer-motion'
import { Plus, RotateCcw, RotateCw, StepBack, StepForward } from 'lucide-react'
import { useMemo, useState } from 'react'
import { M } from '../../../components/Tex'
import { Fig, INKS, Pick, Slide, serif, serifI, useLargo } from '../../../lesson/kit'

/* ------------------------------------------- push su array dinamico */
const cost = (i: number) => (i > 1 && Number.isInteger(Math.log2(i - 1)) ? i : 1)
export function Amortized() {
  const [n, setN] = useState(6)
  const costs = Array.from({ length: n }, (_, i) => cost(i + 1))
  const tot = costs.reduce((a, b) => a + b, 0)
  const cap = n <= 1 ? 1 : 2 ** Math.ceil(Math.log2(n))
  const [cornice, W] = useLargo()
  const H = 190
  const bw = W / Math.max(24, n)
  const top = Math.max(17, ...costs)
  const y = (v: number) => H - 22 - (v / top) * (H - 40)
  return (
    <Fig title="Quanto costa davvero una push?" hint="Ogni barra è il costo di una push. Quelle alte sono i momenti in cui l’array è pieno e va copiato in uno grande il doppio." say={`${n} push sono costate $${tot}$ in tutto, cioè $${(tot / n).toFixed(2).replace('.', '{,}')}$ l’una. La media non supera mai $3$, per quante push tu faccia.`}>
      <div ref={cornice}>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={`Costi di ${n} push, media ${(tot / n).toFixed(2)}`}>
        <line x1="0" x2={W} y1={H - 22} y2={H - 22} stroke={INKS.ink} strokeWidth="2" />
        {costs.map((c, i) => (
          <motion.rect key={i} x={i * bw + bw * 0.14} width={bw * 0.72} rx={Math.min(4, bw * 0.2)} fill={c > 1 ? 'var(--accent)' : 'var(--accent-soft)'} stroke={INKS.ink} strokeWidth={bw > 9 ? 1.8 : 0.8} initial={{ height: 0, y: H - 22 }} animate={{ height: H - 22 - y(c), y: y(c) }} transition={{ type: 'spring', stiffness: 260, damping: 22 }} />
        ))}
        {costs.map((c, i) => c > 2 && bw > 7 && (
          <text key={i} x={i * bw + bw / 2} y={y(c) - 5} textAnchor="middle" fontSize="13" fontWeight="700" fill={INKS.ink} style={serif}>{c}</text>
        ))}
        <line x1="0" x2={W} y1={y(3)} y2={y(3)} stroke={INKS.b} strokeWidth="2.5" strokeDasharray="7 5" />
        <text x={W - 4} y={y(3) - 6} textAnchor="end" fontSize="14" fontWeight="700" fill={INKS.b}>3 a testa</text>
      </svg>
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-3">
        <button className="btn btn-sm btn-ink" onClick={() => setN(Math.min(129, n + 1))}><Plus size={15} /> push</button>
        <button className="btn btn-sm" onClick={() => setN(Math.min(129, n + 10))}><Plus size={15} /> 10 push</button>
        <button className="btn btn-sm" onClick={() => setN(1)}><RotateCcw size={14} /> Svuota</button>
        <span className="text-[15.5px] font-medium text-ink-soft">{n} elementi in un array da {cap}</span>
      </div>
    </Fig>
  )
}

/* ------------------------------------------- un giro, tre visite */
type TN = { k: string; x: number; y: number; l?: string; r?: string }
const TT: Record<string, TN> = {
  F: { k: 'F', x: 300, y: 48, l: 'B', r: 'G' },
  B: { k: 'B', x: 170, y: 128, l: 'A', r: 'D' },
  G: { k: 'G', x: 430, y: 128, r: 'I' },
  A: { k: 'A', x: 90, y: 214 },
  D: { k: 'D', x: 240, y: 214, l: 'C', r: 'E' },
  I: { k: 'I', x: 500, y: 214, l: 'H' },
  C: { k: 'C', x: 178, y: 296 },
  E: { k: 'E', x: 302, y: 296 },
  H: { k: 'H', x: 450, y: 296 },
}
const EV: [string, 'pre' | 'in' | 'post'][] = []
;(function tour(k?: string) {
  if (!k) return
  EV.push([k, 'pre'])
  tour(TT[k].l)
  EV.push([k, 'in'])
  tour(TT[k].r)
  EV.push([k, 'post'])
})('F')
const OFF = { pre: [-1, 0], in: [0, 1], post: [1, 0] }
const VIS = [
  { id: 'pre', name: 'Pre-ordine', where: 'a sinistra del nodo', c: INKS.a },
  { id: 'in', name: 'In-ordine', where: 'sotto il nodo', c: INKS.b },
  { id: 'post', name: 'Post-ordine', where: 'a destra del nodo', c: INKS.c },
] as const
export function Tour() {
  const [t, setT] = useState(4)
  const [cornice, W] = useLargo()
  const k = W / 600
  const [r, fuori] = W < 460 ? [17, 25] : [21, 32]
  const pt = (e: [string, 'pre' | 'in' | 'post']) => [TT[e[0]].x * k + OFF[e[1]][0] * fuori, TT[e[0]].y + OFF[e[1]][1] * fuori]
  const done = EV.slice(0, t)
  const d = done.map((e, i) => { const [x, y] = pt(e); return `${i ? 'L' : 'M'}${x} ${y}` }).join('')
  const last = done[done.length - 1]
  return (
    <Fig title="Un solo giro, tre visite" hint="La penna gira intorno all’albero tenendolo sempre alla sua sinistra. Passa da ogni nodo tre volte, e conta *quando* lo scrivi." say={t === EV.length ? 'Il giro è lo stesso per tutte e tre. L’in-ordine di un albero binario di ricerca esce già ordinato.' : undefined}>
      <div ref={cornice}>
      <svg viewBox={`0 0 ${W} 336`} className="w-full" role="img" aria-label="Giro intorno a un albero binario di nove nodi">
        {Object.values(TT).flatMap((n) => [n.l, n.r].map((c) => c && <line key={n.k + c} x1={n.x * k} y1={n.y} x2={TT[c].x * k} y2={TT[c].y} stroke={INKS.lead} strokeWidth="2.5" />))}
        <motion.path d={d} fill="none" stroke="#f7bf3c" strokeWidth="9" strokeLinejoin="round" strokeLinecap="round" />
        {Object.values(TT).map((n) => (
          <g key={n.k}>
            <circle cx={n.x * k} cy={n.y} r={r} fill="#fff" stroke={INKS.ink} strokeWidth="2.5" />
            <text x={n.x * k} y={n.y} dy="0.34em" textAnchor="middle" fontSize={W < 460 ? 17 : 19} fontWeight="700" fill={INKS.ink} style={serif}>{n.k}</text>
          </g>
        ))}
        {EV.map((e, i) => { const [x, y] = pt(e); const v = VIS.find((z) => z.id === e[1])!; return <circle key={i} cx={x} cy={y} r={i === t - 1 ? 9 : 5.5} fill={i < t ? v.c : '#fff'} stroke={v.c} strokeWidth="2.5" /> })}
      </svg>
      </div>
      <div className="flex items-center gap-3">
        <button className="btn btn-sm" aria-label="Indietro" disabled={t <= 1} onClick={() => setT(t - 1)}><StepBack size={16} /></button>
        <input type="range" aria-label="Avanzamento del giro" min={1} max={EV.length} value={t} onChange={(e) => setT(Number(e.target.value))} className="h-7 min-w-0 flex-1" />
        <button className="btn btn-sm btn-ink" aria-label="Avanti" disabled={t >= EV.length} onClick={() => setT(t + 1)}><StepForward size={16} /></button>
      </div>
      <dl className="mt-4 grid gap-1.5">
        {VIS.map((v) => (
          <div key={v.id} className="flex min-h-9 flex-wrap items-center gap-x-3">
            <dt className="w-[112px] font-semibold" style={{ color: v.c }}>{v.name}</dt>
            <dd className="flex flex-wrap gap-1.5">
              {done.filter((e) => e[1] === v.id).map((e) => (
                <motion.span key={e[0]} initial={{ scale: 0 }} animate={{ scale: 1 }} className="grid h-8 w-8 place-items-center rounded-lg text-[17px] font-semibold text-white" style={{ background: v.c, ...serif }}>{e[0]}</motion.span>
              ))}
              {(!last || !done.some((e) => e[1] === v.id)) && <span className="text-[15px] text-ink-soft">si scrive {v.where}</span>}
            </dd>
          </div>
        ))}
      </dl>
    </Fig>
  )
}

/* ------------------------------------------- altezza minima e massima */
export function Heights() {
  const [e, setE] = useState(4)
  const n = 2 ** e - 1 || 1
  const min = Math.floor(Math.log2(n))
  // AVL più sbilanciato possibile con n nodi: il massimo h tale che n_h ≤ n
  let h = 0
  for (let a = 1, b = 2; b <= n; [a, b] = [b, a + b + 1]) h++
  const rows = [
    { l: 'Albero perfetto', v: min, tex: `\\log_2(n+1) - 1 = ${min}` },
    { l: 'AVL, nel caso peggiore', v: h, tex: `h = ${h}` },
    { l: 'BST degenerato in lista', v: n - 1, tex: `n - 1 = ${(n - 1).toLocaleString('it-IT').replace(/\./g, '\\,')}` },
  ]
  const top = Math.max(...rows.map((r) => r.v), 1)
  return (
    <Fig title="Stessi nodi, altezze diverse" hint="Search, Insert e Delete costano $O(h)$. Aumenta $n$ e guarda che cosa succede ad $h$." say={n > 1000 ? `Con ${n.toLocaleString('it-IT')} chiavi una ricerca in un AVL scende al più ${h + 1} nodi. Nella lista ne può attraversare ${n.toLocaleString('it-IT')}.` : undefined}>
      <Slide label="Nodi, $n$" value={e} min={2} max={20} onChange={setE} show={n.toLocaleString('it-IT')} />
      <ul className="mt-4 flex flex-col gap-3">
        {rows.map((r, i) => (
          <li key={r.l}>
            <span className="flex flex-wrap justify-between gap-x-4 text-[15.5px] font-medium"><span>{r.l}</span><M>{r.tex}</M></span>
            <span className="mt-1 block h-6 rounded-md bg-paper">
              <motion.span className="block h-full rounded-md border-[1.5px] border-line" style={{ background: i === 2 ? 'var(--accent-2)' : 'var(--accent)', minWidth: 6 }} initial={false} animate={{ width: `${(r.v / top) * 100}%` }} transition={{ type: 'spring', stiffness: 150, damping: 22 }} />
            </span>
          </li>
        ))}
      </ul>
    </Fig>
  )
}

/* ------------------------------------------------------ rotazioni */
type P = Record<string, [number, number]>
interface Stage { p: P; e: [string, string][]; b: Record<string, string>; say: string }
const swapX = (p: P): P => Object.fromEntries(Object.entries(p).map(([k, [x, y]]) => [k, [600 - x, y]]))
const SS: Stage[] = [
  { p: { u: [360, 46], v: [230, 118], T1: [140, 210], T2: [310, 210], T3: [470, 138] }, e: [['u', 'v'], ['v', 'T1'], ['v', 'T2'], ['u', 'T3']], b: { u: '+2', v: '+1' }, say: '$T_1$ è troppo profondo, con $\\beta(u) = 2$ e $\\beta(v) \\ge 0$. È uno sbilanciamento **SS**.' },
  { p: { v: [300, 46], u: [420, 118], T1: [150, 138], T2: [340, 210], T3: [500, 210] }, e: [['v', 'u'], ['v', 'T1'], ['u', 'T2'], ['u', 'T3']], b: { u: '0', v: '0' }, say: 'Con la rotazione a **destra** su $u$, $v$ sale, $u$ scende, $T_2$ cambia padre. Da sinistra a destra l’ordine è rimasto lo stesso.' },
]
const SD: Stage[] = [
  { p: { u: [390, 40], v: [220, 104], w: [310, 168], T1: [120, 184], T2: [250, 254], T3: [370, 254], T4: [500, 124] }, e: [['u', 'v'], ['v', 'T1'], ['v', 'w'], ['w', 'T2'], ['w', 'T3'], ['u', 'T4']], b: { u: '+2', v: '−1' }, say: 'Il peso è *dentro*, sotto $w$, con $\\beta(u) = 2$ e $\\beta(v) = -1$. È uno sbilanciamento **SD**, una rotazione sola non basta.' },
  { p: { u: [390, 40], w: [260, 104], v: [160, 168], T1: [90, 254], T2: [220, 254], T3: [340, 184], T4: [500, 124] }, e: [['u', 'w'], ['w', 'v'], ['v', 'T1'], ['v', 'T2'], ['w', 'T3'], ['u', 'T4']], b: { u: '+2', w: '+1' }, say: 'Prima rotazione, a **sinistra** su $v$. Ora il peso è tutto all’esterno, come nel caso SS.' },
  { p: { w: [300, 46], v: [170, 120], u: [430, 120], T1: [100, 210], T2: [235, 210], T3: [365, 210], T4: [500, 210] }, e: [['w', 'v'], ['w', 'u'], ['v', 'T1'], ['v', 'T2'], ['u', 'T3'], ['u', 'T4']], b: { w: '0' }, say: 'Seconda rotazione, a **destra** su $u$. $w$ diventa la radice e tutto torna in equilibrio.' },
]
const flip = (S: Stage[], names: Record<string, string>, say: string[]): Stage[] => S.map((s, i) => {
  const f = (k: string) => names[k] ?? k
  return { p: Object.fromEntries(Object.entries(swapX(s.p)).map(([k, v]) => [f(k), v])), e: s.e.map(([a, b]) => [f(a), f(b)]), b: Object.fromEntries(Object.entries(s.b).map(([k, v]) => [f(k), v.startsWith('+') ? '−' + v.slice(1) : v.startsWith('−') ? '+' + v.slice(1) : v])), say: say[i] }
})
const CASES: Record<string, Stage[]> = {
  SS,
  DD: flip(SS, { T1: 'T3', T3: 'T1' }, ['$T_3$ è troppo profondo, con $\\beta(u) = -2$ e $\\beta(v) \\le 0$. È uno sbilanciamento **DD**.', 'Con la rotazione a **sinistra** su $u$, $v$ sale, $u$ scende, $T_2$ cambia padre. L’ordine da sinistra a destra è intatto.']),
  SD,
  DS: flip(SD, { T1: 'T4', T2: 'T3', T3: 'T2', T4: 'T1' }, ['Il peso è *dentro*, sotto $w$, con $\\beta(u) = -2$ e $\\beta(v) = 1$. È uno sbilanciamento **DS**.', 'Prima rotazione, a **destra** su $v$. Ora il peso è all’esterno, come nel caso DD.', 'Seconda rotazione, a **sinistra** su $u$. $w$ diventa la radice.']),
}
export function Rotations() {
  const [c, setC] = useState('SS')
  const [k, setK] = useState(0)
  const S = CASES[c]
  const s = S[k]
  const tr = { type: 'spring' as const, stiffness: 120, damping: 19 }
  const inorder = Object.entries(s.p).sort((a, b) => a[1][0] - b[1][0]).map(([n]) => n)
  const heavy = c === 'SS' ? ['T1'] : c === 'DD' ? ['T3'] : ['T2', 'T3']
  const [cornice, W] = useLargo()
  const q = W / 600
  const [lato, latoP] = W < 460 ? [26, 30] : [31, 36]
  return (
    <Fig title="Le quattro rotazioni" say={s.say}>
      <Pick label="Sbilanciamento" value={c} onChange={(v) => { setC(v); setK(0) }} options={['SS', 'DD', 'SD', 'DS'].map((x) => ({ id: x, label: x }))} />
      <div ref={cornice} className="mt-3">
      <svg viewBox={`0 0 ${W} 330`} className="w-full" role="img" aria-label={`Caso ${c}, passo ${k + 1} di ${S.length}`} key={c}>
        {s.e.map(([a, b]) => (
          <motion.line key={b} initial={false} animate={{ x1: s.p[a][0] * q, y1: s.p[a][1], x2: s.p[b][0] * q, y2: s.p[b][1] }} transition={tr} stroke={INKS.ink} strokeWidth="2.5" />
        ))}
        {Object.entries(s.p).map(([n, [x, y]]) => (
          <motion.g key={n} initial={false} animate={{ x: x * q, y }} transition={tr}>
            {n[0] === 'T' ? (
              <>
                <path d={heavy.includes(n) ? `M0 0 L${latoP} 74 H-${latoP} Z` : `M0 0 L${lato} 58 H-${lato} Z`} fill={heavy.includes(n) ? 'var(--accent-2)' : '#fff'} stroke={INKS.ink} strokeWidth="2.5" strokeLinejoin="round" />
                <text y="46" textAnchor="middle" fontSize="18" fontWeight="600" fill={INKS.ink} style={serifI}>T<tspan fontSize="13" dy="4">{n[1]}</tspan></text>
              </>
            ) : (
              <>
                <circle r="22" fill={s.b[n]?.includes('2') ? '#f7bf3c' : 'var(--accent-soft)'} stroke={INKS.ink} strokeWidth="2.5" />
                <text dy="0.32em" textAnchor="middle" fontSize="20" fontWeight="600" fill={INKS.ink} style={serifI}>{n}</text>
                {s.b[n] && <text x="30" y="-12" fontSize="17" fontWeight="600" fill={s.b[n].includes('2') ? '#d03a28' : INKS.c}>{s.b[n]}</text>}
              </>
            )}
          </motion.g>
        ))}
      </svg>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button className="btn btn-sm btn-ink" onClick={() => setK((k + 1) % S.length)}>
          {k === S.length - 1 ? <><RotateCcw size={15} /> Rivedi</> : <><RotateCw size={15} /> Ruota</>}
        </button>
        <span className="flex items-center gap-2 text-[17px]"><span className="text-[15px] font-medium text-ink-soft">In-ordine</span><M>{inorder.map((n) => (n[0] === 'T' ? `T_${n[1]}` : n)).join('\\; ')}</M></span>
      </div>
    </Fig>
  )
}

/* ----------------------------------------------- fattore di carico */
export function HashLoad() {
  const [a, setA] = useState(0.5)
  const [cornice, W] = useLargo()
  const H = 250, m = { l: 34, r: 14, t: 12, b: 30 }
  const x = (v: number) => m.l + v * (W - m.l - m.r)
  const y = (v: number) => H - m.b - (Math.min(v, 12) / 12) * (H - m.t - m.b)
  const fail = (v: number) => 1 / (1 - v)
  const ok = (v: number) => (v < 0.001 ? 1 : Math.log(1 / (1 - v)) / v)
  const chain = (v: number) => 1 + v
  const line = (fn: (v: number) => number) => Array.from({ length: 96 }, (_, i) => i / 100).map((v, i) => `${i ? 'L' : 'M'}${x(v)} ${y(fn(v))}`).join('')
  const L = [
    { n: 'Indirizzamento aperto, senza successo', tex: '\\frac{1}{1-\\alpha}', f: fail, c: INKS.b, d: '' },
    { n: 'Indirizzamento aperto, con successo', tex: '\\frac{1}{\\alpha}\\ln\\frac{1}{1-\\alpha}', f: ok, c: INKS.a, d: '10 5' },
    { n: 'Concatenamento', tex: '1 + \\alpha', f: chain, c: INKS.c, d: '2 6' },
  ]
  // riempimento "tipico": sequenza fissa, così il disegno non salta
  const order = useMemo(() => [13, 4, 19, 8, 1, 16, 10, 6, 14, 3, 18, 0, 11, 7, 15, 2, 9, 17, 5, 12], [])
  const full = new Set(order.slice(0, Math.round(a * 20)))
  return (
    <Fig title="Quando la tabella si riempie" hint="In orizzontale il fattore di carico $\alpha$, in verticale il numero medio di celle da guardare." say={a > 0.75 ? `Con $\\alpha = ${a.toFixed(2).replace('.', '{,}')}$ una ricerca a vuoto guarda in media fino a $${fail(a).toFixed(1).replace('.', '{,}')}$ celle. Di solito oltre $0{,}75$ si passa a una tabella più grande.` : undefined}>
      <div className="grid grid-cols-[repeat(20,minmax(0,1fr))] gap-[3px]" aria-hidden>
        {Array.from({ length: 20 }, (_, i) => <motion.span key={i} className="h-7 rounded-[5px] border-[1.5px] border-line" animate={{ backgroundColor: full.has(i) ? '#15213a' : '#ffffff' }} />)}
      </div>
      <div className="mt-3"><Slide label="Fattore di carico $\alpha = n/m$" value={a} min={0} max={0.95} step={0.05} onChange={setA} show={a.toFixed(2).replace('.', ',')} /></div>
      <div ref={cornice} className="mt-2">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={`Celle esaminate in media con alfa ${a}`}>
        {[0, 3, 6, 9, 12].map((v) => <g key={v}><line x1={m.l} x2={W - m.r} y1={y(v)} y2={y(v)} stroke={v ? INKS.rule : INKS.ink} strokeWidth={v ? 1 : 2} /><text x={m.l - 8} y={y(v)} dy="0.33em" textAnchor="end" fontSize="13" fill={INKS.lead}>{v}</text></g>)}
        {[0, 0.25, 0.5, 0.75, 1].map((v) => <text key={v} x={x(v)} y={H - 10} textAnchor={v === 1 ? 'end' : 'middle'} fontSize="13" fill={INKS.lead}>{String(v).replace('.', ',')}</text>)}
        <line x1={x(a)} x2={x(a)} y1={m.t} y2={H - m.b} stroke={INKS.ink} strokeWidth="2" />
        {L.map((s) => <path key={s.n} d={line(s.f)} fill="none" stroke={s.c} strokeWidth="3.5" strokeDasharray={s.d} strokeLinecap="round" />)}
        {L.map((s) => <circle key={s.n} cx={x(a)} cy={y(s.f(a))} r="6.5" fill={s.c} stroke="#fff" strokeWidth="2" />)}
      </svg>
      </div>
      <ul className="grid gap-1.5">
        {L.map((s) => (
          <li key={s.n} className="flex flex-wrap items-center gap-x-3 text-[15.5px]">
            <svg width="34" height="8" aria-hidden><line x1="2" x2="32" y1="4" y2="4" stroke={s.c} strokeWidth="4" strokeDasharray={s.d} strokeLinecap="round" /></svg>
            <span className="font-medium">{s.n}</span> <M>{s.tex}</M> <b className="ml-auto text-[18px]">{s.f(a).toFixed(2).replace('.', ',')}</b>
          </li>
        ))}
      </ul>
    </Fig>
  )
}

/* ------------------------------------------------ indici di un d-heap */
const HV = [1, 3, 2, 8, 5, 4, 7, 12, 9, 11, 6, 10, 13]
export function HeapIndex() {
  const [d, setD] = useState(2)
  const [i, setI] = useState(2)
  const n = 13
  const par = (k: number) => Math.ceil((k - 1) / d)
  const first = d * (i - 1) + 2
  const kids = Array.from({ length: d }, (_, j) => first + j).filter((k) => k <= n)
  const [cornice, W] = useLargo()
  const posti = useMemo(() => {
    const p: Record<number, [number, number]> = {}
    let colonne = 0
    let livelli = 0
    const posa = (k: number, l: number): number => {
      livelli = Math.max(livelli, l)
      const figli = Array.from({ length: d }, (_, j) => d * (k - 1) + 2 + j).filter((x) => x <= n)
      const xs = figli.map((x) => posa(x, l + 1))
      const x = xs.length ? (xs[0] + xs[xs.length - 1]) / 2 : colonne++ + 0.5
      p[k] = [x, l]
      return x
    }
    posa(1, 0)
    return { p, colonne, livelli }
  }, [d])
  const passo = W / posti.colonne
  const r = Math.min(19, passo / 2 - 1.5)
  const alto = 40 + posti.livelli * 72 + 34
  const pos = (k: number): [number, number] => [posti.p[k][0] * passo, 30 + posti.p[k][1] * 72]
  const tone = (k: number) => (k === i ? '#f7bf3c' : kids.includes(k) ? 'var(--accent)' : i > 1 && k === par(i) ? 'var(--accent-2)' : '#fff')
  const fg = (k: number) => (kids.includes(k) ? 'var(--on-accent)' : INKS.ink)
  return (
    <Fig title="Un albero dentro un array" hint="Tocca un nodo o una cella. Gli indici del padre e dei figli si calcolano, non serve nessun puntatore.">
      <Pick label="Numero di figli" value={d} onChange={(v) => { setD(v); setI(2) }} options={[2, 3, 4].map((v) => ({ id: v, label: `$d = ${v}$` }))} />
      <div ref={cornice} className="mt-3">
      <svg viewBox={`0 0 ${W} ${alto}`} className="w-full" role="group" aria-label="Heap come albero">
        {Array.from({ length: n - 1 }, (_, j) => j + 2).map((k) => { const [a, b] = pos(par(k)); const [x, y] = pos(k); const on = par(k) === i || k === i; return <line key={k} x1={a} y1={b} x2={x} y2={y} stroke={on ? INKS.ink : INKS.rule} strokeWidth={on ? 3.5 : 2} /> })}
        {Array.from({ length: n }, (_, j) => j + 1).map((k) => { const [x, y] = pos(k); return (
          <g key={k} onClick={() => setI(k)} className="cursor-pointer">
            <g role="button" tabIndex={0} aria-label={`Nodo ${HV[k - 1]}, posizione ${k}`} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setI(k) } }}>
            <circle cx={x} cy={y} r={r} fill={tone(k)} stroke={INKS.ink} strokeWidth={r < 17 ? 2 : 2.5} />
            <text x={x} y={y} dy="0.34em" textAnchor="middle" fontSize={r < 17 ? 15 : 17} fontWeight="700" fill={fg(k)} style={serif}>{HV[k - 1]}</text>
            </g>
            <text aria-hidden x={x} y={y + r + 13} textAnchor="middle" fontSize="12.5" fontWeight="700" fill={INKS.lead} stroke="#fff" strokeWidth="4" paintOrder="stroke">{k}</text>
          </g>) })}
      </svg>
      </div>
      <ol className="mt-1 grid grid-cols-[repeat(13,minmax(0,1fr))]" aria-label="Heap come array">
        {HV.map((v, j) => (
          <li key={j}>
            <button onClick={() => setI(j + 1)} aria-label={`Cella ${j + 1}, valore ${v}`} className="-ml-[2px] grid h-10 w-[calc(100%+2px)] place-items-center border-[1.5px] border-line text-[16px] font-semibold" style={{ background: tone(j + 1), color: fg(j + 1), ...serif }}>{v}</button>
            <span className="block text-center text-[12px] font-semibold text-lead">{j + 1}</span>
          </li>
        ))}
      </ol>
      <div className="mt-4 grid gap-x-6 gap-y-2 text-[17px] sm:grid-cols-3">
        <M>{`i = ${i}`}</M>
        <M>{i > 1 ? (d === 2 ? `\\text{padre} = \\lfloor ${i}/2 \\rfloor = ${par(i)}` : `\\text{padre} = \\lceil (${i}-1)/${d} \\rceil = ${par(i)}`) : '\\text{è la radice}'}</M>
        <M>{kids.length ? (d === 2 ? `\\text{figli} = 2\\cdot${i},\\; 2\\cdot${i}+1` : `\\text{figli da } ${d}(${i}-1)+2 = ${first}`) : '\\text{è una foglia}'}</M>
      </div>
    </Fig>
  )
}

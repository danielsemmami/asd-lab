import { AnimatePresence, motion } from 'framer-motion'
import { ChevronDown, RotateCcw, StepForward } from 'lucide-react'
import { useMemo, useRef, useState } from 'react'
import { M } from '../../../components/Tex'
import { Fig, INKS, Pick, Slide, serif, serifI, useLargo } from '../../../lesson/kit'

/* --------------------------------------- trova le costanti: O, Ω, Θ */
type Rel = 'O' | 'W' | 'T'
const FS = {
  lin: { f: (n: number) => 3 * n + 8, tex: '3n + 8', g: (n: number) => n, gt: 'n', top: 70, lead: 3 },
  quad: { f: (n: number) => 0.5 * n * n + 2 * n, tex: '\\tfrac12 n^2 + 2n', g: (n: number) => n * n, gt: 'n^2', top: 420, lead: 0.5 },
  no: { f: (n: number) => 0.4 * n * n, tex: '\\tfrac25 n^2', g: (n: number) => n, gt: 'n', top: 180, lead: Infinity },
}
export function BoundsLab() {
  const [id, setId] = useState<keyof typeof FS>('lin')
  const [rel, setRel] = useState<Rel>('O')
  const [c, setC] = useState(3)
  const [c1, setC1] = useState(1)
  const [n0, setN0] = useState(4)
  const F = FS[id]
  const X = 20
  const [cornice, W] = useLargo(620)
  const H = 300
  const m = { l: 14, r: W < 460 ? 74 : 92, t: 16, b: 30 }
  const x = (n: number) => m.l + (n / X) * (W - m.l - m.r)
  const y = (v: number) => H - m.b - (Math.min(v, F.top * 1.25) / F.top) * (H - m.b - m.t)
  const ns = Array.from({ length: 101 }, (_, i) => (i / 100) * X)
  const path = (fn: (n: number) => number) => ns.map((n, i) => `${i ? 'L' : 'M'}${x(n).toFixed(1)} ${y(fn(n)).toFixed(1)}`).join('')
  const up = (n: number) => F.f(n) <= c * F.g(n) + 1e-9
  const lo = (n: number) => F.f(n) >= (rel === 'T' ? c1 : c) * F.g(n) - 1e-9
  const holds = (n: number) => (rel === 'O' ? up(n) : rel === 'W' ? lo(n) : up(n) && lo(n))
  // primo n ≥ n₀ in cui la disuguaglianza salta, cercato molto oltre il disegno
  const fail = useMemo(() => {
    for (let n = n0; n <= 4000; n++) if (!holds(n)) return n
    return null
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, rel, c, c1, n0])
  const sym = rel === 'O' ? 'O' : rel === 'W' ? '\\Omega' : '\\Theta'
  const possible = rel === 'W' ? true : id !== 'no'
  const svg = useRef<SVGSVGElement>(null)
  const drag = (e: React.PointerEvent) => {
    if (!e.buttons || !svg.current) return
    const b = svg.current.getBoundingClientRect()
    const n = (((e.clientX - b.left) / b.width) * W - m.l) / ((W - m.l - m.r) / X)
    setN0(Math.max(0, Math.min(X - 1, Math.round(n))))
  }
  const say = fail === null ? `Fatto. Con queste costanti la disuguaglianza vale per ogni $n \\ge ${n0}$, quindi $${F.tex} = ${sym}(${F.gt})$.` : possible ? `Non ancora. In $n = ${fail}$ la disuguaglianza è falsa${fail > X ? ', anche se nel disegno non si vede' : ''}. Cambia $c$ o sposta $n_0$.` : `In $n = ${fail}$ è falsa. Aumenta pure $c$, tanto $${F.tex}$ prima o poi supera sempre $c\\cdot n$, quindi nessuna coppia $(c, n_0)$ funziona.`
  return (
    <Fig title="Trova tu le costanti" hint="Muovi $c$ e trascina la linea di $n_0$. Conta solo quello che succede a destra di $n_0$." say={say}>
      <div className="flex flex-wrap gap-x-6 gap-y-3">
        <Pick label="Funzione f" value={id} onChange={setId} options={(Object.keys(FS) as (keyof typeof FS)[]).map((k) => ({ id: k, label: `$${FS[k].tex}$` }))} />
        <Pick label="Relazione" value={rel} onChange={setRel} options={[{ id: 'O', label: `$O(${F.gt})$` }, { id: 'W', label: `$\\Omega(${F.gt})$` }, { id: 'T', label: `$\\Theta(${F.gt})$` }]} />
      </div>
      <div ref={cornice} className="mt-4">
      <svg ref={svg} viewBox={`0 0 ${W} ${H}`} className="w-full touch-pan-y select-none" onPointerDown={drag} onPointerMove={drag} role="img" aria-label={`Grafico di f e di c per g. ${fail === null ? 'La disuguaglianza vale da n zero in poi' : `Falsa in n = ${fail}`}`}>
        <defs>
          <pattern id="bl-h" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width="8" height="8" fill="#ffddd6" />
            <line x1="0" y1="0" x2="0" y2="8" stroke="#d03a28" strokeWidth="2.5" />
          </pattern>
        </defs>
        {/* fasce: vera o falsa a destra di n₀ */}
        {Array.from({ length: X - n0 }, (_, i) => n0 + i).map((n) => (
          <rect key={n} x={x(n)} y={m.t} width={x(1) - x(0) + 0.5} height={H - m.b - m.t} fill={holds(n) && holds(n + 1) ? '#d9f5cd' : 'url(#bl-h)'} opacity={0.75} />
        ))}
        <line x1={m.l} x2={W - m.r} y1={H - m.b} y2={H - m.b} stroke={INKS.ink} strokeWidth="2" />
        <line x1={m.l} x2={m.l} y1={m.t} y2={H - m.b} stroke={INKS.ink} strokeWidth="2" />
        <path d={path((n) => c * F.g(n))} fill="none" stroke={INKS.b} strokeWidth="3.5" strokeDasharray="9 6" />
        {rel === 'T' && <path d={path((n) => c1 * F.g(n))} fill="none" stroke={INKS.d} strokeWidth="3.5" strokeDasharray="2 6" strokeLinecap="round" />}
        <path d={path(F.f)} fill="none" stroke={INKS.a} strokeWidth="4" />
        {[
          { t: 'f(n)', v: F.f(X), c: INKS.a },
          { t: rel === 'T' ? 'c₂·g(n)' : 'c·g(n)', v: c * F.g(X), c: INKS.b },
          ...(rel === 'T' ? [{ t: 'c₁·g(n)', v: c1 * F.g(X), c: INKS.d }] : []),
        ]
          .map((l) => ({ ...l, y: Math.max(m.t + 8, y(l.v)) }))
          .sort((a, b) => a.y - b.y)
          .reduce<{ t: string; c: string; y: number }[]>((acc, l) => [...acc, { ...l, y: acc.length ? Math.max(l.y, acc[acc.length - 1].y + 21) : l.y }], [])
          .map((l) => (
            <text key={l.t} x={W - m.r + 6} y={l.y} dy="0.32em" fontSize={W < 460 ? 16 : 19} fontWeight="600" fill={l.c} style={serifI}>
              {l.t}
            </text>
          ))}
        <g className="cursor-ew-resize">
          <line x1={x(n0)} x2={x(n0)} y1={m.t - 6} y2={H - m.b} stroke={INKS.ink} strokeWidth="2.5" />
          <circle cx={x(n0)} cy={H - m.b} r="9" fill="#f7bf3c" stroke={INKS.ink} strokeWidth="2.5" />
          <text x={x(n0)} y={H - 4} textAnchor="middle" fontSize="16" fontWeight="600" fill={INKS.ink} style={serifI} />
          <text x={x(n0) + (n0 > 13 ? -14 : 14)} textAnchor={n0 > 13 ? 'end' : 'start'} y={H - 8} fontSize="17" fontWeight="600" fill={INKS.ink} style={serifI}>
            n₀ = {n0}
          </text>
        </g>
      </svg>
      </div>
      <div className="mt-3 flex flex-wrap gap-x-7 gap-y-2">
        {rel === 'T' && <Slide label="$c_1$" value={c1} min={0.1} max={6} step={0.1} onChange={setC1} show={c1.toFixed(1)} />}
        <Slide label={rel === 'T' ? '$c_2$' : '$c$'} value={c} min={0.1} max={6} step={0.1} onChange={setC} show={c.toFixed(1)} />
        <Slide label="$n_0$" value={n0} min={0} max={X - 1} onChange={setN0} />
      </div>
    </Fig>
  )
}

/* ------------------------------------------- quanto dura, in pratica */
const ROWS: { tex: string; log10: (n: number) => number }[] = [
  { tex: '\\log n', log10: (n) => Math.log10(Math.max(1, Math.log2(n))) },
  { tex: 'n', log10: (n) => Math.log10(n) },
  { tex: 'n \\log n', log10: (n) => Math.log10(n * Math.log2(n)) },
  { tex: 'n^2', log10: (n) => 2 * Math.log10(n) },
  { tex: 'n^3', log10: (n) => 3 * Math.log10(n) },
  { tex: '2^n', log10: (n) => n * Math.log10(2) },
  { tex: 'n!', log10: (n) => (n * Math.log(n) - n + 0.5 * Math.log(2 * Math.PI * n)) / Math.LN10 },
]
function human(l: number): string {
  // l = log10 dei secondi
  if (l < -6) return 'istantaneo'
  const few = (v: number, one: string, many: string) => (v <= 1 ? `1 ${one}` : `${v} ${many}`)
  if (l < -3) return few(Math.round(10 ** (l + 6)), 'microsecondo', 'microsecondi')
  if (l < 0) return few(Math.round(10 ** (l + 3)), 'millisecondo', 'millisecondi')
  const s = l < 12 ? 10 ** l : Infinity
  if (s < 100) return s < 1.05 ? '1 secondo' : `${s.toFixed(s < 10 ? 1 : 0).replace('.', ',')} secondi`
  if (s < 5400) return `${Math.round(s / 60)} minuti`
  if (s < 86400 * 2) return `${Math.round(s / 3600)} ore`
  if (s < 86400 * 700) return `${Math.round(s / 86400)} giorni`
  if (s < 3.15e10) return `${Math.round(s / 3.156e7)} anni`
  const y = l - 7.5
  if (y < 10.1) return `${Math.round(10 ** y).toLocaleString('it-IT')} anni`
  return 'più dell’età dell’universo'
}
export function TimesTable() {
  const [e, setE] = useState(4) // n = 10^(e/2) circa
  const NS = [10, 20, 50, 100, 1000, 10000, 100000, 1000000, 10000000, 1000000000]
  const n = NS[e]
  return (
    <Fig title="Un miliardo di operazioni al secondo" hint="Lo stesso computer, lo stesso $n$. Cambia solo l’ordine di crescita." say={n >= 100000 ? 'Con un milione di elementi $n \\log n$ si misura ancora in millisecondi e $n^2$ in minuti. Per questo ordinare bene conta.' : n <= 20 ? 'Con input minuscoli quasi tutto sembra veloce. Sposta il cursore a destra.' : 'I polinomi peggiorano piano. $2^n$ e $n!$ diventano subito impraticabili.'}>
      <Slide label="Dimensione dell’input, $n$" value={e} min={0} max={NS.length - 1} onChange={setE} show={n.toLocaleString('it-IT')} />
      <ul className="mt-4 flex flex-col gap-1.5">
        {ROWS.map((r) => {
          const l = r.log10(n) - 9
          const pct = Math.min(100, Math.max(1.5, ((l + 9) / 26.6) * 100))
          const over = l > 17.6
          return (
            <li key={r.tex} className="grid grid-cols-[74px_minmax(0,1fr)] items-center gap-x-3 sm:grid-cols-[84px_minmax(0,1fr)_230px]">
              <M>{r.tex}</M>
              <span className="h-6 overflow-hidden rounded-md bg-paper">
                <motion.span className={`block h-full border-r border-line ${over ? 'hatch text-white/50' : ''}`} style={{ background: 'var(--accent)' }} initial={false} animate={{ width: `${pct}%` }} transition={{ type: 'spring', stiffness: 160, damping: 22 }} />
              </span>
              <span className={`text-[15.5px] max-sm:col-start-2 ${l > 4 ? 'font-bold' : 'font-medium text-ink-soft'}`}>{human(l)}</span>
            </li>
          )
        })}
      </ul>
    </Fig>
  )
}

/* ------------------------------------------------ albero di ricorsione */
const RECS = [
  { id: 'ms', tex: '2T(n/2) + n', a: 2, node: ['n', 'n/2', 'n/4', 'n/8'], lev: ['n', 'n', 'n', 'n'], sum: 'n \\log_2 n + n = \\Theta(n \\log n)', why: 'Ogni livello costa $n$ e i livelli sono $\\log_2 n + 1$.' },
  { id: 'bs', tex: 'T(n/2) + 1', a: 1, node: ['1', '1', '1', '1'], lev: ['1', '1', '1', '1'], sum: '\\Theta(\\log n)', why: 'Un solo nodo per livello, sempre di costo $1$, quindi il costo è il numero di livelli.' },
  { id: 'hp', tex: '2T(n/2) + 1', a: 2, node: ['1', '1', '1', '1'], lev: ['1', '2', '4', '8'], sum: '1 + 2 + 4 + \\dots + n = \\Theta(n)', why: 'Il costo raddoppia a ogni livello, e quasi tutto sta nelle foglie.' },
  { id: 'kr', tex: '3T(n/2) + n', a: 3, node: ['n', 'n/2', 'n/4', 'n/8'], lev: ['n', '\\tfrac32 n', '\\tfrac94 n', '\\tfrac{27}{8} n'], sum: '\\Theta(n^{\\log_2 3}) \\approx \\Theta(n^{1.585})', why: 'Il costo cresce di un fattore $3/2$ per livello e vincono le foglie, che sono $3^{\\log_2 n} = n^{\\log_2 3}$.' },
  { id: 'rt', tex: '2T(n/2) + n^2', a: 2, node: ['n²', 'n²/4', 'n²/16', 'n²/64'], lev: ['n^2', '\\tfrac12 n^2', '\\tfrac14 n^2', '\\tfrac18 n^2'], sum: '\\le 2n^2 = \\Theta(n^2)', why: 'Il costo si dimezza a ogni livello, e la radice da sola vale già metà del totale.' },
]
export function RecursionTree() {
  const [id, setId] = useState('ms')
  const [d, setD] = useState(1)
  const R = RECS.find((r) => r.id === id)!
  const [cornice, W] = useLargo(520, 190)
  const rowH = 74
  const H = 40 + 3 * rowH + 30
  const pos = (l: number, i: number): [number, number] => [((i + 0.5) / R.a ** l) * W, 30 + l * rowH]
  const raggio = (l: number) => (W / R.a ** l < 34 ? Math.max(3, Math.min(7, (W / R.a ** l) * 0.4)) : Math.min(23, W / R.a ** l / 2 - 1.5))
  return (
    <Fig title="Albero di ricorsione" hint="Ogni nodo è una chiamata e porta scritto il suo costo locale. Espandi e guarda il totale di ogni livello." say={d < 3 ? undefined : R.why}>
      <Pick label="Ricorrenza" value={id} onChange={(v) => { setId(v); setD(1) }} options={RECS.map((r) => ({ id: r.id, label: `$${r.tex}$` }))} />
      <div className="mt-4 grid grid-cols-[minmax(0,1fr)_auto] gap-x-3 sm:gap-x-4">
        <div ref={cornice} className="min-w-0">
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={`Albero di ricorsione espanso fino al livello ${d}`}>
          <AnimatePresence>
            {Array.from({ length: d + 1 }, (_, l) =>
              Array.from({ length: R.a ** l }, (_, i) => {
                const [x, y] = pos(l, i)
                const [px, py] = l ? pos(l - 1, Math.floor(i / R.a)) : [x, y]
                const passo = W / R.a ** l
                const small = passo < 34
                const rad = small ? Math.max(3, Math.min(7, passo * 0.4)) : Math.min(23, passo / 2 - 1.5)
                const radP = l ? raggio(l - 1) : 0
                return (
                  <motion.g key={`${id}-${l}-${i}`} initial={l ? { opacity: 0, y: -26 } : false} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ type: 'spring', stiffness: 260, damping: 24, delay: l ? Math.min(0.25, i * 0.015) : 0 }}>
                    {l > 0 && <line x1={px} y1={py + radP} x2={x} y2={y - rad} stroke={INKS.lead} strokeWidth="1.6" />}
                    <circle cx={x} cy={y} r={rad} fill={l === 0 ? 'var(--accent)' : 'var(--accent-soft)'} stroke={INKS.ink} strokeWidth="2" />
                    {!small && (
                      <text x={x} y={y} dy="0.34em" textAnchor="middle" fontSize={Math.min(R.node[l].length > 4 ? 12.5 : 16, rad * (R.node[l].length > 2 ? 0.74 : 1))} fontWeight="600" fill={l === 0 ? 'var(--on-accent)' : INKS.ink} style={serifI}>
                        {R.node[l]}
                      </text>
                    )}
                  </motion.g>
                )
              }),
            )}
            {/* quando i nodi sono puntini, il costo di ognuno si scrive accanto al livello */}
            {Array.from({ length: d + 1 }, (_, l) => W / R.a ** l < 34 && (
              <text key={`c${id}${l}`} x={2} y={30 + l * rowH - 14} fontSize="14" fontWeight="600" fill={INKS.ink} stroke="#fff" strokeWidth="4" paintOrder="stroke" style={serifI}>{R.node[l]} l’uno</text>
            ))}
          </AnimatePresence>
        </svg>
        </div>
        <ol className="relative w-[62px] text-center sm:w-[110px]" aria-label="Costo totale per livello">
          {Array.from({ length: d + 1 }, (_, l) => (
            <motion.li key={`${id}${l}`} initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} className="absolute inset-x-0 -translate-y-1/2 text-[18px]" style={{ top: `${((30 + l * rowH) / H) * 100}%` }}>
              <M>{R.lev[l]}</M>
            </motion.li>
          ))}
        </ol>
      </div>
      <div className="flex min-h-[52px] flex-wrap items-center gap-x-5 gap-y-3">
        {d < 3 ? (
          <button className="btn btn-sm btn-ink" onClick={() => setD(d + 1)}>
            <ChevronDown size={15} /> Espandi un livello
          </button>
        ) : (
          <button className="btn btn-sm" onClick={() => setD(1)}>
            <RotateCcw size={14} /> Da capo
          </button>
        )}
        {d === 3 && (
          <motion.span initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="text-[18px]">
            <M>{`T(n) = ${R.sum}`}</M>
          </motion.span>
        )}
      </div>
    </Fig>
  )
}

/* ------------------------------------------- albero di decisione, n = 3 */
interface DNode { q?: [string, string]; leaf?: string; yes?: DNode; no?: DNode; x: number; y: number }
const DT: DNode = {
  q: ['a', 'b'], x: 300, y: 34,
  yes: { q: ['b', 'c'], x: 160, y: 104, yes: { leaf: 'a b c', x: 60, y: 176 }, no: { q: ['a', 'c'], x: 236, y: 176, yes: { leaf: 'a c b', x: 164, y: 246 }, no: { leaf: 'c a b', x: 272, y: 246 } } },
  no: { q: ['a', 'c'], x: 440, y: 104, yes: { leaf: 'b a c', x: 540, y: 176 }, no: { q: ['b', 'c'], x: 400, y: 176, yes: { leaf: 'b c a', x: 380, y: 246 }, no: { leaf: 'c b a', x: 492, y: 246 } } },
}
export function DecisionTree() {
  const [path, setPath] = useState<('yes' | 'no')[]>([])
  const nodes: { n: DNode; key: string; on: boolean; from?: DNode; ans?: string }[] = []
  const walk = (n: DNode, key: string, on: boolean, from?: DNode, ans?: string) => {
    nodes.push({ n, key, on, from, ans })
    if (n.q) {
      const step = path[key.length]
      walk(n.yes!, key + 'y', on && step === 'yes', n, 'sì')
      walk(n.no!, key + 'n', on && step === 'no', n, 'no')
    }
  }
  walk(DT, '', true)
  let cur: DNode = DT
  for (const s of path) cur = s === 'yes' ? cur.yes! : cur.no!
  const [cornice, W] = useLargo()
  const k = W / 600
  const stretto = W < 460
  return (
    <Fig title="Ordinare tre elementi con sole domande" hint="Pensa a tre numeri $a, b, c$ e rispondi. L’algoritmo scende di un livello a ogni confronto." say={cur.leaf ? `Ordine trovato in ${path.length} confronti, ${cur.leaf.split(' ').join(' < ')}. Le foglie sono $3! = 6$ e un albero binario con 6 foglie ha altezza almeno $\\lceil \\log_2 6 \\rceil = 3$. Con meno di 3 confronti, nel caso pessimo, non ce la fa nessuno.` : undefined}>
      <div ref={cornice}>
      <svg viewBox={`0 0 ${W} 280`} className="w-full" role="img" aria-label="Albero di decisione per tre elementi">
        {nodes.map(({ n, key, on, from, ans }) => from && <g key={'e' + key}>
          <line x1={from.x * k} y1={from.y} x2={n.x * k} y2={n.y} stroke={on ? INKS.ink : INKS.rule} strokeWidth={on ? 4 : 2} />
          <text x={((from.x + n.x) / 2) * k + (n.x < from.x ? -12 : 12)} y={(from.y + n.y) / 2 - 4} textAnchor="middle" fontSize="14" fontWeight="700" fill={on ? INKS.ink : INKS.lead}>{ans}</text>
        </g>)}
        {nodes.map(({ n, key, on }) => (
          <g key={key}>
            {n.q ? <ellipse cx={n.x * k} cy={n.y} rx={stretto ? 34 : 42} ry="20" fill={n === cur ? '#f7bf3c' : '#fff'} stroke={on ? INKS.ink : INKS.rule} strokeWidth="2.5" /> : <rect x={n.x * k - (stretto ? 25 : 40)} y={n.y - 17} width={stretto ? 50 : 80} height="34" rx="8" fill={on ? 'var(--accent)' : 'var(--accent-soft)'} stroke={on ? INKS.ink : INKS.rule} strokeWidth="2.5" />}
            <text x={n.x * k} y={n.y} dy="0.33em" textAnchor="middle" fontSize={stretto ? 14 : 17} fontWeight="600" fill={n.leaf && on ? 'var(--on-accent)' : INKS.ink} style={serifI}>
              {n.q ? `${n.q[0]} < ${n.q[1]} ?` : n.leaf!.split(' ').join(', ')}
            </text>
          </g>
        ))}
      </svg>
      </div>
      <div className="mt-2 flex min-h-[46px] flex-wrap items-center gap-3">
        {cur.q ? (
          <>
            <M className="text-[19px]">{`${cur.q[0]} < ${cur.q[1]}\\,?`}</M>
            <button className="btn btn-sm btn-ink" onClick={() => setPath([...path, 'yes'])}>Sì</button>
            <button className="btn btn-sm btn-ink" onClick={() => setPath([...path, 'no'])}>No</button>
          </>
        ) : (
          <button className="btn btn-sm" onClick={() => setPath([])}><RotateCcw size={14} /> Altri tre numeri</button>
        )}
      </div>
    </Fig>
  )
}

/* ------------------------------------------------- stabile o no */
const S0 = ['7a', '5', '7b', '3']
const RUNS: Record<string, { name: string; st: string[][]; say: string[] }> = {
  ins: { name: 'InsertionSort', st: [S0, ['5', '7a', '7b', '3'], ['5', '7a', '7b', '3'], ['3', '5', '7a', '7b']], say: ['Ci sono due chiavi uguali, e il 7 rosa arriva prima del 7 blu.', 'Il 5 scavalca solo chi è strettamente maggiore.', 'Il 7 blu non supera il 7 rosa, perché il confronto è $A[j] < A[j-1]$, stretto.', 'Il 3 scala fino in testa e i due 7 restano nell’ordine di partenza. È **stabile**.'] },
  sel: { name: 'SelectionSort', st: [S0, ['3', '5', '7b', '7a'], ['3', '5', '7b', '7a'], ['3', '5', '7b', '7a']], say: ['Ci sono due chiavi uguali, e il 7 rosa arriva prima del 7 blu.', 'Il minimo è 3, e lo scambio lancia il 7 rosa in fondo, oltre il 7 blu.', 'Il 5 è già a posto.', 'Ordinato, ma i due 7 si sono invertiti. È **non stabile**.'] },
}
export function StableDemo() {
  const [id, setId] = useState('sel')
  const [k, setK] = useState(0)
  const R = RUNS[id]
  return (
    <Fig title="Chi è arrivato prima?" say={R.say[k]}>
      <Pick label="Algoritmo" value={id} onChange={(v) => { setId(v); setK(0) }} options={Object.entries(RUNS).map(([i, r]) => ({ id: i, label: r.name }))} />
      <ul className="mt-5 flex justify-center gap-3 sm:gap-5">
        {R.st[k].map((c) => (
          <motion.li key={c} layout transition={{ type: 'spring', stiffness: 260, damping: 24 }} className="grid h-24 w-16 place-items-center rounded-xl border-[1.5px] border-line text-4xl font-bold sm:h-28 sm:w-20" style={{ ...serif, background: c === '7a' ? '#ee829c' : c === '7b' ? '#1c73b3' : '#fff', color: c === '7b' ? '#fff' : '#15213a', boxShadow: '4px 4px 0 #15213a' }}>
            {c[0]}
          </motion.li>
        ))}
      </ul>
      <div className="mt-6 flex justify-center">
        <button className="btn btn-sm btn-ink" onClick={() => setK((k + 1) % R.st.length)}>
          {k === R.st.length - 1 ? <><RotateCcw size={14} /> Da capo</> : <><StepForward size={15} /> Passo {k + 1}</>}
        </button>
      </div>
    </Fig>
  )
}

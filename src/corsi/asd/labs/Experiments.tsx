import { motion } from 'framer-motion'
import { Flag, Pause, Play, RotateCcw, Trophy } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { probeSeq, type Probe } from '../algorithms/hash'
import { LineChart, type Series } from '../../../components/LineChart'
import { onHex } from '../../../lib/palette'
import { SortBars, SortLegend } from '../components/SortBars'
import { celebrate } from '../../../lib/bus'
import { useProgress } from '../../../lib/progress'
import { makeRng } from '../../../lib/rng'
import { SORTS, collect, countOps, makeInput, quickWith, type InputShape, type PivotRule, type SortStep } from '../lib/sortSteps'

const SHAPES: { id: InputShape; label: string }[] = [
  { id: 'random', label: 'casuale' },
  { id: 'sorted', label: 'già ordinato' },
  { id: 'reversed', label: 'al contrario' },
  { id: 'few', label: 'pochi valori ripetuti' },
]
const MARKERS = ['circle', 'square', 'triangle', 'diamond', 'circle', 'square'] as const

function Segmented<T extends string | number>({ value, options, onChange, label }: { value: T; options: { id: T; label: string }[]; onChange: (v: T) => void; label: string }) {
  return (
    <div role="radiogroup" aria-label={label} className="inline-flex flex-wrap gap-1 rounded-xl border-[1.5px] border-line bg-white p-1">
      {options.map((o) => (
        <button key={String(o.id)} role="radio" aria-checked={value === o.id} onClick={() => onChange(o.id)} className={`rounded-lg px-2.5 py-1 text-sm font-semibold transition ${value === o.id ? 'bg-pine text-white' : 'hover:bg-paper'}`}>
          {o.label}
        </button>
      ))}
    </div>
  )
}

/* ============================================================ gara */
export function SortRace() {
  const { flag } = useProgress()
  const [n, setN] = useState(32)
  const [shape, setShape] = useState<InputShape>('random')
  const [chosen, setChosen] = useState<string[]>(SORTS.map((s) => s.id))
  const [seed, setSeed] = useState(1)
  const [t, setT] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [speed, setSpeed] = useState(6)
  const [logY, setLogY] = useState(true)
  const wrap = useRef<HTMLDivElement>(null)

  const race = useMemo(() => {
    const r = makeRng(seed * 7919 + n)
    const input = makeInput(n, shape, () => r.next())
    const max = Math.max(...input)
    return SORTS.filter((s) => chosen.includes(s.id)).map((s) => ({ s, steps: collect(s.gen, input), max }))
  }, [n, shape, chosen, seed])
  const longest = Math.max(1, ...race.map((x) => x.steps.length))

  useEffect(() => {
    setT(0)
    setPlaying(false)
  }, [race])
  useEffect(() => {
    if (!playing) return
    let raf = 0
    const tick = () => {
      setT((x) => Math.min(longest, x + speed))
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [playing, speed, longest])
  useEffect(() => {
    if (playing && t >= longest) {
      setPlaying(false)
      celebrate(wrap.current, 0.6)
      flag('lab:gara')
    }
  }, [t, longest, playing, flag])

  const ranking = [...race].sort((a, b) => a.steps.length - b.steps.length).map((x) => x.s.id)

  const chart = useMemo<Series[]>(() => {
    const ns = [8, 16, 32, 64, 96, 128]
    return SORTS.filter((s) => chosen.includes(s.id)).map((s, i) => ({
      id: s.id,
      label: s.name,
      color: s.color,
      marker: MARKERS[i % MARKERS.length],
      points: ns.map((m) => {
        const runs = shape === 'random' || shape === 'few' ? 3 : 1
        let tot = 0
        for (let k = 0; k < runs; k++) {
          const r = makeRng(m * 31 + k)
          tot += countOps(s.gen, makeInput(m, shape, () => r.next())).total
        }
        return [m, tot / runs] as [number, number]
      }),
    }))
  }, [chosen, shape])

  return (
    <div ref={wrap}>
      <div className="paper-flat flex flex-wrap items-center gap-3 p-4">
        <Segmented value={shape} options={SHAPES} onChange={setShape} label="Forma dell'input" />
        <label className="inline-flex items-center gap-2 text-sm font-semibold">
          n = <output className="w-8 font-mono">{n}</output>
          <input type="range" min={8} max={80} step={4} value={n} onChange={(e) => setN(Number(e.target.value))} aria-label="Numero di elementi" />
        </label>
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Algoritmi in gara">
          {SORTS.map((s) => (
            <button key={s.id} aria-pressed={chosen.includes(s.id)} onClick={() => setChosen((c) => (c.includes(s.id) ? (c.length > 1 ? c.filter((x) => x !== s.id) : c) : [...c, s.id]))} className="chip" style={{ ['--chip' as string]: s.color, ...(chosen.includes(s.id) ? { background: s.color, color: onHex(s.color) } : {}) }}>
              {s.name}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <button onClick={() => (t >= longest ? (setT(0), setPlaying(true)) : setPlaying((p) => !p))} className="btn btn-pink">
          {playing ? <Pause size={16} /> : <Play size={16} />} {playing ? 'Pausa' : t >= longest ? 'Di nuovo' : 'Via!'}
        </button>
        <button onClick={() => setSeed((s) => s + 1)} className="btn">
          <RotateCcw size={15} /> Nuovo input
        </button>
        <label className="ml-2 inline-flex items-center gap-2 text-sm font-semibold">
          velocità
          <input type="range" min={1} max={40} value={speed} onChange={(e) => setSpeed(Number(e.target.value))} aria-label="Operazioni per fotogramma" />
        </label>
        <span className="ml-auto">
          <SortLegend />
        </span>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {race.map(({ s, steps, max }) => {
          const k = Math.min(t, steps.length - 1)
          const done = t >= steps.length - 1
          const place = ranking.indexOf(s.id) + 1
          const st: SortStep = steps[k]
          const ops = k + 1
          return (
            <div key={s.id} className="paper overflow-hidden">
              <div className="flex items-center justify-between border-b border-line px-3 py-1.5" style={{ background: s.color, color: onHex(s.color) }}>
                <span className="font-display font-semibold">{s.name}</span>
                {done && (
                  <motion.span initial={{ scale: 0, rotate: -30 }} animate={{ scale: 1, rotate: 0 }} className="inline-flex items-center gap-1 rounded-full border-[1.5px] border-line bg-white px-2 text-sm font-bold text-ink">
                    {place === 1 ? <Trophy size={14} className="text-orange" /> : <Flag size={13} />} {place}°
                  </motion.span>
                )}
              </div>
              <div className="bg-paper p-2">
                <SortBars step={st} max={max} height={150} label={`${s.name}, ${done ? 'ordinato' : 'in corso'}`} />
              </div>
              <div className="flex justify-between px-3 py-1.5 font-mono text-sm font-semibold">
                <span>{ops} operazioni</span>
                <span className="text-lead">/ {steps.length}</span>
              </div>
            </div>
          )
        })}
      </div>

      <section className="paper mt-8 p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="font-display text-2xl font-semibold">Operazioni al crescere di n</h3>
          <label className="inline-flex items-center gap-2 text-sm font-semibold">
            <input type="checkbox" checked={logY} onChange={(e) => setLogY(e.target.checked)} /> scala logaritmica
          </label>
        </div>
        <p className="mt-1 max-w-[70ch] text-sm text-ink-soft">Sono i confronti e le scritture contati facendo girare gli algoritmi, con input “{SHAPES.find((s) => s.id === shape)?.label}”. Le curve quadratiche si staccano presto. Con l’input già ordinato InsertionSort diventa lineare e QuickSort quadratico.</p>
        <div className="mt-3">
          <LineChart series={chart} title="Operazioni al crescere di n" desc={`Numero di operazioni elementari degli ordinamenti scelti per n da 8 a 128, input ${shape}.`} xLabel="n (elementi)" yLabel="operazioni" logY={logY} />
        </div>
      </section>
    </div>
  )
}

/* ============================================================ pivot */
const prefixCache = new WeakMap<SortStep[], number[]>()
function cmpPrefix(steps: SortStep[], k: number) {
  let pre = prefixCache.get(steps)
  if (!pre) {
    pre = []
    let c = 0
    for (const s of steps) pre.push((c += s.cmp ? 1 : 0))
    prefixCache.set(steps, pre)
  }
  return pre[k] ?? 0
}
const RULES: { id: PivotRule; label: string; color: string; marker: Series['marker'] }[] = [
  { id: 'last', label: 'ultimo', color: '#f29c55', marker: 'circle' },
  { id: 'first', label: 'primo', color: '#7550cf', marker: 'square' },
  { id: 'middle', label: 'centrale', color: '#1c73b3', marker: 'triangle' },
  { id: 'median3', label: 'mediana di 3', color: '#6fc27a', marker: 'diamond' },
  { id: 'random', label: 'casuale', color: '#ee829c', marker: 'circle' },
]

export function PivotLab() {
  const { flag } = useProgress()
  const [shape, setShape] = useState<InputShape>('sorted')
  const [rules, setRules] = useState<PivotRule[]>(['last', 'median3', 'random'])
  const [n, setN] = useState(24)
  const [seed, setSeed] = useState(1)
  const [t, setT] = useState(0)
  const [playing, setPlaying] = useState(false)

  useEffect(() => flag('lab:pivot'), [flag])

  const series = useMemo<Series[]>(() => {
    const ns = [10, 30, 50, 80, 110, 150]
    const out: Series[] = RULES.filter((r) => rules.includes(r.id)).map((r) => ({
      id: r.id,
      label: r.label,
      color: r.color,
      marker: r.marker,
      points: ns.map((m) => {
        const runs = r.id === 'random' || shape === 'random' || shape === 'few' ? 4 : 1
        let tot = 0
        for (let k = 0; k < runs; k++) {
          const rr = makeRng(m * 13 + k)
          let c = 0
          for (const s of quickWith(r.id)(makeInput(m, shape, () => rr.next()))) if (s.cmp) c++
          tot += c
        }
        return [m, tot / runs] as [number, number]
      }),
    }))
    out.push({ id: 'nlogn', label: 'n log₂ n', color: '#15213a', dash: '5 4', points: ns.map((m) => [m, m * Math.log2(m)]) })
    out.push({ id: 'n2', label: 'n²/2', color: '#d03a28', dash: '2 4', points: ns.map((m) => [m, (m * m) / 2]) })
    return out
  }, [rules, shape])

  const demo = useMemo(() => {
    const rr = makeRng(seed)
    const input = makeInput(n, shape, () => rr.next())
    return RULES.filter((r) => rules.includes(r.id)).map((r) => ({ r, steps: collect(quickWith(r.id), input), max: Math.max(...input) }))
  }, [rules, shape, n, seed])
  const longest = Math.max(1, ...demo.map((d) => d.steps.length))
  useEffect(() => {
    setT(0)
    setPlaying(false)
  }, [demo])
  useEffect(() => {
    if (t >= longest) setPlaying(false)
  }, [t, longest])
  useEffect(() => {
    if (!playing) return
    let raf = 0
    const tick = () => {
      setT((x) => Math.min(longest, x + 3))
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [playing, longest])

  return (
    <div>
      <div className="paper-flat flex flex-wrap items-center gap-3 p-4">
        <Segmented value={shape} options={SHAPES} onChange={setShape} label="Forma dell'input" />
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Regole per il pivot">
          {RULES.map((r) => (
            <button key={r.id} aria-pressed={rules.includes(r.id)} onClick={() => setRules((c) => (c.includes(r.id) ? (c.length > 1 ? c.filter((x) => x !== r.id) : c) : [...c, r.id]))} className="chip" style={{ ['--chip' as string]: r.color, ...(rules.includes(r.id) ? { background: r.color, color: onHex(r.color) } : {}) }}>
              {r.label}
            </button>
          ))}
        </div>
      </div>

      <section className="paper mt-5 p-5">
        <h3 className="font-display text-2xl font-semibold">Confronti di QuickSort al variare di n</h3>
        <p className="mt-1 max-w-[70ch] text-sm text-ink-soft">
          {shape === 'sorted' || shape === 'reversed'
            ? 'Se i numeri sono già in ordine, l’ultimo e il primo sono sempre gli estremi. Ogni partizione lascia n − 1 elementi da una parte sola e la curva segue n²/2. Con la mediana di 3 o un pivot a caso si torna vicino a n log n.'
            : shape === 'few'
              ? 'Quando tanti valori sono uguali, la Partition di Lomuto li mette tutti dalla stessa parte. In questo caso anche un buon pivot non basta e il costo resta quadratico.'
              : 'Su input casuale tutte le regole stanno vicino a n log n, perché il caso medio di QuickSort è Θ(n log n).'}
        </p>
        <div className="mt-3">
          <LineChart series={series} title="Confronti di QuickSort per regola del pivot" desc={`Confronti medi di QuickSort con diverse regole di scelta del pivot su input ${shape}, confrontati con n log n e n²/2.`} xLabel="n (elementi)" yLabel="confronti" />
        </div>
      </section>

      <section className="mt-6">
        <div className="flex flex-wrap items-center gap-3">
          <h3 className="font-display text-xl font-semibold">Guardale lavorare sullo stesso input</h3>
          <label className="inline-flex items-center gap-2 text-sm font-semibold">
            n = <output className="w-6 font-mono">{n}</output>
            <input type="range" min={8} max={48} step={4} value={n} onChange={(e) => setN(Number(e.target.value))} aria-label="Numero di elementi della dimostrazione" />
          </label>
          <button onClick={() => (t >= longest ? (setT(0), setPlaying(true)) : setPlaying((p) => !p))} className="btn btn-sm btn-orange">
            {playing ? <Pause size={14} /> : <Play size={14} />} {playing ? 'Pausa' : 'Avvia'}
          </button>
          <button onClick={() => setSeed((s) => s + 1)} className="btn btn-sm">
            <RotateCcw size={14} /> Nuovo input
          </button>
        </div>
        <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {demo.map(({ r, steps, max }) => {
            const k = Math.min(t, steps.length - 1)
            const cmp = cmpPrefix(steps, k)
            return (
              <div key={r.id} className="paper overflow-hidden">
                <div className="flex justify-between border-b border-line px-3 py-1.5 font-semibold" style={{ background: r.color, color: onHex(r.color) }}>
                  <span>pivot {r.label}</span>
                  <span className="font-mono">{cmp} confronti</span>
                </div>
                <div className="bg-paper p-2">
                  <SortBars step={steps[k]} max={max} height={130} />
                </div>
              </div>
            )
          })}
        </div>
      </section>
    </div>
  )
}

/* ============================================================ hash */
const METHODS: { id: Probe; label: string }[] = [
  { id: 'chain', label: 'liste di trabocco' },
  { id: 'linear', label: 'ispezione lineare' },
  { id: 'quadratic', label: 'ispezione quadratica' },
  { id: 'double', label: 'doppio hashing' },
]

function simulate(m: number, method: Probe, alpha: number, seed: number) {
  const r = makeRng(seed)
  const n = Math.round(alpha * m)
  const keys = r.sample(Array.from({ length: 5000 }, (_, i) => i + 1), Math.min(n, 5000))
  const T: (number | null)[] = Array(m).fill(null)
  const probes: (number | null)[] = Array(m).fill(null)
  const chains: number[][] = Array.from({ length: m }, () => [])
  let succ = 0
  let ins = 0
  let failed = 0
  for (const k of keys) {
    if (method === 'chain') {
      chains[k % m].unshift(k)
      ins++
      continue
    }
    let placed = false
    for (let i = 0; i < m; i++) {
      const j = probeSeq(k, i, m, method)
      if (T[j] === null) {
        T[j] = k
        probes[j] = i + 1
        succ += i + 1
        ins++
        placed = true
        break
      }
    }
    if (!placed) failed++
  }
  // ricerca con successo media
  let succAvg: number
  if (method === 'chain') {
    let s = 0
    chains.forEach((c) => c.forEach((_, pos) => (s += pos + 1)))
    succAvg = ins ? s / ins : 0
  } else succAvg = ins ? succ / ins : 0
  // ricerca senza successo: chiavi assenti
  let uns = 0
  const trials = 300
  for (let t = 0; t < trials; t++) {
    const k = 5001 + r.int(0, 50000)
    if (method === 'chain') {
      uns += 1 + chains[k % m].length
      continue
    }
    let c = 0
    for (let i = 0; i < m; i++) {
      c++
      if (T[probeSeq(k, i, m, method)] === null) break
    }
    uns += c
  }
  return { T, probes, chains, succAvg, unsAvg: uns / trials, failed, n: ins }
}

export function HashLab() {
  const { flag } = useProgress()
  const [method, setMethod] = useState<Probe>('linear')
  const [m, setM] = useState(31)
  const [alpha, setAlpha] = useState(0.6)
  const [seed, setSeed] = useState(1)
  useEffect(() => flag('lab:hash'), [flag])

  const sim = useMemo(() => simulate(m, method, alpha, seed), [m, method, alpha, seed])
  const chart = useMemo<Series[]>(() => {
    const as = [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.85, 0.9]
    const M = 211
    const meas = as.map((a) => {
      let s = 0
      let u = 0
      for (let k = 0; k < 4; k++) {
        const r = simulate(M, method, a, k + 100)
        s += r.succAvg
        u += r.unsAvg
      }
      return { a, s: s / 4, u: u / 4 }
    })
    const theoryU = (a: number) => (method === 'chain' ? 1 + a : 1 / (1 - a))
    const theoryS = (a: number) => (method === 'chain' ? 1 + a / 2 : (1 / a) * Math.log(1 / (1 - a)))
    return [
      { id: 'u', label: 'senza successo', color: '#d03a28', marker: 'square', points: meas.map((x) => [x.a, x.u] as [number, number]) },
      { id: 's', label: 'con successo', color: '#1c73b3', marker: 'circle', points: meas.map((x) => [x.a, x.s] as [number, number]) },
      { id: 'tu', label: method === 'chain' ? 'limite 1 + α' : 'limite 1/(1−α)', color: '#d03a28', dash: '5 4', points: as.map((a) => [a, theoryU(a)] as [number, number]) },
      { id: 'ts', label: method === 'chain' ? 'limite 1 + α/2' : 'limite (1/α)ln…', color: '#1c73b3', dash: '5 4', points: as.map((a) => [a, theoryS(a)] as [number, number]) },
    ]
  }, [method])

  const maxProbe = Math.max(1, ...sim.probes.map((p) => p ?? 0))
  const heat = (p: number) => {
    const t = Math.min(1, (p - 1) / Math.max(1, Math.min(8, maxProbe) - 1))
    return t < 0.01 ? '#ffe9e4' : t < 0.35 ? '#ffb3a4' : t < 0.7 ? '#d03a28' : '#94230f' // più ispezioni, più scuro
  }
  const longest = Math.max(...sim.chains.map((c) => c.length))

  return (
    <div className="grid gap-6">
      <div className="paper-flat flex flex-wrap items-center gap-4 p-4">
        <Segmented value={method} options={METHODS} onChange={setMethod} label="Gestione delle collisioni" />
        <label className="inline-flex items-center gap-2 text-sm font-semibold">
          m =
          <select value={m} onChange={(e) => setM(Number(e.target.value))} className="field !py-1">
            {[13, 31, 61, 97].map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        </label>
        <label className="inline-flex items-center gap-2 text-sm font-semibold">
          α = <output className="w-10 font-mono">{alpha.toFixed(2)}</output>
          <input type="range" min={0.05} max={method === 'chain' ? 2 : 0.95} step={0.05} value={Math.min(alpha, method === 'chain' ? 2 : 0.95)} onChange={(e) => setAlpha(Number(e.target.value))} aria-label="Fattore di carico" />
        </label>
        <button onClick={() => setSeed((s) => s + 1)} className="btn btn-sm">
          <RotateCcw size={14} /> Altre chiavi
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 2xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <section className="paper p-5">
          <h3 className="font-display text-xl font-semibold">
            La tabella ha {sim.n} chiavi in {m} celle
          </h3>
          {method === 'chain' ? (
            <div className="mt-3 flex items-end gap-[3px] overflow-x-auto pb-1" style={{ height: 180 }} role="img" aria-label={`Lunghezza delle liste, la più lunga ha ${longest} elementi`}>
              {sim.chains.map((c, i) => (
                <motion.div key={i} layout className="flex min-w-[8px] flex-1 flex-col-reverse gap-[2px]" title={`slot ${i}, ${c.length} elementi`}>
                  {c.map((_, k) => (
                    <div key={k} className="h-[10px] rounded-[2px] border border-line" style={{ background: k < 1 ? '#4fc0b5' : k < 3 ? '#f7bf3c' : '#d03a28' }} />
                  ))}
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="mt-3 grid gap-[3px]" style={{ gridTemplateColumns: `repeat(${m <= 31 ? Math.min(m, 16) : 20}, minmax(0, 1fr))` }} role="img" aria-label="Celle della tabella colorate per numero di ispezioni all'inserimento">
              {sim.T.map((k, i) => (
                <div key={i} className="grid aspect-square place-items-center rounded-md border-[1.5px] border-line font-mono text-[10px] font-semibold" style={{ background: k === null ? 'white' : heat(sim.probes[i]!), color: k !== null && ['#d03a28', '#94230f'].includes(heat(sim.probes[i]!)) ? '#fff' : undefined }} title={k === null ? `cella ${i} vuota` : `cella ${i} con ${k}, ${sim.probes[i]} ispezioni`}>
                  {k === null ? '' : sim.probes[i]}
                </div>
              ))}
            </div>
          )}
          <dl className="mt-4 grid grid-cols-2 gap-3 text-sm sm:grid-cols-3">
            <div className="rounded-xl border-[1.5px] border-line bg-white p-2">
              <dt className="text-xs font-semibold text-ink-soft">ricerca con successo</dt>
              <dd className="font-display text-2xl font-semibold">{sim.succAvg.toFixed(2)}</dd>
            </div>
            <div className="rounded-xl border-[1.5px] border-line bg-white p-2">
              <dt className="text-xs font-semibold text-ink-soft">ricerca senza successo</dt>
              <dd className="font-display text-2xl font-semibold">{sim.unsAvg.toFixed(2)}</dd>
            </div>
            <div className={`rounded-xl border-[1.5px] border-line p-2 ${sim.failed ? 'bg-red-soft' : 'bg-white'}`}>
              <dt className="text-xs font-semibold text-ink-soft">{method === 'chain' ? 'lista più lunga' : 'chiavi non inserite'}</dt>
              <dd className="font-display text-2xl font-semibold">{method === 'chain' ? longest : sim.failed}</dd>
            </div>
          </dl>
          <p className="mt-3 text-sm text-ink-soft">
            {method === 'linear'
              ? 'Ogni numero dice quante celle si sono guardate prima di trovare posto a quella chiave. Quando la tabella si riempie compaiono i blocchi rossi, che si chiamano agglomerazione primaria.'
              : method === 'quadratic'
                ? 'Con h(k, i) = (k + i²) mod m la sequenza non passa da tutte le celle, quindi oltre α ≈ 0.5 qualche chiave può restare senza posto.'
                : method === 'double'
                  ? 'Il doppio hashing sparpaglia meglio le chiavi ed è quello che si avvicina di più all’hashing uniforme.'
                  : 'Con le liste di trabocco α può superare 1, perché ogni slot tiene in media α chiavi.'}
          </p>
        </section>

        <section className="paper p-5">
          <h3 className="font-display text-xl font-semibold">Ispezioni medie al crescere di α</h3>
          <p className="mt-1 text-sm text-ink-soft">Le linee piene sono misurate su tabelle da 211 celle, quelle tratteggiate sono i limiti teorici{method === 'chain' ? ', cioè Θ(1 + α).' : '. Con l’hashing uniforme sono (1/α)·ln(1/(1−α)) per le ricerche con successo e 1/(1−α) per quelle senza successo.'}</p>
          <div className="mt-2">
            <LineChart series={chart} height={300} title="Ispezioni medie in funzione del fattore di carico" desc="Numero medio di ispezioni misurato per ricerche con e senza successo al variare di alfa, con le curve teoriche." xLabel="fattore di carico α" yLabel="ispezioni" yMax={method === 'chain' ? undefined : 12} fmtX={(x) => x.toFixed(1)} />
          </div>
        </section>
      </div>
    </div>
  )
}

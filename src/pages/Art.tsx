import { ChevronLeft, ChevronRight, Dices, Download, ExternalLink, Plus, RotateCcw } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { RelaxCanvas, type RelaxHandle } from '../art/RelaxCanvas'
import type { RelaxHover, RelaxParams } from '../art/relaxCore'
import { useProgress } from '../lib/progress'

const DEFAULTS = {
  seed: 20260,
  points: 1100,
  neighbors: 4,
  viscosity: 0.7,
  noiseScale: 0.0032,
  reach: 0.42,
  speed: 1,
  halftone: 5,
  maxSources: 4,
}
type P = typeof DEFAULTS

const SLIDERS: { key: keyof P; label: string; min: number; max: number; step: number; hint: string }[] = [
  { key: 'points', label: 'Punti', min: 300, max: 2400, step: 50, hint: 'vertici del grafo' },
  { key: 'neighbors', label: 'Vicini', min: 2, max: 8, step: 1, hint: 'archi per vertice' },
  { key: 'viscosity', label: 'Viscosità', min: 0, max: 1.5, step: 0.05, hint: 'quanto il rumore pesa sugli archi' },
  { key: 'noiseScale', label: 'Grana del terreno', min: 0.001, max: 0.01, step: 0.0002, hint: 'scala del rumore' },
  { key: 'reach', label: 'Portata', min: 0.15, max: 0.9, step: 0.01, hint: 'distanza massima di ogni onda' },
  { key: 'speed', label: 'Velocità', min: 0.2, max: 3, step: 0.1, hint: 'avanzamento del fronte' },
  { key: 'halftone', label: 'Retino', min: 1, max: 10, step: 0.5, hint: 'diametro dei punti' },
  { key: 'maxSources', label: 'Onde visibili', min: 1, max: 7, step: 1, hint: 'prima che le vecchie sbiadiscano' },
]

const PALETTES: { name: string; inks: string[]; paper: string; ink: string }[] = [
  { name: 'Risograph', inks: ['#ff3d9a', '#0a6fd6', '#ffd60a', '#00a35c', '#ff6a2b', '#7445e8', '#009aa1'], paper: '#f3f1fb', ink: '#1d1b4b' },
  { name: 'Due passaggi', inks: ['#ff3d9a', '#0a6fd6'], paper: '#fbf7f2', ink: '#1d1b4b' },
  { name: 'Laguna', inks: ['#009aa1', '#0a6fd6', '#00a35c', '#7445e8'], paper: '#eef7f6', ink: '#0d2b3a' },
  { name: 'Brace', inks: ['#dc2434', '#ff6a2b', '#ffd60a'], paper: '#fff6ec', ink: '#3a1420' },
]

export default function Art() {
  const { flag } = useProgress()
  const ref = useRef<HTMLDivElement>(null)
  const canvas = useRef<RelaxHandle>(null)
  const [p, setP] = useState<P>(DEFAULTS)
  const [pal, setPal] = useState(0)
  const [hover, setHover] = useState<RelaxHover | null>(null)
  const [waves, setWaves] = useState(0)
  const [jump, setJump] = useState('')
  const first = useRef(true)

  // ogni controllo rigenera la tavola (con un piccolo ritardo per gli slider)
  useEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    const t = window.setTimeout(() => canvas.current?.regenerate({ ...p, ...PALETTES[pal] } as Partial<RelaxParams>), 180)
    return () => window.clearTimeout(t)
  }, [p, pal])
  useEffect(() => {
    if (waves >= 3) flag('art')
  }, [waves >= 3, flag]) // eslint-disable-line react-hooks/exhaustive-deps

  const set = <K extends keyof P>(k: K, v: P[K]) => setP((q) => ({ ...q, [k]: v }))
  const seedTo = (s: number) => set('seed', Math.max(1, Math.min(999999, Math.round(s))))

  return (
    <div>
      <header className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-[clamp(34px,4.6vw,52px)] font-black leading-none" style={{ fontStretch: '118%' }}>
            Rilassamento
          </h1>
          <p className="mt-2 max-w-[64ch] text-[17px] text-ink-soft">Questo disegno è fatto di cammini minimi. Ogni onda è un Dijkstra che parte da un vertice e avanza nell’ordine in cui la coda di priorità estrae gli altri. Gli archi dell’albero dei predecessori compaiono quando vengono raggiunti, e i punti si rimpiccioliscono con la distanza. Tocca il foglio per far partire un’onda.</p>
        </div>
        <a href="./arte/rilassamento.html" target="_blank" rel="noopener" className="btn btn-sm">
          <ExternalLink size={14} /> Versione a schermo intero
        </a>
      </header>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
        <div ref={ref} className="paper relative min-h-[420px] overflow-hidden sm:min-h-[560px] xl:min-h-[680px]" style={{ ['--shadow' as string]: PALETTES[pal].inks[0] }}>
          <RelaxCanvas ref={canvas} className="absolute inset-0" params={{ ...p, ...PALETTES[pal] }} onHover={setHover} onSpawn={setWaves} />
          <div className="pointer-events-none absolute bottom-3 left-3 flex flex-wrap gap-2" aria-live="polite">
            <span className="rounded-full border-2 border-ink bg-white/90 px-3 py-1 text-sm font-bold">seme {p.seed}</span>
            {hover && (
              <span className="rounded-full border-2 border-ink bg-white/90 px-3 py-1 text-sm font-bold">
                <span className="mr-1.5 inline-block h-3 w-3 rounded-full border border-ink align-middle" style={{ background: hover.ink }} />
                D = {hover.d.toFixed(0)} · {hover.hops} archi fino alla sorgente
              </span>
            )}
          </div>
        </div>

        <aside className="flex flex-col gap-4" aria-label="Parametri della tavola">
          <section className="paper-flat p-4">
            <h2 className="font-display text-lg font-black">Seme</h2>
            <div className="mt-2 flex items-center gap-2">
              <button onClick={() => seedTo(p.seed - 1)} className="btn btn-sm !px-2" aria-label="Seme precedente">
                <ChevronLeft size={16} />
              </button>
              <output className="flex-1 rounded-lg border-2 border-ink bg-white py-1 text-center font-mono text-lg font-black">{p.seed}</output>
              <button onClick={() => seedTo(p.seed + 1)} className="btn btn-sm !px-2" aria-label="Seme successivo">
                <ChevronRight size={16} />
              </button>
              <button onClick={() => seedTo(Math.floor(Math.random() * 999999) + 1)} className="btn btn-sm btn-violet !px-2" aria-label="Seme casuale">
                <Dices size={16} />
              </button>
            </div>
            <form
              className="mt-2 flex gap-2"
              onSubmit={(e) => {
                e.preventDefault()
                if (jump) seedTo(Number(jump))
                setJump('')
              }}
            >
              <label className="sr-only" htmlFor="seed-jump">
                Vai al seme
              </label>
              <input id="seed-jump" value={jump} onChange={(e) => setJump(e.target.value.replace(/\D/g, ''))} placeholder="vai al seme…" className="field min-w-0 flex-1 !py-1 font-mono" inputMode="numeric" />
              <button className="btn btn-sm">Vai</button>
            </form>
          </section>

          <section className="paper-flat p-4">
            <h2 className="font-display text-lg font-black">Parametri</h2>
            <div className="mt-2 flex flex-col gap-3">
              {SLIDERS.map((s) => (
                <label key={s.key} className="block text-sm">
                  <span className="flex justify-between font-bold">
                    {s.label}
                    <output className="font-mono text-ink-soft">{s.key === 'noiseScale' ? p[s.key].toFixed(4) : p[s.key]}</output>
                  </span>
                  <input type="range" min={s.min} max={s.max} step={s.step} value={p[s.key]} onChange={(e) => set(s.key, Number(e.target.value))} className="w-full" aria-label={s.label} aria-describedby={`hint-${s.key}`} />
                  <span id={`hint-${s.key}`} className="text-xs text-lead">
                    {s.hint}
                  </span>
                </label>
              ))}
            </div>
          </section>

          <section className="paper-flat p-4">
            <h2 className="font-display text-lg font-black">Inchiostri</h2>
            <div className="mt-2 grid grid-cols-2 gap-2" role="radiogroup" aria-label="Tavolozza">
              {PALETTES.map((pl, i) => (
                <button key={pl.name} role="radio" aria-checked={pal === i} onClick={() => setPal(i)} className={`rounded-xl border-2 p-2 text-left text-xs font-bold ${pal === i ? 'border-ink shadow-[2px_2px_0_#1d1b4b]' : 'border-ink/20'}`} style={{ background: pl.paper }}>
                  <span className="mb-1 flex">
                    {pl.inks.map((c) => (
                      <span key={c} className="-mr-1 h-4 w-4 rounded-full border border-ink mix-blend-multiply" style={{ background: c }} />
                    ))}
                  </span>
                  {pl.name}
                </button>
              ))}
            </div>
          </section>

          <div className="grid grid-cols-2 gap-2">
            <button onClick={() => canvas.current?.spawnCenter()} className="btn btn-pink">
              <Plus size={15} /> Nuova onda
            </button>
            <button onClick={() => canvas.current?.saveImage(`rilassamento-${p.seed}`)} className="btn btn-blue">
              <Download size={15} /> Scarica PNG
            </button>
            <button
              onClick={() => {
                setP(DEFAULTS)
                setPal(0)
              }}
              className="btn col-span-2"
            >
              <RotateCcw size={15} /> Valori iniziali
            </button>
          </div>
        </aside>
      </div>

      <section className="paper-flat mt-8 grid grid-cols-1 gap-5 p-6 md:grid-cols-3">
        <div>
          <h2 className="font-display text-lg font-black">Il grafo</h2>
          <p className="mt-1 text-sm text-ink-soft">I punti sono messi a caso, ma distribuiti in modo uniforme sul foglio, e ognuno è collegato ai più vicini. Il peso di un arco è la sua lunghezza moltiplicata per un rumore che cambia da zona a zona, quindi le onde non sono cerchi.</p>
        </div>
        <div>
          <h2 className="font-display text-lg font-black">L'onda</h2>
          <p className="mt-1 text-sm text-ink-soft">
            È Dijkstra con uno heap binario: il fronte mostra i vertici appena estratti, gli archi disegnati sono quelli dell'albero <code>pred[]</code>. Passa sopra un punto per vedere il suo cammino minimo.
          </p>
        </div>
        <div>
          <h2 className="font-display text-lg font-black">Ripassa la teoria</h2>
          <p className="mt-1 text-sm text-ink-soft">
            Il rilassamento è lo stesso di Bellman-Ford e Floyd-Warshall. Rivedilo nel <Link to="/algoritmo/dijkstra?vista=prova" className="font-bold text-pink-deep underline">Dijkstra interattivo</Link> o nel <Link to="/capitolo/14" className="font-bold text-pink-deep underline">capitolo 14</Link>.
          </p>
        </div>
      </section>
    </div>
  )
}

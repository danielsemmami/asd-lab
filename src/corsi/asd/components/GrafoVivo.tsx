import { useReducedMotion } from 'framer-motion'
import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { bus } from '../../../lib/bus'
import { INK } from '../../../lib/palette'
import { useProgress } from '../../../lib/progress'

/*
  Il grafo che apre la home. I pesi sono le distanze sullo schermo, quindi
  spostando un nodo cambia davvero la risposta dell'algoritmo.
*/
type Punto = [number, number]
type Modo = 'dijkstra' | 'bfs' | 'dfs' | 'mst'
const W = 640
const H = 460
const NODI: Punto[] = [[62, 238], [150, 112], [168, 330], [252, 214], [282, 66], [300, 402], [366, 296], [392, 158], [452, 60], [470, 404], [496, 248], [578, 136], [586, 338], [86, 412], [54, 74]]
const MODI: { id: Modo; nome: string }[] = [
  { id: 'dijkstra', nome: 'Dijkstra' },
  { id: 'bfs', nome: 'Ampiezza' },
  { id: 'dfs', nome: 'Profondità' },
  { id: 'mst', nome: 'Kruskal' },
]
const lungo = (a: Punto, b: Punto) => Math.hypot(a[0] - b[0], a[1] - b[1])
// due nodi sono vicini se nel cerchio che li unisce non ce n'è un terzo
const ARCHI: [number, number][] = NODI.flatMap((a, i) =>
  NODI.flatMap((b, j) => {
    if (j <= i) return []
    const c: Punto = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
    return NODI.some((q, k) => k !== i && k !== j && lungo(q, c) < lungo(a, b) / 2.06) ? [] : [[i, j] as [number, number]]
  }),
)

/** Quando si accende ogni nodo e ogni arco, e qual è il cammino trovato. */
function esegui(modo: Modo, pos: Punto[], da: number, a: number) {
  const peso = ARCHI.map(([u, v]) => Math.max(1, Math.round(lungo(pos[u], pos[v]) / 10)))
  const nodi = new Map<number, number>([[da, 0]])
  const archi = new Map<number, number>()
  let totale = 0
  if (modo === 'mst') {
    const capo = pos.map((_, i) => i)
    const trova = (x: number): number => (capo[x] === x ? x : trova(capo[x]))
    let t = 0
    nodi.clear()
    for (const e of peso.map((_, i) => i).sort((x, y) => peso[x] - peso[y])) {
      const [u, v] = ARCHI[e]
      if (trova(u) === trova(v)) continue
      capo[trova(u)] = trova(v)
      archi.set(e, ++t)
      if (!nodi.has(u)) nodi.set(u, t)
      if (!nodi.has(v)) nodi.set(v, t)
      totale += peso[e]
    }
    return { peso, nodi, archi, via: [...archi.keys()], totale, fine: t }
  }
  const padre = new Map<number, [number, number]>()
  const costo = pos.map((_, i) => (i === da ? 0 : Infinity))
  const chiusi = new Set<number>()
  const lista = [da]
  let t = 0
  while (lista.length) {
    if (modo === 'dijkstra') lista.sort((x, y) => costo[x] - costo[y])
    const u = modo === 'dfs' ? lista.pop()! : lista.shift()!
    if (chiusi.has(u)) continue
    chiusi.add(u)
    nodi.set(u, t)
    const p = padre.get(u)
    if (p) archi.set(p[1], t)
    if (u === a) break
    t++
    ARCHI.forEach(([x, y], e) => {
      const v = x === u ? y : y === u ? x : -1
      if (v < 0 || chiusi.has(v)) return
      const c = modo === 'dijkstra' ? costo[u] + peso[e] : costo[u] + 1
      if (modo !== 'dfs' && c >= costo[v]) return
      costo[v] = c
      padre.set(v, [u, e])
      lista.push(v)
    })
  }
  const via: number[] = []
  for (let x = a; x !== da && padre.has(x); x = padre.get(x)![0]) {
    via.unshift(padre.get(x)![1])
    totale += peso[via[0]]
  }
  return { peso, nodi, archi, via, totale, fine: t }
}

export function GrafoVivo({ children }: { children: ReactNode }) {
  const fermo = useReducedMotion()
  const { flag } = useProgress()
  const [pos, setPos] = useState(NODI)
  const [meta, setMeta] = useState(11)
  const [modo, setModo] = useState<Modo>('dijkstra')
  const [t, setT] = useState(0)
  const [toccato, setToccato] = useState(false)
  const svg = useRef<SVGSVGElement>(null)
  const tira = useRef<{ i: number; x: number; y: number; mosso: boolean } | null>(null)
  const r = useMemo(() => esegui(modo, pos, 0, meta), [modo, pos, meta])
  const ora = fermo ? 99 : t
  const finito = ora > r.fine

  useEffect(() => {
    if (fermo || t > r.fine) return
    const k = window.setTimeout(() => setT(t + 1), t ? 130 : 420)
    return () => window.clearTimeout(k)
  }, [t, r.fine, fermo])
  // finché nessuno lo tocca, ogni tanto cambia arrivo da solo
  useEffect(() => {
    if (toccato || fermo || !finito) return
    const k = window.setTimeout(() => {
      setMeta((m) => [11, 9, 8, 12, 5, 10][([11, 9, 8, 12, 5, 10].indexOf(m) + 1) % 6])
      setT(0)
    }, 4200)
    return () => window.clearTimeout(k)
  }, [toccato, fermo, finito, meta])

  const scegli = (i: number) => {
    setToccato(true)
    if (i === 0 || modo === 'mst') return
    bus.emit({ type: 'sound', kind: 'tick' })
    setMeta(i)
    setT(0)
  }
  const cambia = (m: Modo) => {
    setToccato(true)
    setModo(m)
    setT(0)
    flag(`segreto:grafo-${m}`)
    bus.emit({ type: 'sound', kind: 'tick' })
  }
  const metti = (i: number, x: number, y: number) => setPos((p) => p.map((q, k) => (k === i ? [Math.max(22, Math.min(W - 22, x)), Math.max(22, Math.min(H - 22, y))] : q)))
  const tasti = (e: KeyboardEvent, i: number) => {
    const d = { ArrowUp: [0, -14], ArrowDown: [0, 14], ArrowLeft: [-14, 0], ArrowRight: [14, 0] }[e.key]
    if (d) {
      e.preventDefault()
      setToccato(true)
      metti(i, pos[i][0] + d[0], pos[i][1] + d[1])
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      scegli(i)
    }
  }
  const frase = {
    dijkstra: `Il cammino minimo da A a B misura ${r.totale}. Per esserne sicuro Dijkstra ha chiuso ${r.nodi.size} nodi su ${pos.length}.`,
    bfs: `Da A a B bastano ${r.via.length} archi, meno non si può. In lunghezza però fanno ${r.totale}.`,
    dfs: `La visita in profondità arriva a B dopo ${r.via.length} archi. Trova una strada, non la più corta.`,
    mst: `Con ${r.via.length} archi tutto è collegato e la somma è ${r.totale}, la più piccola possibile.`,
  }[modo]

  return (
    <section className="relative overflow-hidden rounded-[14px] bg-ink text-white">
      <div className="grid items-center lg:grid-cols-[minmax(0,1fr)_minmax(0,1.18fr)]">
        <div className="px-6 pt-8 sm:px-10 sm:pt-11 lg:pb-11 lg:pr-2">{children}</div>
        <div className="px-3 pb-5 pt-3 sm:px-6 lg:pt-6">
          <svg
            ref={svg}
            viewBox={`0 0 ${W} ${H}`}
            className="block w-full select-none overflow-visible"
            role="group"
            aria-label="Grafo da modificare"
            onPointerMove={(e) => {
              const g = tira.current
              if (!g) return
              if (Math.hypot(e.clientX - g.x, e.clientY - g.y) > 5) g.mosso = true
              if (!g.mosso) return
              const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.current!.getScreenCTM()!.inverse())
              setToccato(true)
              setT(99)
              metti(g.i, p.x, p.y)
            }}
            onPointerUp={() => {
              const g = tira.current
              tira.current = null
              if (g && !g.mosso) scegli(g.i)
            }}
            onPointerCancel={() => (tira.current = null)}
          >
            {ARCHI.map(([u, v], e) => {
              const via = finito && r.via.includes(e)
              const visto = (r.archi.get(e) ?? 999) <= ora
              const [a, b] = [pos[u], pos[v]]
              return (
                <g key={e}>
                  {via && <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={INK.yellow} strokeOpacity="0.2" strokeWidth="17" strokeLinecap="round" />}
                  <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={via ? INK.yellow : visto ? INK.teal : '#4a5a80'} strokeWidth={via ? 5 : visto ? 3.4 : 1.8} strokeLinecap="round" style={{ transition: 'stroke 0.25s, stroke-width 0.25s' }} />
                  <text x={(a[0] + b[0]) / 2} y={(a[1] + b[1]) / 2} dy="0.35em" textAnchor="middle" fontSize="15" fontWeight="600" fill={via ? '#fff' : '#aab7d4'} stroke={INK.ink} strokeWidth="6" paintOrder="stroke" pointerEvents="none" style={{ fontFamily: 'var(--font-mono)' }}>
                    {r.peso[e]}
                  </text>
                </g>
              )
            })}
            {pos.map(([x, y], i) => {
              const capo = modo !== 'mst' && (i === 0 || i === meta)
              const visto = (r.nodi.get(i) ?? 999) <= ora
              return (
                <g
                  key={i}
                  transform={`translate(${x} ${y})`}
                  className="tocca !cursor-grab active:!cursor-grabbing"
                  style={{ touchAction: 'none' }}
                  role="button"
                  tabIndex={0}
                  aria-label={i === 0 ? 'Partenza A, le frecce la spostano' : i === meta ? 'Arrivo B, le frecce lo spostano' : `Nodo ${i}, scegli come arrivo`}
                  onPointerDown={(e) => {
                    e.preventDefault()
                    e.currentTarget.setPointerCapture(e.pointerId)
                    tira.current = { i, x: e.clientX, y: e.clientY, mosso: false }
                  }}
                  onKeyDown={(e) => tasti(e, i)}
                >
                  <circle r="27" fill="transparent" />
                  <circle className="anello" r="25" fill="none" stroke="#fff" strokeWidth="3" />
                  {visto && !fermo && <circle key={`${t > 90 ? 'x' : meta}${modo}`} r="13" fill="none" stroke={INK.teal} className="eco" />}
                  <circle className="su" r={capo ? 18 : 12} fill={capo ? INK.yellow : visto ? INK.teal : '#2a3a61'} stroke={capo ? '#fff' : visto ? '#c9f2ec' : '#6d7fa9'} strokeWidth={capo ? 3 : 2} style={{ transition: 'fill 0.25s, stroke 0.25s' }} />
                  {capo && (
                    <text dy="0.36em" textAnchor="middle" fontSize="19" fontWeight="700" fill={INK.ink} pointerEvents="none">
                      {i ? 'B' : 'A'}
                    </text>
                  )}
                </g>
              )
            })}
          </svg>
          <div className="mt-2 flex flex-wrap gap-2 px-1" role="group" aria-label="Algoritmo sul grafo">
            {MODI.map((m) => (
              <button key={m.id} type="button" aria-pressed={modo === m.id} onClick={() => cambia(m.id)} className={`min-h-10 rounded-lg px-3.5 text-[15px] font-semibold transition active:scale-95 ${modo === m.id ? 'bg-yellow text-ink' : 'bg-white/10 hover:bg-white/20'}`}>
                {m.nome}
              </button>
            ))}
          </div>
          <p className="mt-3 min-h-[48px] px-1 text-[15.5px] leading-snug text-[#cdd7ec]" aria-live="polite">
            {finito ? frase : 'Sta cercando.'} {!toccato && finito && 'Trascina un nodo e guarda cosa cambia.'}
          </p>
        </div>
      </div>
    </section>
  )
}

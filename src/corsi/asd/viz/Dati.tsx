import { motion } from 'framer-motion'
import { Minus, Plus, Trash2 } from 'lucide-react'
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react'
import { edgesToString, toGraph } from '../algorithms/graphs'
import { bus } from '../../../lib/bus'
import { makeRng } from '../../../lib/rng'
import type { Algorithm, Field, Input } from '../../../lib/types'

/* I dati di un algoritmo da cambiare con le mani invece che scrivendoli. */
type Cambia = (i: Input) => void

function Voce({ nome, largo, children }: { nome: string; largo?: boolean; children: ReactNode }) {
  nome = nome.replace(/\s*\((valori sep|interi|anche|fino|in ordine|opz|es\.).*\)$/, '').replace(/\[\]$/, '')
  return (
    <div className={largo ? 'min-w-0 flex-[1_1_300px]' : ''}>
      <div className="mb-1.5 text-[14px] font-semibold text-ink-soft">{nome}</div>
      {children}
    </div>
  )
}

const tondo = 'grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-paper-deep transition hover:bg-yellow active:scale-90 disabled:opacity-40'

/* ------------------------------------------------------------------- barre */
function Barre({ v, max, neg, piu, meno, nome, cambia }: { v: number[]; max: number; neg: boolean; piu?: number; meno?: boolean; nome: string; cambia: (v: number[]) => void }) {
  const [bozza, setBozza] = useState(v)
  const tira = useRef<number | null>(null)
  useEffect(() => setBozza(v), [v])
  const hi = Math.max(max, ...v.map(Math.abs))
  const lo = neg ? -hi : 1
  const zero = neg ? 50 : 0
  const alto = (x: number) => (neg ? (Math.abs(x) / hi) * 44 : 6 + (Math.max(0, x) / hi) * 82)
  const leggi = (e: PointerEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    const q = 1 - (e.clientY - r.top) / r.height
    return Math.max(lo, Math.min(hi, Math.round(neg ? ((q - 0.5) / 0.44) * hi : ((q - 0.06) / 0.82) * hi)))
  }
  const metti = (i: number, x: number) => bozza.map((y, k) => (k === i ? x : y))
  return (
    <div>
      <div className="flex h-[148px] gap-1">
        {bozza.map((x, i) => (
          <div
            key={i}
            role="slider"
            tabIndex={0}
            aria-label={`${nome}, posto ${i + 1}`}
            aria-valuemin={lo}
            aria-valuemax={hi}
            aria-valuenow={x}
            className="group relative min-w-0 max-w-[64px] flex-1 cursor-ns-resize touch-none select-none overflow-hidden rounded-xl bg-paper transition-colors hover:bg-paper-deep"
            onPointerDown={(e) => {
              if (e.button) return
              e.currentTarget.setPointerCapture(e.pointerId)
              tira.current = i
              setBozza(metti(i, leggi(e)))
            }}
            onPointerMove={(e) => {
              if (tira.current !== i) return
              const y = leggi(e)
              if (y !== x) setBozza(metti(i, y))
            }}
            onPointerUp={() => {
              tira.current = null
              bus.emit({ type: 'sound', kind: 'tick' })
              cambia(bozza)
            }}
            onPointerCancel={() => {
              tira.current = null
              setBozza(v)
            }}
            onKeyDown={(e: KeyboardEvent) => {
              const d = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1, PageUp: 10, PageDown: -10 }[e.key]
              if (!d) return
              e.preventDefault()
              e.stopPropagation()
              cambia(metti(i, Math.max(lo, Math.min(hi, x + d))))
            }}
          >
            <span className={`absolute inset-x-1 ${x < 0 ? 'rounded-b-lg bg-[#ff9d8a]' : 'rounded-t-lg bg-[var(--accent)]'}`} style={{ height: `${alto(x)}%`, [x < 0 ? 'top' : 'bottom']: `${zero}%` }}>
              <span className={`absolute left-1/2 h-1 w-[46%] -translate-x-1/2 rounded-full bg-white/80 ${x < 0 ? 'bottom-1.5' : 'top-1.5'}`} />
            </span>
            <span className="absolute inset-x-0 text-center font-mono text-[13.5px] font-bold" style={x < 0 ? { top: `calc(${50 + alto(x)}% + 1px)` } : { bottom: `calc(${zero + alto(x)}% + 1px)` }}>
              {x}
            </span>
          </div>
        ))}
        {piu && (
          <div className="flex flex-col justify-end gap-1.5 pl-1">
            <button type="button" className={tondo} disabled={v.length >= piu} onClick={() => cambia([...v, makeRng().int(neg ? -9 : 1, Math.max(9, Math.round(hi * 0.8)))])} aria-label="Aggiungi un numero">
              <Plus size={18} />
            </button>
            {meno && (
              <button type="button" className={tondo} disabled={v.length < 3} onClick={() => cambia(v.slice(0, -1))} aria-label="Togli l’ultimo numero">
                <Minus size={18} />
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------- grafo */
function Grafo({ input, cambia, pesato, orientabile, sorgente }: { input: Input; cambia: Cambia; pesato: boolean; orientabile: boolean; sorgente: boolean }) {
  const g = toGraph(input)
  const [pos, setPos] = useState(g.pos)
  const [scelto, setScelto] = useState<number | null>(null)
  const [arco, setArco] = useState<number | null>(null)
  const svg = useRef<SVGSVGElement>(null)
  const tira = useRef<{ i: number; x: number; y: number; mosso: boolean } | null>(null)
  useEffect(() => {
    setPos(toGraph(input).pos)
    setArco(null)
  }, [input])
  const s = Number(input.s) || 1
  const manda = (edges: typeof g.edges, p = pos, extra: Input = {}) => {
    bus.emit({ type: 'sound', kind: 'tick' })
    cambia({ ...input, n: p.length, edges: edgesToString(edges, pesato), pos: p, ...extra })
  }
  const punto = (e: { clientX: number; clientY: number }): [number, number] => {
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.current!.getScreenCTM()!.inverse())
    return [Math.max(7, Math.min(93, p.x)), Math.max(7, Math.min(93, p.y))]
  }
  const tocca = (v: number) => {
    setArco(null)
    if (scelto === null) return setScelto(v)
    setScelto(null)
    if (scelto === v) return
    const c = g.edges.findIndex((e) => (e.u === scelto && e.v === v) || (!g.directed && e.u === v && e.v === scelto))
    if (c >= 0) setArco(c)
    else manda([...g.edges, { u: scelto, v, w: makeRng().int(1, 9) }])
  }
  const togli = (v: number) => {
    setScelto(null)
    const giu = (x: number) => (x > v ? x - 1 : x)
    manda(g.edges.filter((e) => e.u !== v && e.v !== v).map((e) => ({ ...e, u: giu(e.u), v: giu(e.v) })), pos.filter((_, k) => k !== v - 1), { s: s === v ? 1 : giu(s) })
  }
  const a = arco === null ? undefined : g.edges[arco]
  const nota = scelto !== null ? `Hai preso il ${scelto}. Toccane un altro per collegarli.` : a ? `La strada tra ${a.u} e ${a.v}` : 'Trascina i cerchi per spostarli. Toccane due per collegarli, tocca il vuoto per aggiungerne uno.'
  return (
    <div className="w-full">
      <div className="flex min-h-12 flex-wrap items-center gap-2 text-[15px]" aria-live="polite">
        <span className="mr-auto">{nota}</span>
        {scelto !== null && sorgente && scelto !== s && (
          <button type="button" className="btn btn-sm" onClick={() => (setScelto(null), manda(g.edges, pos, { s: scelto }))}>
            Parti da qui
          </button>
        )}
        {scelto !== null && pos.length > 2 && (
          <button type="button" className={tondo} onClick={() => togli(scelto)} aria-label={`Togli il ${scelto}`}>
            <Trash2 size={17} />
          </button>
        )}
        {a && (
          <>
            {pesato && (
              <>
                <button type="button" className={tondo} onClick={() => manda(g.edges.map((e, k) => (k === arco ? { ...e, w: e.w - 1 } : e)))} aria-label="Pesa di meno">
                  <Minus size={17} />
                </button>
                <b className="w-7 text-center font-mono text-[17px]">{a.w}</b>
                <button type="button" className={tondo} onClick={() => manda(g.edges.map((e, k) => (k === arco ? { ...e, w: e.w + 1 } : e)))} aria-label="Pesa di più">
                  <Plus size={17} />
                </button>
              </>
            )}
            <button type="button" className={tondo} onClick={() => manda(g.edges.filter((_, k) => k !== arco))} aria-label="Togli la strada">
              <Trash2 size={17} />
            </button>
          </>
        )}
      </div>
      <svg
        ref={svg}
        viewBox="0 0 100 100"
        className="mx-auto mt-2 block w-full max-w-[430px] touch-none select-none rounded-2xl bg-paper"
        role="group"
        aria-label="Grafo da modificare"
        onPointerMove={(e) => {
          const t = tira.current
          if (!t) return
          if (Math.hypot(e.clientX - t.x, e.clientY - t.y) > 5) t.mosso = true
          if (t.mosso) setPos(pos.map((q, k) => (k === t.i ? punto(e) : q)))
        }}
        onPointerUp={() => {
          const t = tira.current
          tira.current = null
          if (!t) return
          if (t.mosso) manda(g.edges)
          else tocca(t.i + 1)
        }}
        onPointerCancel={() => (tira.current = null)}
      >
        <rect
          width="100"
          height="100"
          fill="transparent"
          onClick={(e) => {
            if (scelto !== null || arco !== null) {
              setScelto(null)
              setArco(null)
            } else if (pos.length < 10) manda(g.edges, [...pos, punto(e)])
          }}
        />
        <defs>
          <marker id="dati-freccia" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="4.4" markerHeight="4.4" orient="auto-start-reverse">
            <path d="M0,0 L10,5 L0,10 z" fill="#546079" />
          </marker>
        </defs>
        {g.edges.map((e, i) => {
          const [p, q] = [pos[e.u - 1], pos[e.v - 1]]
          if (!p || !q) return null
          const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1
          const [ux, uy] = [(q[0] - p[0]) / l, (q[1] - p[1]) / l]
          const o = g.directed && g.edges.some((x) => x.u === e.v && x.v === e.u) ? 2.4 : 0
          const [x1, y1, x2, y2] = [p[0] + ux * 6 - uy * o, p[1] + uy * 6 + ux * o, q[0] - ux * 7 - uy * o, q[1] - uy * 7 + ux * o]
          const si = arco === i
          const scegli = () => (setArco(si ? null : i), setScelto(null))
          return (
            <g key={`${e.u}-${e.v}`} className="tocca" role="button" tabIndex={0} aria-label={`Strada tra ${e.u} e ${e.v}${pesato ? `, pesa ${e.w}` : ''}`} onClick={scegli} onKeyDown={(k) => (k.key === 'Enter' || k.key === ' ') && (k.preventDefault(), k.stopPropagation(), scegli())}>
              <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="transparent" strokeWidth="9" />
              <line className="anello" x1={x1} y1={y1} x2={x2} y2={y2} stroke="#1c73b3" strokeWidth="4" strokeLinecap="round" />
              <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={si ? '#ee829c' : '#93a3bd'} strokeWidth={si ? 2.2 : 1.3} strokeLinecap="round" markerEnd={g.directed ? 'url(#dati-freccia)' : undefined} />
              {pesato && (
                <g transform={`translate(${(x1 + x2) / 2} ${(y1 + y2) / 2})`}>
                  <rect x="-4.6" y="-3.6" width="9.2" height="7.2" rx="3" fill={si ? '#ee829c' : '#fff'} />
                  <text textAnchor="middle" dy="0.36em" fontSize="5" fontWeight="700" fill="#15213a">{e.w}</text>
                </g>
              )}
            </g>
          )
        })}
        {pos.map((p, i) => {
          const v = i + 1
          return (
            <g
              key={i}
              transform={`translate(${p[0]} ${p[1]})`}
              className="tocca !cursor-grab active:!cursor-grabbing"
              role="button"
              tabIndex={0}
              aria-label={`Cerchio ${v}`}
              aria-pressed={scelto === v}
              onPointerDown={(e) => {
                e.preventDefault()
                e.currentTarget.setPointerCapture(e.pointerId)
                tira.current = { i, x: e.clientX, y: e.clientY, mosso: false }
              }}
              onKeyDown={(k) => (k.key === 'Enter' || k.key === ' ') && (k.preventDefault(), k.stopPropagation(), tocca(v))}
            >
              <circle r="9" fill="transparent" />
              <circle className="anello" r="8" fill="none" stroke="#1c73b3" strokeWidth="1.6" />
              <motion.circle r="6" initial={{ scale: 0 }} animate={{ scale: scelto === v ? 1.18 : 1 }} fill={scelto === v ? '#ee829c' : sorgente && s === v ? '#f7bf3c' : 'var(--accent)'} />
              <text textAnchor="middle" dy="0.36em" fontSize="6" fontWeight="700" fill={scelto === v || (sorgente && s === v) ? '#15213a' : 'var(--on-accent)'} pointerEvents="none">
                {v}
              </text>
            </g>
          )
        })}
      </svg>
      {orientabile && (
        <label className="mt-3 flex min-h-9 w-fit items-center gap-2.5 text-[15px] font-medium">
          <input type="checkbox" checked={g.directed} onChange={(e) => cambia({ ...input, directed: e.target.checked ? 'yes' : 'no' })} /> strade a senso unico
        </label>
      )}
    </div>
  )
}

/* --------------------------------------------------------- operazioni in fila */
function Operazioni({ v, cambia }: { v: string; cambia: (v: string) => void }) {
  const ops = v.match(/push\s*-?\d+|pop/g) ?? []
  const manda = (o: string[]) => cambia(o.join(' '))
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {ops.map((o, i) => (
        <button key={i} type="button" onClick={() => manda(ops.filter((_, k) => k !== i))} title="Tocca per togliere" aria-label={`Togli ${o}`} className={`min-h-9 rounded-lg px-2.5 font-mono text-[14px] font-semibold transition hover:line-through ${o === 'pop' ? 'bg-pink-soft' : 'bg-green-soft'}`}>
          {o}
        </button>
      ))}
      <button type="button" className="btn btn-sm" disabled={ops.length >= 24} onClick={() => manda([...ops, `push ${makeRng().int(1, 60)}`])}>
        <Plus size={15} /> push
      </button>
      <button type="button" className="btn btn-sm" disabled={ops.length >= 24} onClick={() => manda([...ops, 'pop'])}>
        <Plus size={15} /> pop
      </button>
    </div>
  )
}

/* ------------------------------------------------------------ griglia di cifre */
function Griglia({ v, cambia }: { v: string; cambia: (v: string) => void }) {
  const E = v.split(';').map((r) => r.trim().split(/[\s,]+/).filter(Boolean).map(Number))
  return (
    <div className="grid w-fit gap-1" style={{ gridTemplateColumns: `repeat(${E[0].length}, 42px)` }}>
      {E.flatMap((r, i) =>
        r.map((x, j) => (
          <button key={`${i},${j}`} type="button" onClick={() => cambia(E.map((q, a) => q.map((y, b) => (a === i && b === j ? (y + 1) % 10 : y)).join(' ')).join('; '))} className="h-[38px] rounded-lg font-mono text-[16px] font-bold transition active:scale-90" style={{ background: `color-mix(in oklab, var(--accent) ${x * 9}%, #f5f7fa)` }} aria-label={`Riga ${i + 1}, colonna ${j + 1}, vale ${x}. Tocca per aumentare`}>
            {x}
          </button>
        )),
      )}
    </div>
  )
}

/* ------------------------------------------------------------------- insieme */
const COPPIE = ['knapsack', 'huffman'] // qui due file devono restare lunghe uguali

export function Dati({ algo, input, cambia }: { algo: Algorithm; input: Input; cambia: Cambia }) {
  const grafo = algo.fields.find((f) => f.key === 'edges')
  if (grafo) return <Grafo input={input} cambia={cambia} pesato={/peso/.test(grafo.label)} orientabile={algo.fields.some((f) => f.key === 'directed')} sorgente={algo.fields.some((f) => f.key === 's')} />
  const uno = (f: Field) => {
    const v = input[f.key]
    const metti = (x: unknown) => cambia({ ...input, [f.key]: x })
    if (f.type === 'numbers') {
      const lista: number[] = Array.isArray(v) ? v : []
      // quali chiavi togliere si sceglie tra quelle che ci sono
      if (Array.isArray(input.keys) && f.key !== 'keys')
        return (
          <Voce key={f.key} nome={f.label} largo>
            <div className="flex flex-wrap gap-1.5">
              {[...new Set(input.keys as number[])].map((k) => {
                const n = lista.indexOf(k)
                return (
                  <button key={k} type="button" aria-pressed={n >= 0} disabled={n < 0 && lista.length >= (f.maxLen ?? 6)} onClick={() => metti(n >= 0 ? lista.filter((x) => x !== k) : [...lista, k])} className={`min-h-10 min-w-10 rounded-xl px-2.5 font-mono text-[15px] font-bold transition active:scale-90 ${n >= 0 ? 'bg-pink' : 'bg-paper-deep hover:bg-pink-soft'}`}>
                    {k}
                    {n >= 0 && <span className="ml-1.5 text-[12px]">{n + 1}°</span>}
                  </button>
                )
              })}
            </div>
          </Voce>
        )
      const base: number[] = algo.defaults[f.key]
      const m = Math.max(...base.map(Math.abs))
      const libero = !COPPIE.includes(algo.id)
      return (
        <Voce key={f.key} nome={f.label} largo>
          <Barre v={lista} max={m < 10 ? 12 : Math.ceil((m * 1.2) / 10) * 10} neg={base.some((x) => x < 0)} piu={libero ? (f.maxLen ?? 14) : undefined} meno={libero} nome={f.label} cambia={metti} />
          {(f.maxLen ?? 0) >= 10 && algo.id !== 'binary-search' && (
            <div className="mt-2.5 flex flex-wrap gap-2">
              <button type="button" className="chip" onClick={() => metti([...lista].sort((a, b) => a - b))}>In ordine</button>
              <button type="button" className="chip" onClick={() => metti([...lista].sort((a, b) => b - a))}>Al contrario</button>
              <button type="button" className="chip" onClick={() => metti(makeRng().shuffle(lista))}>Mescola</button>
            </div>
          )}
        </Voce>
      )
    }
    if (f.type === 'number') {
      const x = Number(v) || 0
      const lim = (y: number) => Math.max(f.min ?? -999, Math.min(f.max ?? 9999, y))
      const salto = (f.max ?? 0) > 500 ? 10 : 1
      return (
        <Voce key={f.key} nome={f.label}>
          <div className="flex items-center gap-1.5">
            <button type="button" className={tondo} disabled={x <= (f.min ?? -999)} onClick={() => metti(lim(x - salto))} aria-label={`${f.label}, di meno`}>
              <Minus size={18} />
            </button>
            <motion.b key={x} initial={{ scale: 1.35 }} animate={{ scale: 1 }} className="min-w-12 text-center font-mono text-[21px]" aria-live="polite">
              {x}
            </motion.b>
            <button type="button" className={tondo} disabled={x >= (f.max ?? 9999)} onClick={() => metti(lim(x + salto))} aria-label={`${f.label}, di più`}>
              <Plus size={18} />
            </button>
          </div>
        </Voce>
      )
    }
    if (f.type === 'select')
      return (
        <Voce key={f.key} nome={f.label} largo={f.options.length > 3}>
          <div className="flex flex-wrap gap-1.5" role="group" aria-label={f.label}>
            {f.options.map((o) => (
              <button key={o.value} type="button" aria-pressed={v === o.value} onClick={() => metti(o.value)} className={`min-h-10 rounded-xl px-3 text-[14.5px] font-semibold transition active:scale-95 ${v === o.value ? 'bg-pine text-white' : 'bg-paper-deep hover:bg-yellow-soft'}`}>
                {o.label}
              </button>
            ))}
          </div>
        </Voce>
      )
    if (f.key === 'ops' && /push/.test(f.label))
      return (
        <Voce key={f.key} nome="Cosa succede, un’operazione dopo l’altra" largo>
          <Operazioni v={String(v)} cambia={metti} />
        </Voce>
      )
    if (f.key === 'E')
      return (
        <Voce key={f.key} nome="Tocca una casella per farla pesare di più">
          <Griglia v={String(v)} cambia={metti} />
        </Voce>
      )
    return (
      <Voce key={f.key} nome={f.label} largo>
        <input value={String(v ?? '')} maxLength={'maxLen' in f ? f.maxLen : undefined} onChange={(e) => metti(e.target.value)} className="field w-full font-mono text-[16px]" aria-label={f.label} />
      </Voce>
    )
  }
  return <div className="flex flex-wrap items-start gap-x-8 gap-y-5">{algo.fields.map(uno)}</div>
}

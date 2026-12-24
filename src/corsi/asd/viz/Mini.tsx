import { useInView, useReducedMotion } from 'framer-motion'
import { memo, useEffect, useMemo, useRef, useState } from 'react'
import type { Algorithm, ArrayView, Tone, View } from '../../../lib/types'
import { edgeColor } from '../../../viz/tones'
import { layoutTree } from '../../../viz/Views'

/*
  La stessa animazione della pagina di un algoritmo, ridisegnata in piccolo per
  le schede. Niente scritte lunghe, solo le forme che si muovono.
*/
const W = 240
const H = 132
const testo = { fontFamily: "'Atkinson Hyperlegible Mono Variable', monospace", fontWeight: 700 }
const muovi = { transition: 'transform .34s cubic-bezier(.3,1.3,.5,1)' }
const tinta = { transition: 'fill .25s, stroke .25s, height .3s, y .3s' }

const PIENO: Record<Tone, [string, string]> = {
  idle: ['#a6dbf6', '#15213a'],
  active: ['#f7bf3c', '#15213a'],
  compare: ['#1c73b3', '#ffffff'],
  swap: ['#ee829c', '#15213a'],
  pivot: ['#7550cf', '#ffffff'],
  done: ['#6fc27a', '#15213a'],
  muted: ['#e3efe9', '#7a978a'],
  bad: ['#d03a28', '#ffffff'],
  path: ['#1c73b3', '#ffffff'],
  frontier: ['#f29c55', '#15213a'],
}

/** In un fotogramma con più pezzi si mostra quello che racconta meglio. */
const PESO: Record<View['kind'], number> = { graph: 9, pegs: 9, tree: 8, hash: 7, matrix: 6, timeline: 5, array: 4, plot: 6, formula: 0, stack: 0, text: 0, deposito: 0 }
function viste(v: View): View[] {
  if (v.kind !== 'stack') return (v.kind === 'array' && !v.cells.length) || (v.kind === 'tree' && !v.roots.length) ? [] : [v]
  const tutte = v.views.flatMap(viste)
  const max = Math.max(...tutte.map((x) => PESO[x.kind]))
  const scelte = tutte.filter((x) => PESO[x.kind] === max)
  return scelte[0]?.kind === 'array' ? scelte.slice(0, 3) : scelte.slice(0, 1)
}

function Fila({ v, y, h }: { v: ArrayView; y: number; h: number }) {
  const n = v.cells.length
  const passo = Math.min(34, (W - 16) / Math.max(1, n))
  const x0 = (W - passo * n) / 2
  const num = v.cells.map((c) => Number(c.v))
  const barre = h > 60 && num.every((x) => Number.isFinite(x) && x >= 0)
  const max = Math.max(1, ...num)
  const lato = Math.min(passo - 3, h - 4)
  return (
    <g transform={`translate(${x0} ${y})`}>
      {v.cells.map((c, i) => {
        const [f, t] = PIENO[v.tones?.[i] ?? 'idle']
        const alto = barre ? 14 + (num[i] / max) * (h - 20) : lato
        const s = String(c.v)
        return (
          <g key={c.id} style={{ transform: `translate(${i * passo}px, ${barre ? h : h / 2 + alto / 2}px)`, ...muovi }}>
            <rect x="1.5" y={-alto} width={passo - 3} height={alto} rx={barre ? 5 : 6} fill={f} style={tinta} />
            {passo > 13 && <text x={passo / 2} y={barre ? -5 : -alto / 2 + 4} textAnchor="middle" fontSize={Math.min(12.5, (passo * 1.45) / Math.max(1.6, s.length))} fill={t} style={testo}>{s}</text>}
          </g>
        )
      })}
    </g>
  )
}

function Una({ v }: { v: View }) {
  if (v.kind === 'tree') {
    const { pos, width, depth } = layoutTree(v)
    const r = Math.min(13, (W - 20) / width / 2 + 1.5, (H - 14) / (depth + 1) / 2 + 1)
    const px = (x: number) => W / 2 + (x + 0.5 - width / 2) * Math.min(38, (W - 14) / width)
    const py = (y: number) => 8 + r + (depth ? (y * (H - 18 - 2 * r)) / Math.max(2, depth) : 34)
    return (
      <>
        {Object.values(v.nodes).flatMap((n) => n.children.filter((c): c is string => !!c && !!pos[c] && !!pos[n.id]).map((c) => {
          const t = v.edgeTones?.[`${n.id}-${c}`]
          return <line key={`${n.id}-${c}`} x1={px(pos[n.id].x)} y1={py(pos[n.id].y)} x2={px(pos[c].x)} y2={py(pos[c].y)} stroke={t && t !== 'idle' ? edgeColor[t] : '#93a3bd'} strokeWidth={t && t !== 'idle' ? 3.6 : 2.2} strokeLinecap="round" />
        }))}
        {Object.values(v.nodes).map((n) => {
          if (!pos[n.id]) return null
          const [f, t] = PIENO[n.tone ?? 'idle']
          const s = String(n.label)
          return (
            <g key={n.id} style={{ transform: `translate(${px(pos[n.id].x)}px, ${py(pos[n.id].y)}px)`, ...muovi }}>
              <circle r={r} fill={f} style={tinta} />
              {r > 6 && s.length < 5 && <text textAnchor="middle" y={r * 0.35} fontSize={Math.min(12, (r * 2.7) / Math.max(2, s.length))} fill={t} style={testo}>{s}</text>}
            </g>
          )
        })}
      </>
    )
  }
  if (v.kind === 'graph') {
    const px = (x: number) => 22 + x * 1.96
    const py = (y: number) => 4 + y * 1.24
    const d = Object.fromEntries(v.nodes.map((n) => [n.id, n]))
    return (
      <>
        {v.edges.map((e, i) => {
          const t = e.tone ?? 'idle'
          return <line key={i} x1={px(d[e.u].x)} y1={py(d[e.u].y)} x2={px(d[e.v].x)} y2={py(d[e.v].y)} stroke={edgeColor[t]} strokeWidth={t === 'idle' || t === 'muted' ? 2 : 4.6} strokeLinecap="round" style={{ transition: 'stroke .25s, stroke-width .25s' }} />
        })}
        {v.nodes.map((n) => {
          const [f, t] = PIENO[n.tone ?? 'idle']
          return (
            <g key={n.id} transform={`translate(${px(n.x)} ${py(n.y)})`}>
              <circle r="11.5" fill={f} style={tinta} />
              <text textAnchor="middle" y="4.4" fontSize="12.5" fill={t} style={testo}>{n.label}</text>
            </g>
          )
        })}
      </>
    )
  }
  if (v.kind === 'matrix') {
    const R = v.cells.length
    const C = Math.max(...v.cells.map((r) => r.length))
    const cw = Math.min(30, (W - 14) / C)
    const ch = Math.min(25, (H - 12) / R)
    return (
      <g transform={`translate(${(W - cw * C) / 2} ${(H - ch * R) / 2})`}>
        {v.cells.map((riga, r) =>
          riga.map((c, k) => {
            const tono = v.tones?.[`${r},${k}`]
            const [f, t] = tono ? PIENO[tono] : c === null ? ['#eef6f2', '#7a978a'] : PIENO.idle
            const s = c === null ? '' : String(c)
            return (
              <g key={`${r},${k}`} transform={`translate(${k * cw} ${r * ch})`}>
                <rect x="1.2" y="1.2" width={cw - 2.4} height={ch - 2.4} rx="4" fill={f} style={tinta} />
                {cw > 13 && s.length < 4 && <text x={cw / 2} y={ch / 2 + 4} textAnchor="middle" fontSize={Math.min(11.5, ch * 0.6)} fill={t} style={testo}>{s}</text>}
              </g>
            )
          }),
        )}
      </g>
    )
  }
  if (v.kind === 'hash') {
    const n = v.slots.length
    const l = Math.min(30, (W - 12) / n)
    const y = v.chains ? 10 : H / 2 - l / 2 - 6
    return (
      <g transform={`translate(${(W - l * n) / 2} ${y})`}>
        {v.slots.map((s, i) => {
          const tono = v.tones?.[i]
          const [f, t] = tono ? PIENO[tono] : s === null && !v.chains ? ['#e3efe9', '#7a978a'] : PIENO.idle
          return (
            <g key={i} transform={`translate(${i * l} 0)`}>
              <rect x="1.3" width={l - 2.6} height={l + 6} rx="5" fill={f} style={tinta} />
              {s !== null && <text x={l / 2} y={l / 2 + 7} textAnchor="middle" fontSize={l * 0.46} fill={t} style={testo}>{s}</text>}
              {v.chains?.[i].map((k, j) => (
                <g key={`${k}`} transform={`translate(0 ${l + 12 + j * 21})`}>
                  <rect x="1.3" width={l - 2.6} height="17" rx="5" fill="#f7bf3c" />
                  <text x={l / 2} y="12.5" textAnchor="middle" fontSize="10.5" fill="#15213a" style={testo}>{k}</text>
                </g>
              ))}
            </g>
          )
        })}
      </g>
    )
  }
  if (v.kind === 'pegs') {
    const C = ['#ee829c', '#f7bf3c', '#4fc0b5', '#1c73b3', '#d03a28', '#7550cf']
    return (
      <>
        <rect x="10" y={H - 14} width={W - 20} height="6" rx="3" fill="#7a4c2a" />
        {[46, 120, 194].map((x) => <rect key={x} x={x - 2.5} y="24" width="5" height={H - 38} rx="2.5" fill="#996641" />)}
        {v.pegs.flatMap((p, k) => p.map((d, j) => {
          const w = 20 + (d / v.n) * 46
          return <rect key={d} x={-w / 2} width={w} height="17" rx="8.5" fill={C[(d - 1) % 6]} style={{ transform: `translate(${46 + k * 74}px, ${H - 32 - j * 18.5}px)`, ...muovi }} />
        }))}
      </>
    )
  }
  if (v.kind === 'timeline') {
    const tot = v.items.reduce((s, x) => s + x.len, 0) || 1
    let x = 10
    return (
      <>
        {v.items.map((it, i) => {
          const w = (it.len / tot) * (W - 20)
          const da = x
          x += w
          const [f, t] = PIENO[it.tone ?? (['active', 'done', 'swap', 'idle', 'frontier'] as Tone[])[i % 5]]
          return (
            <g key={it.id} style={{ transform: `translate(${da}px, 44px)`, ...muovi }}>
              <rect x="1.3" width={w - 2.6} height="44" rx="8" fill={f} />
              {w > 16 && <text x={w / 2} y="27" textAnchor="middle" fontSize="12.5" fill={t} style={testo}>{it.len}</text>}
            </g>
          )
        })}
      </>
    )
  }
  return null
}

const Disegno = memo(function Disegno({ view }: { view: View }) {
  const vv = viste(view)
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="block w-full overflow-hidden" aria-hidden>
      {vv.length > 1 || vv[0]?.kind === 'array' ? vv.map((v, i) => <Fila key={i} v={v as ArrayView} y={8 + (i * (H - 14)) / vv.length} h={(H - 14) / vv.length - (vv.length > 1 ? 6 : 0)} />) : vv[0] && <Una v={vv[0]} />}
    </svg>
  )
})

const raccontabile = (v: View) => viste(v).some((x) => PESO[x.kind] > 0)

/** L'animazione vera in piccolo. Si muove solo quando è sullo schermo, e corre se ci passi sopra. */
export function Anteprima({ algo, corre }: { algo: Algorithm; corre?: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  const inVista = useInView(ref, { amount: 0.35 })
  const vista = useInView(ref, { once: true, margin: '300px' })
  const fermo = useReducedMotion()
  const quadri = useMemo(() => (vista ? algo.run(algo.defaults).filter((f) => raccontabile(f.view)) : []), [vista, algo])
  const [k, setK] = useState(0)
  useEffect(() => {
    if (quadri.length) setK(Math.floor(quadri.length * 0.4))
  }, [quadri])
  useEffect(() => {
    if (!inVista || fermo || quadri.length < 2) return
    const t = window.setInterval(() => !document.hidden && setK((x) => (x + 1) % (quadri.length + 3)), (corre ? 330 : 720) + (algo.id.length % 5) * 24)
    return () => window.clearInterval(t)
  }, [inVista, fermo, quadri, corre, algo])
  const f = quadri[Math.min(k, quadri.length - 1)]
  return (
    <div ref={ref} style={{ aspectRatio: `${W} / ${H}` }}>
      {f && <Disegno view={f.view} />}
    </div>
  )
}

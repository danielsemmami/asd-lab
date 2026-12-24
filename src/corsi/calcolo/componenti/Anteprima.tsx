import { contours } from 'd3-contour'
import { useInView, useReducedMotion } from 'framer-motion'
import { memo, useEffect, useMemo, useRef, useState } from 'react'
import { texHtml } from '../../../components/Tex'
import type { Algorithm, FormulaView, MatrixView, PlotView, Tinta1, Tone, View } from '../../../lib/types'
import { FONDALI, traccia } from '../../../viz/Piano'

/*
  I fotogrammi veri di un metodo, ridisegnati in piccolo: niente assi né numeri
  sugli assi, solo le forme che si muovono.
*/
const W = 240
const H = 140

const COLORI: Record<Tinta1, string> = { a: 'var(--serie-1)', b: 'var(--serie-2)', c: 'var(--serie-3)', ok: 'var(--serie-5)', ink: 'var(--color-ink)', grigio: 'var(--color-edge)', segno: 'var(--color-segno)' }
const TONI: Record<Tone, [string, string]> = {
  idle: ['#d7eceb', '#0d3b45'],
  active: ['#f4c54a', '#0d3b45'],
  compare: ['#14758c', '#ffffff'],
  swap: ['#f08cab', '#0d3b45'],
  pivot: ['#5a5cab', '#ffffff'],
  done: ['#8fd6b6', '#0d3b45'],
  muted: ['#edf3f1', '#5d7c80'],
  bad: ['#c5332b', '#ffffff'],
  path: ['#14758c', '#ffffff'],
  frontier: ['#ec9b56', '#0d3b45'],
}

type Scena = { tipo: 'piano'; v: PlotView } | { tipo: 'matrici'; v: MatrixView[] } | { tipo: 'formula'; v: FormulaView }
/** Di un fotogramma si tiene il disegno che racconta di più. */
function scena(v: View): Scena | null {
  const tutte: View[] = []
  const apri = (x: View) => (x.kind === 'stack' ? x.views.forEach(apri) : tutte.push(x))
  apri(v)
  const piano = tutte.find((x): x is PlotView => x.kind === 'plot')
  if (piano) return { tipo: 'piano', v: piano }
  const m = tutte.filter((x): x is MatrixView => x.kind === 'matrix' && x.cells.length > 0)
  if (m.length) return { tipo: 'matrici', v: m.slice(0, 3) }
  const f = tutte.find((x): x is FormulaView => x.kind === 'formula')
  return f ? { tipo: 'formula', v: f } : null
}

function PianoMini({ v }: { v: PlotView }) {
  let [x, y] = [v.x, v.y]
  if (v.uguali) {
    const [kx, ky] = [W / (x[1] - x[0]), H / (y[1] - y[0])]
    const allarga = (a: [number, number], k: number): [number, number] => [(a[0] + a[1]) / 2 - ((a[1] - a[0]) / 2) * k, (a[0] + a[1]) / 2 + ((a[1] - a[0]) / 2) * k]
    if (kx > ky) x = allarga(x, kx / ky)
    else y = allarga(y, ky / kx)
  }
  const chiudi = (n: number) => Math.max(-900, Math.min(900, n))
  const X = (t: number) => chiudi(((t - x[0]) / (x[1] - x[0])) * W)
  const l = Math.log10
  const Y = (t: number) => chiudi(v.logY ? H - ((l(Math.max(1e-300, t)) - l(y[0])) / (l(y[1]) - l(y[0]))) * H : H - ((t - y[0]) / (y[1] - y[0])) * H)
  const [x0, x1, y0, y1] = [...x, ...y]
  const strati = useMemo(() => {
    if (!v.livelli) return []
    const [a, b] = [48, 28]
    const z = Array.from({ length: a * b }, (_, k) => -v.livelli!(x0 + (((k % a) + 0.5) / a) * (x1 - x0), y1 - ((Math.floor(k / a) + 0.5) / b) * (y1 - y0)))
    const s = [...z].sort((p, q) => p - q)
    const soglie = [-1e300, ...Array.from({ length: 8 }, (_, k) => s[Math.floor((1 - ((8 - k - 0.6) / 8) ** 1.35) * (s.length - 1))])]
    return contours().size([a, b]).thresholds(soglie)(z).map((c) => c.coordinates.flat().map((g) => `M${g.map(([p, q]) => `${((p / a) * W).toFixed(1)} ${((q / b) * H).toFixed(1)}`).join('L')}Z`).join(''))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [v.livelli, x0, x1, y0, y1])
  const campiona = (f: (t: number) => number, da = x0, a = x1): [number, number][] => Array.from({ length: 91 }, (_, i) => [da + ((a - da) * i) / 90, f(da + ((a - da) * i) / 90)])
  return (
    <>
      {strati.length > 0 && strati.map((d, i) => <path key={i} d={d} fill={FONDALI[Math.min(FONDALI.length - 1, i)]} stroke="#fff" strokeOpacity="0.45" />)}
      {!v.livelli && !v.logY && y0 < 0 && y1 > 0 && <path d={`M0 ${Y(0)} H${W}`} stroke="var(--color-line)" strokeWidth="1.6" />}
      {!v.livelli && x0 < 0 && x1 > 0 && <path d={`M${X(0)} 0 V${H}`} stroke="var(--color-line)" strokeWidth="1.6" />}
      {v.fasce?.map((f, i) => <path key={i} d={`M${X(f.da)} ${H - 8 - (f.livello ?? 0) * 8} H${X(f.a)}`} stroke={COLORI[f.tinta ?? 'a']} strokeWidth="6" strokeLinecap="round" opacity={f.livello ? 0.4 : 1} />)}
      {v.curve?.map((c, i) => <path key={i} d={traccia(c.pts ?? campiona(c.f!, c.da, c.a), X, Y)} fill="none" stroke={COLORI[c.tinta ?? 'a']} strokeWidth={c.tratti ? 1.8 : 3.2} strokeDasharray={c.tratti ? '4 5' : undefined} strokeLinejoin="round" strokeLinecap="round" />)}
      {v.seg?.map((s, i) => <path key={i} d={`M${X(s.da[0])} ${Y(s.da[1])} L${X(s.a[0])} ${Y(s.a[1])}`} stroke={v.livelli ? '#fff' : COLORI[s.tinta ?? 'a']} strokeWidth="2.6" strokeDasharray={s.tratti ? '4 4' : undefined} strokeLinecap="round" />)}
      {v.punti?.map((p, i) => <circle key={i} cx={X(p.x)} cy={Y(p.y)} r={Math.min(6, (p.r ?? 6) * 0.85)} fill={p.vuoto ? '#fff' : COLORI[p.tinta ?? 'a']} stroke={p.vuoto ? COLORI[p.tinta ?? 'a'] : '#fff'} strokeWidth="1.7" />)}
    </>
  )
}

/** Le frazioni diventano a/b, il resto delle formule in una casella così piccola non si leggerebbe. */
const corto = (c: string | number | null) => {
  if (c === null) return ''
  const s = String(c).replace(/^(-?)\\[td]?frac\{(-?\d+)\}\{(\d+)\}$/, '$1$2/$3')
  return /^-?[\d./]+$/.test(s) ? s.replace('-', '−') : ''
}
function MatriciMini({ v }: { v: MatrixView[] }) {
  const larghe = v.map((m) => Math.max(...m.cells.map((r) => r.length)))
  const spazio = 13
  const lato = Math.min(32, (W - 18 - spazio * (v.length - 1)) / larghe.reduce((a, b) => a + b, 0), (H - 16) / Math.max(...v.map((m) => m.cells.length)))
  let x = (W - larghe.reduce((a, b) => a + b, 0) * lato - spazio * (v.length - 1)) / 2
  return (
    <>
      {v.map((m, k) => {
        const da = x
        x += larghe[k] * lato + spazio
        return (
          <g key={k} transform={`translate(${da} ${(H - m.cells.length * lato) / 2})`}>
            {m.cells.map((riga, i) =>
              riga.map((c, j) => {
                const tono = m.tones?.[`${i},${j}`]
                const s = corto(c)
                const [f, t] = TONI[tono ?? (c === null || c === '' ? 'muted' : 'idle')]
                return (
                  <g key={`${i},${j}`} transform={`translate(${j * lato} ${i * lato})`}>
                    <rect x="1" y="1" width={lato - 2} height={lato - 2} rx="3" fill={f} style={{ transition: 'fill .25s' }} />
                    {lato > 15 && s && <text x={lato / 2} y={lato / 2} dy="0.36em" textAnchor="middle" fontSize={Math.min(lato * 0.56, (lato * 1.5) / Math.max(1.8, s.length))} fontWeight="650" fill={t}>{s}</text>}
                  </g>
                )
              }),
            )}
          </g>
        )
      })}
    </>
  )
}
/** Una formula rimpicciolita fino a starci. Quelle con una freccia vanno su due righe. */
function FormulaMini({ v }: { v: FormulaView }) {
  const box = useRef<HTMLDivElement>(null)
  const [k, setK] = useState(1)
  const tex = v.righe[v.righe.length - 1]
  const righe = tex.includes('\\begin') ? [tex] : tex.split('\\;\\to\\;')
  useEffect(() => {
    const el = box.current?.firstElementChild as HTMLElement | null
    if (el && box.current) setK(Math.min(1.3, (box.current.clientWidth - 22) / Math.max(1, el.offsetWidth), (box.current.clientHeight - 14) / Math.max(1, el.offsetHeight)))
  }, [tex])
  return (
    <div ref={box} className="relative h-full w-full overflow-hidden">
      <span className="absolute left-1/2 top-1/2 flex w-max flex-col items-center gap-2 whitespace-nowrap text-[17px]" style={{ transform: `translate(-50%, -50%) scale(${k})` }}>
        {righe.map((r, i) => <span key={i} dangerouslySetInnerHTML={{ __html: texHtml(r) }} />)}
      </span>
    </div>
  )
}

const Disegno = memo(function Disegno({ s }: { s: Scena }) {
  if (s.tipo === 'formula') return <FormulaMini v={s.v} />
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="block h-full w-full overflow-hidden" aria-hidden>
      {s.tipo === 'piano' ? <PianoMini v={s.v} /> : <MatriciMini v={s.v} />}
    </svg>
  )
})

/** Si muove solo quando è sullo schermo, e va più svelta se ci si passa sopra. */
export function Anteprima({ algo, corre }: { algo: Algorithm; corre?: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  const inVista = useInView(ref, { amount: 0.35 })
  const vista = useInView(ref, { once: true, margin: '300px' })
  const fermo = useReducedMotion()
  const quadri = useMemo(() => (vista ? algo.run(algo.defaults).map((f) => scena(f.view)).filter((s): s is Scena => !!s) : []), [vista, algo])
  // chi ha sia matrici sia formule mostra solo le matrici, così il disegno non salta
  const forti = useMemo(() => {
    const m = quadri.filter((s) => s.tipo !== 'formula')
    return m.length ? m : quadri
  }, [quadri])
  const [k, setK] = useState(0)
  useEffect(() => {
    if (forti.length) setK(Math.floor(forti.length * 0.55))
  }, [forti])
  useEffect(() => {
    if (!inVista || fermo || forti.length < 2) return
    const t = window.setInterval(() => !document.hidden && setK((x) => (x + 1) % (forti.length + 3)), (corre ? 380 : 860) + (algo.id.length % 5) * 24)
    return () => window.clearInterval(t)
  }, [inVista, fermo, forti, corre, algo])
  const s = forti[Math.min(k, forti.length - 1)]
  return (
    <div ref={ref} style={{ aspectRatio: `${W} / ${H}` }} aria-hidden>
      {s && <Disegno s={s} />}
    </div>
  )
}

import { contours } from 'd3-contour'
import { memo, useMemo, type ReactNode } from 'react'
import { tinte } from '../content/capitoli'
import { positivi } from '../num/binario'
import { convolvi, gaussiano } from '../num/immagini'
import { rangoK, svd } from '../num/matrici'
import { adatta } from '../num/modelli'
import { eulero } from '../num/ode'
import { discesa, PAESAGGI } from '../num/ottimo'
import { quadro } from '../num/quadri'
import { Immagine } from './Immagine'

/*
  Una figura per capitolo, calcolata davvero con le stesse funzioni delle
  lezioni. Il disegno è 360 × 220 e riempie lo spazio che trova.
*/
const W = 360
const H = 220
const S = ({ c, children }: { c: string; children: ReactNode }) => (
  <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" className="block h-full w-full" aria-hidden>
    <rect width={W} height={H} fill={c} />
    {children}
  </svg>
)
const via = (p: [number, number][]) => `M${p.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}`
const curva = (f: (x: number) => number, x: [number, number], X: (v: number) => number, Y: (v: number) => number, n = 80) => via(Array.from({ length: n + 1 }, (_, i) => x[0] + ((x[1] - x[0]) * i) / n).map((t): [number, number] => [X(t), Y(f(t))]))

/** I numeri di F(2, 4, −2, 2): fitti vicino allo zero, radi lontano. */
function Numeri() {
  const v = positivi(2, 4, -2, 2)
  const max = v[v.length - 1].v
  return (
    <S c="#14758c">
      <path d={`M0 168 H${W}`} stroke="#fff" strokeWidth="2.5" />
      {v.map((p, i) => (
        <path key={i} d={`M${(18 + (p.v / max) * 324).toFixed(1)} 168 V${168 - 34 - (p.p + 2) * 26}`} stroke={['#f4c54a', '#ffffff', '#9ad7e2', '#ffffff', '#f4c54a'][p.p + 2]} strokeWidth="2.6" strokeLinecap="round" />
      ))}
      <circle cx="18" cy="168" r="6" fill="#fff" />
    </S>
  )
}
/** A[1:4, ::2] su una matrice. */
function Fette() {
  return (
    <S c="#14758c">
      {Array.from({ length: 6 }, (_, i) => Array.from({ length: 9 }, (__, j) => {
        const si = i > 0 && i < 4 && j % 2 === 0
        return <rect key={`${i}${j}`} x={14 + j * 37.5} y={3 + i * 37} width="31" height="31" rx="5" fill={si ? '#f4c54a' : '#ffffff'} opacity={si ? 1 : 0.22} />
      }))}
    </S>
  )
}
/** Tre gruppi e le regioni dei centroidi più vicini. */
function Gruppi() {
  const c: [number, number][] = [[92, 150], [196, 70], [284, 158]]
  const col = ['#f0b27e', '#fbe6d5', '#d98a4e']
  const celle: ReactNode[] = []
  for (let i = 0; i < 30; i++) for (let j = 0; j < 19; j++) {
    const [x, y] = [i * 12 + 6, j * 12 + 6]
    const d = c.map(([a, b]) => Math.hypot(a - x, b - y))
    celle.push(<rect key={`${i}-${j}`} x={i * 12} y={j * 12} width="12.4" height="12.4" fill={col[d.indexOf(Math.min(...d))]} />)
  }
  const punti = c.flatMap(([a, b], k) => Array.from({ length: 11 }, (_, i) => {
    const t = i * 2.4 + k
    const r = 9 + ((i * 37 + k * 11) % 26)
    return <circle key={`${k}${i}`} cx={a + r * Math.cos(t) * 1.25} cy={b + r * Math.sin(t)} r="4.6" fill="#0d3b45" />
  }))
  return <S c="#fbe6d5">{celle}{punti}{c.map(([x, y], k) => <circle key={k} cx={x} cy={y} r="11" fill="none" stroke="#fff" strokeWidth="4" />)}</S>
}
/** Le palle unitarie delle tre norme, una dentro l'altra. */
function Palle() {
  const p = (e: number, r: number) => via(Array.from({ length: 97 }, (_, i): [number, number] => {
    const t = (i / 96) * 2 * Math.PI
    const [x, y] = [Math.cos(t), Math.sin(t)]
    const n = e > 50 ? Math.max(Math.abs(x), Math.abs(y)) : (Math.abs(x) ** e + Math.abs(y) ** e) ** (1 / e)
    return [180 + (r * x) / n, 110 + (r * y) / n]
  }))
  return (
    <S c="#0d3b45">
      <path d={`M0 110 H${W} M180 0 V${H}`} stroke="#2a7784" strokeWidth="2" />
      <path d={p(99, 88)} fill="#14758c" stroke="#7dbabb" strokeWidth="3" />
      <path d={p(2, 88)} fill="#f4c54a" />
      <path d={p(1, 88)} fill="#cf2a63" />
      <circle cx="180" cy="110" r="4.5" fill="#fff" />
    </S>
  )
}
/** L e U fianco a fianco. */
function Triangoli() {
  const n = 6
  const q = 27
  return (
    <S c="#0d3b45">
      {[0, 1].map((k) => Array.from({ length: n * n }, (_, h) => {
        const [i, j] = [Math.floor(h / n), h % n]
        const pieno = k ? j >= i : j <= i
        const diag = i === j
        return <rect key={`${k}${h}`} x={(k ? 189 : 9) + j * q} y={29 + i * q} width={q - 4} height={q - 4} rx="4" fill={diag ? '#f4c54a' : pieno ? (k ? '#7dbabb' : '#cf2a63') : '#ffffff'} opacity={pieno ? 1 : 0.1} />
      }))}
    </S>
  )
}
/** La stessa immagine con 1, 4 e 32 valori singolari. */
function Ranghi() {
  const v = useMemo(() => {
    const A = quadro('fiore', 48, 48)
    const f = svd(A)
    return [1, 4, 32].map((k) => rangoK(f, k))
  }, [])
  return (
    <div className="grid h-full w-full grid-cols-3 content-center gap-[3%] bg-[#0d3b45] px-[5%]">
      {v.map((A, i) => <Immagine key={i} A={A} nome="" className="!border-0" />)}
    </div>
  )
}
/** Due rette quasi parallele, con l'incertezza sul punto di incontro. */
function QuasiParallele() {
  return (
    <S c="#0d3b45">
      {[0, 1].map((k) => {
        const m = k ? -0.36 : -0.52
        const y = (x: number) => 110 + m * (x - 180)
        return (
          <g key={k}>
            <path d={`M0 ${y(0) - 9} L${W} ${y(W) - 9} V${y(W) + 9} L0 ${y(0) + 9}Z`} fill={k ? '#cf2a63' : '#7dbabb'} opacity="0.55" />
            <path d={`M0 ${y(0)} L${W} ${y(W)}`} stroke={k ? '#ff9dbb' : '#d5f0ec'} strokeWidth="3" />
          </g>
        )
      })}
      <path d="M68 168 L180 119 L292 52 L180 101 Z" fill="#f4c54a" opacity="0.9" />
      <circle cx="180" cy="110" r="6" fill="#0d3b45" />
    </S>
  )
}
const NUVOLA: [number, number][] = [[48, 158], [102, 170], [148, 98], [206, 128], [252, 62], [312, 72]]
/** La retta dei minimi quadrati e i quadrati che rende piccoli. */
function Residui() {
  const n = NUVOLA.length
  const [mx, my] = [0, 1].map((k) => NUVOLA.reduce((s, p) => s + p[k], 0) / n)
  const m = NUVOLA.reduce((s, [x, y]) => s + (x - mx) * (y - my), 0) / NUVOLA.reduce((s, [x]) => s + (x - mx) ** 2, 0)
  const r = (x: number) => my + m * (x - mx)
  return (
    <S c="#cf2a63">
      {NUVOLA.map(([x, y], i) => {
        const e = Math.abs(y - r(x))
        return <rect key={i} x={x} y={Math.min(y, r(x))} width={e} height={e} fill="#f7b3c9" opacity="0.75" stroke="#fff" strokeWidth="1.6" />
      })}
      <path d={`M0 ${r(0)} L${W} ${r(W)}`} stroke="#fff" strokeWidth="4" />
      {NUVOLA.map(([x, y], i) => <circle key={i} cx={x} cy={y} r="7.5" fill="#0d3b45" />)}
    </S>
  )
}
/** Grado basso, giusto e troppo alto sugli stessi punti. */
function Gradi() {
  const x = [-0.92, -0.7, -0.5, -0.22, 0.02, 0.24, 0.48, 0.7, 0.9]
  const y = x.map((t, i) => 0.62 * Math.sin(2.9 * t) + [0.12, -0.2, 0.16, -0.14, 0.2, -0.12, 0.17, -0.2, 0.1][i])
  const X = (t: number) => 180 + t * 176
  const Y = (v: number) => 110 - v * 82
  return (
    <S c="#cf2a63">
      <path d={curva(adatta(x, y, 8), [-1.02, 1.02], X, Y, 200)} fill="none" stroke="#f7b3c9" strokeWidth="3.4" strokeLinejoin="round" />
      <path d={curva(adatta(x, y, 3), [-1.02, 1.02], X, Y)} fill="none" stroke="#ffffff" strokeWidth="5" />
      {x.map((t, i) => <circle key={i} cx={X(t)} cy={Y(y[i])} r="7" fill="#0d3b45" />)}
    </S>
  )
}
/** Tre tangenti e si è già sulla radice. */
function Tangenti() {
  const f = (x: number) => 0.16 * x ** 3 - 1.1
  const d = (x: number) => 0.48 * x * x
  const X = (v: number) => 34 + v * 84
  const Y = (v: number) => 158 - v * 26
  const xs = [3.55]
  for (let k = 0; k < 3; k++) xs.push(xs[k] - f(xs[k]) / d(xs[k]))
  return (
    <S c="#5a5cab">
      <path d={`M0 158 H${W}`} stroke="#c9caf0" strokeWidth="2.4" />
      <path d={curva(f, [-0.4, 3.9], X, Y)} fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
      {xs.slice(0, 3).map((x, k) => (
        <g key={k}>
          <path d={`M${X(x)} ${Y(f(x))} L${X(xs[k + 1])} 158`} stroke="#f4c54a" strokeWidth="3.6" strokeLinecap="round" />
          <path d={`M${X(x)} 158 V${Y(f(x))}`} stroke="#c9caf0" strokeWidth="2" strokeDasharray="4 5" />
          <circle cx={X(x)} cy={Y(f(x))} r="6.5" fill="#cf2a63" stroke="#fff" strokeWidth="2" />
        </g>
      ))}
      <circle cx={X(xs[3])} cy="158" r="7.5" fill="#f4c54a" stroke="#0d3b45" strokeWidth="2.4" />
    </S>
  )
}
/** Curve di livello e una discesa. */
function Valle() {
  const { strati, strada } = useMemo(() => {
    const p = PAESAGGI[4]
    const [a, b] = [60, 38]
    const X = (i: number) => -1.9 + (3.8 * i) / (a - 1)
    const Y = (j: number) => 2.6 - (3.2 * j) / (b - 1)
    const z = Array.from({ length: a * b }, (_, k) => -Math.log(0.12 + p.f(X(k % a), Y(Math.floor(k / a)))))
    const soglie = [-9, -3.6, -2.7, -1.9, -1.1, -0.3, 0.6, 1.4]
    const s = contours().size([a, b]).thresholds(soglie)(z).map((c) => c.coordinates.flat().map((g) => `${via(g.map(([x, y]): [number, number] => [(x / a) * W, (y / b) * H]))}Z`).join(''))
    const d = discesa(p.g, [-1.35, 2.15], 0.018, 260).map(([x, y]): [number, number] => [((x + 1.9) / 3.8) * W, ((2.6 - y) / 3.2) * H])
    return { strati: s, strada: d }
  }, [])
  return (
    <S c="#e2e2f5">
      {strati.map((d, i) => <path key={i} d={d} fill={['#dcdcf4', '#c4c5ec', '#a9aae0', '#8c8dd0', '#7072bd', '#5a5cab', '#45478f', '#323372'][i]} stroke="#fff" strokeOpacity="0.45" />)}
      <path d={via(strada)} fill="none" stroke="#fff" strokeWidth="3.4" strokeLinejoin="round" />
      {strada.filter((_, i) => i < 7 || (i < 60 && i % 12 === 0)).map(([x, y], i) => <circle key={i} cx={x} cy={y} r="5" fill="#cf2a63" stroke="#fff" strokeWidth="1.8" />)}
      <circle cx={strada[strada.length - 1][0]} cy={strada[strada.length - 1][1]} r="7.5" fill="#f4c54a" stroke="#0d3b45" strokeWidth="2.4" />
    </S>
  )
}
/** Un campo di pendenze e tre soluzioni di Eulero. */
function Campo() {
  const f = (t: number, y: number) => Math.sin(1.4 * t) * 1.3 - 0.75 * y
  const X = (t: number) => t * 60
  const Y = (y: number) => 110 - y * 56
  const tratti: ReactNode[] = []
  for (let i = 0; i < 15; i++) for (let j = 0; j < 9; j++) {
    const [x, y] = [12 + i * 24, 13 + j * 24.2]
    const m = f(x / 60, (110 - y) / 56)
    const a = Math.atan2(-m * 56, 60)
    tratti.push(<path key={`${i}-${j}`} d={`M${x - 8 * Math.cos(a)} ${y - 8 * Math.sin(a)} L${x + 8 * Math.cos(a)} ${y + 8 * Math.sin(a)}`} stroke="#8fd0b3" strokeWidth="2.4" strokeLinecap="round" />)
  }
  return (
    <S c="#1a7a55">
      {tratti}
      {[1.7, 0.2, -1.6].map((y0, k) => <path key={k} d={via(eulero(f, 0, y0, 0.06, 101).map(([t, y]): [number, number] => [X(t), Y(y)]))} fill="none" stroke={['#fff', '#f4c54a', '#fff'][k]} strokeWidth={k === 1 ? 6 : 3.6} strokeLinecap="round" />)}
    </S>
  )
}
/** Un'immagine, sfocata e poi con i bordi in evidenza. */
function Filtrata() {
  const v = useMemo(() => {
    const A = quadro('mirino', 54, 54)
    const B = convolvi(A, gaussiano(9, 2.2), 'replica')
    const g = convolvi(A, [[-1, 0, 1], [-2, 0, 2], [-1, 0, 1]], 'replica')
    const h = convolvi(A, [[-1, -2, -1], [0, 0, 0], [1, 2, 1]], 'replica')
    return [A, B, g.map((r, i) => r.map((x, j) => Math.min(1, Math.hypot(x, h[i][j]) / 3)))]
  }, [])
  return (
    <div className="grid h-full w-full grid-cols-3 content-center gap-[3%] bg-[#1a7a55] px-[5%]">
      {v.map((A, i) => <Immagine key={i} A={A} nome="" className="!border-0" />)}
    </div>
  )
}
const FIGURE = [Numeri, Fette, Gruppi, Palle, Triangoli, Ranghi, QuasiParallele, Residui, Gradi, Tangenti, Valle, Campo, Filtrata]

export const Copertina = memo(function Copertina({ n, className = '', basso }: { n: number; className?: string; basso?: boolean }) {
  const F = FIGURE[n - 1] ?? Numeri
  return (
    <div className={`pointer-events-none overflow-hidden ${basso ? 'md:rounded-l-(--radius-scheda)' : ''} ${className}`} style={{ background: tinte[n]?.ink }} aria-hidden>
      <F />
    </div>
  )
})

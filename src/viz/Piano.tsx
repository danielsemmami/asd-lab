import { contours } from 'd3-contour'
import { scaleLinear, scaleLog } from 'd3-scale'
import { createContext, useCallback, useContext, useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { M } from '../components/Tex'

/*
  Un piano cartesiano su cui disegnare. Le coordinate dello SVG sono pixel veri:
  sul telefono il grafico si restringe, le scritte restano leggibili. Gli oggetti
  (curve, punti, maniglie) si mettono come figli, in coordinate dei dati.
*/
interface Ctx {
  X: (v: number) => number
  Y: (v: number) => number
  x: [number, number]
  y: [number, number]
  dati: (e: { clientX: number; clientY: number }) => [number, number]
  sopra: HTMLDivElement | null
  largo: number
  alto: number
  liberi: SVGGElement | null // qui si disegna senza essere tagliati dal bordo
  dentro: (px: number, py: number) => boolean
  logX?: boolean
  logY?: boolean
}
const C = createContext<Ctx>(null!)
export const usePiano = () => useContext(C)

export const num = (v: number, c = 3): string => {
  if (!Number.isFinite(v)) return v > 0 ? '∞' : '−∞'
  const a = Math.abs(v)
  if (a !== 0 && (a >= 1e5 || a < 10 ** -c)) {
    const [m, e] = v.toExponential(1).split('e')
    const testa = m.replace('-', '−').replace(/\.0$/, '')
    return `${testa === '1' ? '' : `${testa}·`}10${[...String(Number(e))].map((x) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(x)] ?? '⁻').join('')}`
  }
  return String(Number(v.toFixed(c))).replace('-', '−')
}
/** Lo stesso numero, per KaTeX. */
export const numTex = (v: number, c = 3): string => {
  if (!Number.isFinite(v)) return v > 0 ? '\\infty' : '-\\infty'
  const a = Math.abs(v)
  if (a !== 0 && (a >= 1e5 || a < 10 ** -c)) {
    const [m, e] = v.toExponential(1).split('e')
    return `{${m.replace(/\.0$/, '')} \\cdot 10^{${Number(e)}}}` // fra graffe non va a capo a metà
  }
  return String(Number(v.toFixed(c)))
}

export function useLargo<T extends HTMLElement>(inizio = 640) {
  const ref = useRef<T>(null)
  const [largo, setLargo] = useState(inizio)
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const misura = () => el.clientWidth && setLargo(el.clientWidth)
    misura()
    const ro = new ResizeObserver(misura)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  return [ref, largo] as const
}

interface PianoProps {
  x: [number, number]
  y: [number, number]
  /** altezza in proporzione alla larghezza, con un massimo in pixel */
  forma?: number
  max?: number
  min?: number
  etX?: string // TeX
  etY?: string
  logX?: boolean
  logY?: boolean
  tacche?: boolean | 'x' | 'y'
  griglia?: boolean
  assi?: 'zero' | 'bordo' | 'no'
  /** stessa unità sui due assi: allarga l'intervallo che serve */
  uguali?: boolean
  nome: string // descrizione per chi non vede il disegno
  tocca?: (x: number, y: number) => void
  sfondo?: string
  className?: string
  children: ReactNode
  margini?: Partial<{ l: number; r: number; t: number; b: number }>
}
export function Piano({ x: x0, y: y0, forma = 0.6, max = 420, min = 220, etX, etY, logX, logY, tacche = true, griglia = true, assi = 'zero', uguali, nome, tocca, sfondo, className = '', children, margini }: PianoProps) {
  const [ref, largo] = useLargo<HTMLDivElement>()
  const [sopra, setSopra] = useState<HTMLDivElement | null>(null)
  const [liberi, setLiberi] = useState<SVGGElement | null>(null)
  const svg = useRef<SVGSVGElement>(null)
  const id = useId().replace(/:/g, '')
  const alto = Math.round(Math.max(min, Math.min(max, largo * forma)))
  const conX = tacche === true || tacche === 'x'
  const conY = tacche === true || tacche === 'y'
  const m = { l: conY ? 42 : 8, r: 12, t: 12, b: conX ? 28 : 8, ...margini }
  const [w, h] = [Math.max(40, largo - m.l - m.r), alto - m.t - m.b]
  let [x, y] = [x0, y0]
  if (uguali) {
    const [kx, ky] = [w / (x0[1] - x0[0]), h / (y0[1] - y0[0])]
    const allarga = (a: [number, number], k: number): [number, number] => {
      const c = (a[0] + a[1]) / 2
      const d = ((a[1] - a[0]) / 2) * k
      return [c - d, c + d]
    }
    if (kx > ky) x = allarga(x0, kx / ky)
    else y = allarga(y0, ky / kx)
  }
  const sx = (logX ? scaleLog() : scaleLinear()).domain(x).range([m.l, m.l + w])
  const sy = (logY ? scaleLog() : scaleLinear()).domain(y).range([m.t + h, m.t])
  const scale = (s: typeof sx) => (v: number) => {
    const r = s(v)
    return Number.isFinite(r) ? Math.max(-1e4, Math.min(1e4, r)) : r > 0 ? 1e4 : -1e4
  }
  const [X, Y] = [scale(sx), scale(sy)]
  const quante = (px: number, log?: boolean) => (log ? 6 : Math.max(3, Math.round(px / 70)))
  const tic = (s: typeof sx, px: number, log?: boolean) => {
    const t = s.ticks(quante(px, log))
    if (!log) return t
    const soli = t.filter((v) => Math.abs(Math.log10(v) - Math.round(Math.log10(v))) < 1e-9)
    const passo = Math.ceil(soli.length / Math.max(2, Math.round(px / 62)))
    return soli.filter((_, i) => i % passo === 0)
  }
  const [tx, ty] = [tic(sx, w, logX), tic(sy, h * 1.4, logY)]
  const dati = useCallback(
    (e: { clientX: number; clientY: number }): [number, number] => {
      const b = svg.current!.getBoundingClientRect()
      return [sx.invert(((e.clientX - b.left) / b.width) * largo), sy.invert(((e.clientY - b.top) / b.height) * alto)]
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [largo, alto, x[0], x[1], y[0], y[1], logX, logY],
  )
  // un grafico con dei punti da spostare è un gruppo di comandi, gli altri sono una figura
  useLayoutEffect(() => svg.current?.setAttribute('role', svg.current.querySelector('[tabindex]') ? 'group' : 'img'))
  const ax = assi === 'zero' && !logX && x[0] < 0 && x[1] > 0 ? X(0) : m.l
  const ay = assi === 'zero' && !logY && y[0] < 0 && y[1] > 0 ? Y(0) : m.t + h
  return (
    <C.Provider value={{ X, Y, x, y, dati, sopra, largo, alto, liberi, dentro: (px, py) => px > m.l - 1 && px < m.l + w + 1 && py > m.t - 1 && py < m.t + h + 1, logX, logY }}>
      <div ref={ref} className={`relative w-full select-none ${className}`}>
        <svg ref={svg} width={largo} height={alto} viewBox={`0 0 ${largo} ${alto}`} role="img" aria-label={nome} className={`block max-w-full overflow-visible ${tocca ? 'cursor-crosshair' : ''}`} onClick={tocca ? (e) => { const [a, b] = dati(e); if (a >= x[0] && a <= x[1] && b >= y[0] && b <= y[1]) tocca(a, b) } : undefined}>
          <clipPath id={`c${id}`}>
            <rect x={m.l} y={m.t} width={w} height={h} rx="3" />
          </clipPath>
          <rect x={m.l} y={m.t} width={w} height={h} rx="3" fill={sfondo ?? '#fff'} />
          {griglia && (
            <g stroke="var(--color-rule)" strokeWidth="1">
              {tx.map((t) => <line key={`x${t}`} x1={X(t)} x2={X(t)} y1={m.t} y2={m.t + h} />)}
              {ty.map((t) => <line key={`y${t}`} x1={m.l} x2={m.l + w} y1={Y(t)} y2={Y(t)} />)}
            </g>
          )}
          {assi !== 'no' && (
            <g stroke="var(--color-edge)" strokeWidth="1.3">
              <line x1={m.l} x2={m.l + w} y1={ay} y2={ay} />
              <line x1={ax} x2={ax} y1={m.t} y2={m.t + h} />
            </g>
          )}
          <g clipPath={`url(#c${id})`} data-dentro>
            {children}
          </g>
          {/* i punti sul bordo del disegno si vedono interi */}
          <g ref={setLiberi} />
          <g fill="var(--color-lead)" fontSize="13" className="tabular-nums">
            {conX && tx.map((t) => <text key={t} x={X(t)} y={m.t + h + 18} textAnchor="middle">{num(t)}</text>)}
            {conY && ty.map((t) => <text key={t} x={m.l - 7} y={Y(t)} dy="0.34em" textAnchor="end">{num(t)}</text>)}
          </g>
        </svg>
        <div ref={setSopra} className="pointer-events-none absolute inset-0" />
        {etX && <span className="pointer-events-none absolute text-[15px]" style={{ right: m.r + 4, bottom: m.b + 4 }}><M>{etX}</M></span>}
        {etY && <span className="pointer-events-none absolute text-[15px]" style={{ left: m.l + 7, top: m.t + 2 }}><M>{etY}</M></span>}
      </div>
    </C.Provider>
  )
}

/* ------------------------------------------------------------- disegno */
export function traccia(pts: [number, number][], X: (v: number) => number, Y: (v: number) => number) {
  let d = ''
  let su = false
  for (const [a, b] of pts) {
    if (!Number.isFinite(a) || !Number.isFinite(b)) {
      su = false
      continue
    }
    d += `${su ? 'L' : 'M'}${X(a).toFixed(1)} ${Y(b).toFixed(1)}`
    su = true
  }
  return d
}
export function Curva({ f, pts, colore = 'var(--serie-1)', spesso = 2.6, tratti, n = 260, da, a, opaca = 1, riempi }: { f?: (x: number) => number; pts?: [number, number][]; colore?: string; spesso?: number; tratti?: string; n?: number; da?: number; a?: number; opaca?: number; riempi?: string }) {
  const { X, Y, x } = usePiano()
  const [x1, x2] = [da ?? x[0], a ?? x[1]]
  const p = pts ?? Array.from({ length: n + 1 }, (_, i): [number, number] => { const t = x1 + (i / n) * (x2 - x1); return [t, f!(t)] })
  return <path d={traccia(p, X, Y)} fill={riempi ?? 'none'} stroke={colore} strokeWidth={spesso} strokeDasharray={tratti} strokeLinejoin="round" strokeLinecap="round" opacity={opaca} />
}
export function Tratto({ da, a, colore = 'var(--color-ink)', spesso = 2, tratti, freccia, opaca = 1 }: { da: [number, number]; a: [number, number]; colore?: string; spesso?: number; tratti?: string; freccia?: boolean; opaca?: number }) {
  const { X, Y } = usePiano()
  const [x1, y1, x2, y2] = [X(da[0]), Y(da[1]), X(a[0]), Y(a[1])]
  const L = Math.hypot(x2 - x1, y2 - y1)
  const [u, v] = L ? [(x2 - x1) / L, (y2 - y1) / L] : [0, 0]
  const k = freccia && L > 3 ? Math.min(12, L * 0.6) : 0
  return (
    <g stroke={colore} fill={colore} opacity={opaca}>
      <line x1={x1} y1={y1} x2={x2 - u * k * 0.8} y2={y2 - v * k * 0.8} strokeWidth={spesso} strokeDasharray={tratti} strokeLinecap={freccia ? 'butt' : 'round'} />
      {k > 0 && <path stroke="none" d={`M${x2} ${y2}L${x2 - u * k - v * k * 0.46} ${y2 - v * k + u * k * 0.46}L${x2 - u * k + v * k * 0.46} ${y2 - v * k - u * k * 0.46}Z`} />}
    </g>
  )
}
/** Con `nelGruppo` resta dove è scritto, per seguire la trasparenza di chi lo contiene. */
export function Punto({ x, y, r = 5, colore = 'var(--color-segno)', vuoto, bordo = '#fff', nelGruppo }: { x: number; y: number; r?: number; colore?: string; vuoto?: boolean; bordo?: string; nelGruppo?: boolean }) {
  const { X, Y, liberi, dentro } = usePiano()
  if (!Number.isFinite(x) || !Number.isFinite(y)) return null
  const punto = <circle cx={X(x)} cy={Y(y)} r={r} fill={vuoto ? '#fff' : colore} stroke={vuoto ? colore : bordo} strokeWidth={vuoto ? 2.4 : 1.6} />
  return liberi && !nelGruppo && dentro(X(x), Y(y)) ? createPortal(punto, liberi) : punto
}
/** Formula o testo appoggiato in un punto del piano, con il fondo del foglio. */
export function Nota({ x, y, children, lato = 'su', tex = true, colore, dx = 0, dy = 0, fondo = true }: { x: number; y: number; children: string; lato?: 'su' | 'giu' | 'destra' | 'sinistra' | 'centro'; tex?: boolean; colore?: string; dx?: number; dy?: number; fondo?: boolean }) {
  const { X, Y, sopra, largo, alto } = usePiano()
  const scritta = useRef<HTMLSpanElement>(null)
  const [spinta, setSpinta] = useState(0)
  // vicino ai lati l'etichetta si sposta quanto basta per restare tutta nel disegno
  useLayoutEffect(() => {
    const e = scritta.current
    if (!e) return
    const l = e.offsetWidth
    const da = Math.max(12, Math.min(largo - 12, X(x) + dx)) + (lato === 'destra' ? 10 : lato === 'sinistra' ? -10 - l : -l / 2)
    setSpinta(Math.round(da + l > largo - 2 ? largo - 2 - da - l : da < 2 ? 2 - da : 0))
  })
  if (!sopra || !Number.isFinite(x) || !Number.isFinite(y)) return null
  const T = { su: 'translate(-50%,calc(-100% - 8px))', giu: 'translate(-50%,8px)', destra: 'translate(10px,-50%)', sinistra: 'translate(calc(-100% - 10px),-50%)', centro: 'translate(-50%,-50%)' }[lato]
  const px = Math.max(12, Math.min(largo - 12, X(x) + dx))
  const py = Math.max(8, Math.min(alto - 8, Y(y) + dy))
  return createPortal(
    <span ref={scritta} className={`absolute whitespace-nowrap rounded px-1 text-[15px] leading-tight ${fondo ? 'bg-white/85' : ''}`} style={{ left: px + spinta, top: py, transform: T, color: colore }}>
      {tex ? <M>{children}</M> : children}
    </span>,
    sopra,
  )
}

/** Punto da trascinare, anche con le frecce della tastiera. */
export function Maniglia({ x, y, su, nome, passo = 0.1, asse = 'xy', colore = 'var(--color-segno)', r = 9, limiti }: { x: number; y: number; su: (x: number, y: number) => void; nome: string; passo?: number; asse?: 'xy' | 'x' | 'y'; colore?: string; r?: number; limiti?: { x?: [number, number]; y?: [number, number] } }) {
  const c = usePiano()
  const [preso, setPreso] = useState(false)
  const metti = (a: number, b: number) => {
    const [lx, ly] = [limiti?.x ?? c.x, limiti?.y ?? c.y]
    su(asse === 'y' ? x : Math.max(lx[0], Math.min(lx[1], a)), asse === 'x' ? y : Math.max(ly[0], Math.min(ly[1], b)))
  }
  // quanto è avanti lungo il suo asse, da 0 a 100: vale anche sulle scale logaritmiche, dove il numero vero non direbbe nulla
  const [da, a, qui] = asse === 'y' ? [...(limiti?.y ?? c.y).map(c.Y), c.Y(y)] : [...(limiti?.x ?? c.x).map(c.X), c.X(x)]
  const mosso = (v: number, verso: number, s: number, log?: boolean) => (log ? v * 10 ** verso : v + verso * s)
  const presa = (
    <g
      role="slider"
      tabIndex={0}
      aria-label={nome}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round((100 * (qui - da)) / (a - da || 1))}
      aria-valuetext={asse === 'x' ? num(x) : asse === 'y' ? num(y) : `${num(x)}, ${num(y)}`}
      className="maniglia cursor-grab touch-none outline-none active:cursor-grabbing"
      onPointerDown={(e) => {
        e.stopPropagation()
        ;(e.currentTarget as Element).setPointerCapture(e.pointerId)
        setPreso(true)
      }}
      onPointerMove={(e) => preso && metti(...c.dati(e))}
      onPointerUp={() => setPreso(false)}
      onPointerCancel={() => setPreso(false)}
      onClick={(e) => e.stopPropagation()}
      onKeyDown={(e) => {
        const k = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key]
        if (!k) return
        e.preventDefault()
        const s = e.shiftKey ? passo * 5 : passo
        if (asse === 'x') metti(mosso(x, k[0] || k[1], s, c.logX), y)
        else if (asse === 'y') metti(x, mosso(y, k[1] || k[0], s, c.logY))
        else metti(mosso(x, k[0], s, c.logX), mosso(y, k[1], s, c.logY))
      }}
    >
      <circle cx={c.X(x)} cy={c.Y(y)} r={24} fill="transparent" />
      <circle className="alone" cx={c.X(x)} cy={c.Y(y)} r={r + 6} fill={colore} opacity={preso ? 0.28 : 0.14} />
      <circle cx={c.X(x)} cy={c.Y(y)} r={r} fill={colore} stroke="#fff" strokeWidth="2.2" />
    </g>
  )
  return c.liberi && c.dentro(c.X(x), c.Y(y)) ? createPortal(presa, c.liberi) : presa
}

/** Dal poco profondo al profondo, un colore solo. */
export const FONDALI = ['#e3f0ea', '#c8e2da', '#a5d1cb', '#7dbabb', '#549fa6', '#30818d', '#1a6171', '#0f4655']
/** Curve di livello riempite: più scuro vuol dire più in basso. */
export function Livelli({ f, soglie, colori = FONDALI, linea = '#fff', passo = 7 }: { f: (x: number, y: number) => number; soglie: number[]; colori?: string[]; linea?: string; passo?: number }) {
  const { X, Y, x, y } = usePiano()
  const [w, h] = [Math.abs(X(x[1]) - X(x[0])), Math.abs(Y(y[1]) - Y(y[0]))]
  const [nx, ny] = [Math.max(24, Math.round(w / passo)), Math.max(18, Math.round(h / passo))]
  const chiave = soglie.join()
  const forme = useMemo(() => {
    const z = new Array<number>(nx * ny)
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) z[j * nx + i] = -f(x[0] + ((i + 0.5) / nx) * (x[1] - x[0]), y[1] - ((j + 0.5) / ny) * (y[1] - y[0]))
    // dal più alto al più basso: la prima fascia copre tutto
    const s = [Infinity, ...soglie].sort((a, b) => b - a)
    return contours().size([nx, ny]).thresholds(s.map((v) => (v === Infinity ? -1e300 : -v)))(z).map((c) =>
      c.coordinates.flat().map((a) => `M${a.map(([p, q]) => `${((p / nx) * w).toFixed(1)} ${((q / ny) * h).toFixed(1)}`).join('L')}Z`).join(''),
    )
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [f, chiave, nx, ny, w, h, x[0], x[1], y[0], y[1]])
  return (
    <g transform={`translate(${X(x[0])} ${Y(y[1])})`}>
      {forme.map((d, i) => <path key={i} d={d} fill={colori[Math.min(colori.length - 1, Math.round((i / Math.max(1, forme.length - 1)) * (colori.length - 1)))]} stroke={linea} strokeOpacity="0.5" strokeWidth="0.9" />)}
    </g>
  )
}

/** Valore che insegue quello vero con un piccolo ritardo, per i passaggi animati. */
export function useMorbido(v: number, attivo = true, rapido = 0.18) {
  const [s, setS] = useState(v)
  const ora = useRef(v)
  useEffect(() => {
    if (!attivo || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      ora.current = v
      setS(v)
      return
    }
    let id = 0
    const giro = () => {
      const d = v - ora.current
      if (Math.abs(d) < Math.abs(v || 1) * 1e-3) {
        ora.current = v
        setS(v)
        return
      }
      ora.current += d * rapido
      setS(ora.current)
      id = requestAnimationFrame(giro)
    }
    id = requestAnimationFrame(giro)
    return () => cancelAnimationFrame(id)
  }, [v, attivo, rapido])
  return s
}

import { motion, useReducedMotion } from 'framer-motion'
import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { Link } from 'react-router-dom'
import { Casa, Cipresso, Papera, T } from './disegno'

/*
  Il paesaggio della home. I cipressi sono un array: toccandoli si mettono in
  fila con InsertionSort. Le case e le strade sono un grafo pesato: toccando una
  casa si vede la strada più breve da quella con il camino acceso, trovata con
  Dijkstra.
*/
const W = 1200
const H = 460
const crinale = (x: number) => 234 - 30 * Math.sin((Math.PI * (x - 60)) / 1080)
const profilo = (f: (x: number) => number) => `M-20 ${H + 20} ${Array.from({ length: 63 }, (_, i) => `L${i * 20 - 20} ${f(i * 20 - 20).toFixed(1)}`).join(' ')} L${W + 20} ${H + 20} Z`

const INIZIO = [5, 2, 7, 1, 8, 4, 9, 3, 6]
const VERDI = [T.pino, '#4c7d5f', T.pinoS]
const xDi = (i: number) => 352 + i * 62

/** Tutti gli scambi di InsertionSort, uno per fotogramma. */
function scambi(v: number[]) {
  const a = [...v]
  const out: { ordine: number[]; mosso: number }[] = []
  for (let i = 1; i < a.length; i++)
    for (let j = i; j > 0 && a[j] < a[j - 1]; j--) {
      ;[a[j], a[j - 1]] = [a[j - 1], a[j]]
      out.push({ ordine: [...a], mosso: a[j - 1] })
    }
  return out
}

const CASE: [number, number][] = [
  [366, 418],
  [462, 352],
  [560, 424],
  [650, 346],
  [744, 414],
  [838, 350],
]
// da, a, minuti, curvatura
const STRADE: [number, number, number, number][] = [
  [0, 1, 4, -16],
  [0, 2, 3, 14],
  [1, 2, 2, 12],
  [1, 3, 5, -14],
  [2, 3, 4, 14],
  [2, 4, 6, 16],
  [3, 4, 3, 12],
  [3, 5, 7, -14],
  [4, 5, 2, 14],
]
const curva = ([a, b, , k]: [number, number, number, number], rovescia = false) => {
  const [p, q] = rovescia ? [CASE[b], CASE[a]] : [CASE[a], CASE[b]]
  const [mx, my] = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2 + k]
  return `M${p[0]} ${p[1]} Q${mx} ${my} ${q[0]} ${q[1]}`
}

/** Dijkstra dalla casa 0: distanza e padre di ogni casa. */
function dijkstra() {
  const d = CASE.map((_, i) => (i ? Infinity : 0))
  const padre = CASE.map(() => -1)
  const fuori = new Set(CASE.keys())
  while (fuori.size) {
    const u = [...fuori].reduce((x, y) => (d[y] < d[x] ? y : x))
    fuori.delete(u)
    for (const [a, b, w] of STRADE)
      for (const [x, y] of [[a, b], [b, a]])
        if (x === u && d[u] + w < d[y]) {
          d[y] = d[u] + w
          padre[y] = u
        }
  }
  return { d, padre }
}

const tasto = (fai: () => void) => ({
  role: 'button',
  tabIndex: 0,
  onClick: fai,
  onKeyDown: (e: KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      fai()
    }
  },
})

type Detto = 'inizio' | 'muove' | 'fila' | number

export function Colline() {
  const fermo = useReducedMotion()
  const [ordine, setOrdine] = useState(INIZIO)
  const [mosso, setMosso] = useState(0)
  const [detto, setDetto] = useState<Detto>('inizio')
  const giro = useRef(0)
  const { d, padre } = useMemo(dijkstra, [])
  useEffect(() => () => window.clearInterval(giro.current), [])

  const riordina = () => {
    window.clearInterval(giro.current)
    const passi = scambi(ordine)
    if (!passi.length) {
      setOrdine(INIZIO)
      setMosso(0)
      setDetto('inizio')
      return
    }
    setDetto('muove')
    let k = 0
    giro.current = window.setInterval(() => {
      const p = passi[k++]
      if (p) {
        setOrdine(p.ordine)
        setMosso(p.mosso)
        return
      }
      window.clearInterval(giro.current)
      setMosso(0)
      setDetto('fila')
    }, fermo ? 0 : 270)
  }

  const meta = typeof detto === 'number' ? detto : -1
  const percorso = useMemo(() => {
    const out: string[] = []
    for (let v = meta; v > 0; v = padre[v]) {
      const s = STRADE.find(([a, b]) => (a === v && b === padre[v]) || (b === v && a === padre[v]))!
      out.unshift(curva(s, s[0] === v))
    }
    return out
  }, [meta, padre])

  return (
    <>
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMax slice" className="relative block h-[270px] w-full sm:h-[330px] lg:-mt-16 lg:h-[420px]" role="group" aria-label="Paesaggio con nove cipressi e sei case collegate da strade">
        <defs>
          <filter id="mano" x="-5%" y="-5%" width="110%" height="110%">
            <feTurbulence type="fractalNoise" baseFrequency="0.018" numOctaves="2" seed="4" />
            <feDisplacementMap in="SourceGraphic" scale="7" />
          </filter>
        </defs>
        <g filter="url(#mano)" aria-hidden>
          <path d={profilo((x) => 168 - 34 * Math.sin(x / 150) - 16 * Math.sin(x / 61))} fill="#c6dbd8" />
          <path d={profilo((x) => 208 - 30 * Math.sin((x + 260) / 190))} fill="#b4d1c0" />
          <path d={profilo(crinale)} fill={T.prato} />
          {/* campo di grano a destra */}
          <path d="M900 256 C980 236 1090 238 1230 262 V356 C1100 330 1000 322 884 318 Z" fill={T.grano} />
          {[0, 1, 2, 3, 4].map((i) => (
            <path key={i} d={`M${892 - i} ${268 + i * 11} C1000 ${252 + i * 14} 1110 ${258 + i * 16} 1230 ${276 + i * 17}`} stroke={T.granoS} strokeWidth="3.5" fill="none" />
          ))}
          <path d={profilo((x) => 316 - 16 * Math.sin((x + 90) / 210))} fill={T.pratoS} />
          {/* stagno */}
          <ellipse cx="1062" cy="408" rx="112" ry="30" fill={T.acquaS} />
          <ellipse cx="1056" cy="405" rx="100" ry="24" fill={T.acqua} />
          {/* il melo */}
          <path d="M150 420 C152 380 148 356 150 320 M150 366 L112 326 M150 354 L190 312 M112 326 L88 300 M112 326 L124 288 M190 312 L176 276 M190 312 L222 290" stroke={T.legno} strokeWidth="9" strokeLinecap="round" fill="none" />
          {[[88, 292, 34], [126, 272, 38], [172, 258, 40], [220, 284, 34], [150, 300, 36], [190, 300, 28]].map(([x, y, r], i) => (
            <circle key={i} cx={x} cy={y} r={r} fill={i % 2 ? T.foglia : '#7aab70'} />
          ))}
          {[[84, 300], [118, 262], [140, 298], [168, 250], [186, 288], [222, 292], [104, 280], [206, 262]].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="6.5" fill={T.mela} />
          ))}
          {/* cespugli e fiori */}
          {[[286, 432, 20], [310, 438, 14], [912, 438, 18], [934, 442, 12], [262, 340, 11]].map(([x, y, r], i) => (
            <circle key={i} cx={x} cy={y} r={r} fill={T.foglia} />
          ))}
          {Array.from({ length: 26 }, (_, i) => (
            <circle key={i} cx={(i * 197) % 1180 + 10} cy={372 + ((i * 53) % 80)} r="2.6" fill={i % 3 ? T.bianco : T.grano} />
          ))}
        </g>
        <g transform="translate(1010 402)" aria-hidden>
          {[0, 1, 2, 3].map((i) => (
            <g key={i} transform={`translate(${i * 29} ${i % 2 ? 2 : 0})`}>
              <Papera s={i ? 0.82 : 1.2} />
            </g>
          ))}
        </g>

        {/* strade */}
        <g fill="none" strokeLinecap="round" aria-hidden>
          {STRADE.map((s) => (
            <path key={`${s[0]}${s[1]}`} d={curva(s)} stroke="#e6ebc9" strokeWidth="9" />
          ))}
          {percorso.map((p, i) => (
            <motion.path key={`${meta}-${i}`} d={p} stroke={T.mela} strokeWidth="4.5" initial={{ pathLength: fermo ? 1 : 0, opacity: 0 }} animate={{ pathLength: 1, opacity: 1 }} transition={{ duration: 0.45, delay: i * 0.42, ease: 'linear', opacity: { duration: 0.01, delay: i * 0.42 } }} />
          ))}
        </g>
        {CASE.map(([x, y], i) =>
          i ? (
            <g key={i} transform={`translate(${x} ${y + 6})`} {...tasto(() => setDetto(i))} aria-label={`Casa ${i}, mostra la strada più breve per arrivarci`} aria-pressed={meta === i} className="casa cursor-pointer outline-none">
              <circle cy="-14" r="36" fill="transparent" />
              <circle cy="-14" r="32" className="anello" fill="none" stroke={T.ink} strokeWidth="3" />
              <Casa s={1.22} tetto={meta === i ? T.mela : '#cf7c62'} />
            </g>
          ) : (
            <g key={i} transform={`translate(${x} ${y + 6})`} aria-hidden>
              <path d="M11 -46 c-5 -7 6 -9 1 -17 c-4 -6 4 -8 2 -14" stroke={T.bianco} strokeWidth="3.5" strokeLinecap="round" fill="none" opacity="0.9" />
              <Casa s={1.36} tetto={T.viola} porta={T.grano} />
            </g>
          ),
        )}

        {/* cipressi */}
        <g {...tasto(riordina)} aria-label={detto === 'fila' ? 'Mescola di nuovo i cipressi' : 'Metti in fila i cipressi dal più basso al più alto'} className="cipressi cursor-pointer outline-none">
          <rect x="318" y="50" width="564" height="190" fill="transparent" />
          <rect x="322" y="54" width="556" height="184" rx="18" className="anello" fill="none" stroke={T.ink} strokeWidth="3" />
          {[...INIZIO].map((v) => {
            const i = ordine.indexOf(v)
            return (
              <motion.g key={v} initial={false} animate={{ x: xDi(i), y: crinale(xDi(i)) + 5 }} transition={fermo ? { duration: 0 } : { type: 'spring', stiffness: 240, damping: 24 }}>
                <Cipresso h={34 + v * 11.5} w={1.12} fill={mosso === v ? '#6a9a4f' : VERDI[v % 3]} />
              </motion.g>
            )
          })}
        </g>
      </svg>
      <p className="relative bg-white px-6 py-4 text-[16.5px] leading-relaxed text-ink-soft sm:px-10" aria-live="polite">
        {detto === 'inizio' && 'Tocca i cipressi e si metteranno in fila dal più basso al più alto. Se tocchi una casa, invece, vedrai la strada più breve per arrivarci da quella con il camino acceso.'}
        {detto === 'muove' && 'Ogni cipresso va verso sinistra finché ne trova uno più basso di lui, poi si ferma lì.'}
        {detto === 'fila' && (
          <>
            Ora sono in ordine. Questo modo di fare si chiama InsertionSort ed è lo stesso che si usa con le carte in mano.{' '}
            <Link to="/algoritmo/insertion-sort" className="link">Guardalo un passo alla volta</Link>
          </>
        )}
        {meta > 0 && (
          <>
            Per questa casa servono {d[meta]} minuti, e nessun’altra strada è più corta. L’ha trovata l’algoritmo di Dijkstra, che esplora sempre per primo il posto più vicino.{' '}
            <Link to="/algoritmo/dijkstra" className="link">Scopri come ragiona</Link>
          </>
        )}
      </p>
    </>
  )
}

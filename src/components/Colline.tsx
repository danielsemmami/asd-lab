import { motion, useReducedMotion } from 'framer-motion'
import { Check } from 'lucide-react'
import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { bus, celebrate } from '../lib/bus'
import { useProgress } from '../lib/progress'
import { Casa, Cipresso, Papera, Sole, T } from './disegno'
import { DisegnoPapera } from './Paperella'

/*
  Il paesaggio della home nasconde cinque algoritmi veri. I cipressi si mettono
  in fila con InsertionSort, le case sono un grafo pesato con sopra Dijkstra, le
  papere sono una coda, il melo è uno heap e la sera le finestre si accendono in
  ampiezza.
*/
const W = 1200
const H = 460
const crinale = (x: number) => 234 - 30 * Math.sin((Math.PI * (x - 60)) / 1080)
const lontana = (x: number) => 168 - 34 * Math.sin(x / 150) - 16 * Math.sin(x / 61)
const profilo = (f: (x: number) => number) => `M-20 ${H + 20} ${Array.from({ length: 63 }, (_, i) => `L${i * 20 - 20} ${f(i * 20 - 20).toFixed(1)}`).join(' ')} L${W + 20} ${H + 20} Z`

const INIZIO = [5, 2, 7, 1, 8, 4, 9, 3, 6]
const VERDI = [T.pino, '#3a9c69', T.pinoS]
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

/** BFS dalla casa 0: a quanti archi di distanza sta ogni casa. */
function ampiezza() {
  const liv: number[] = CASE.map((_, i) => (i ? -1 : 0))
  const coda = [0]
  while (coda.length) {
    const u = coda.shift()!
    for (const [a, b] of STRADE)
      for (const [x, y] of [[a, b], [b, a]])
        if (x === u && liv[y] < 0) {
          liv[y] = liv[u] + 1
          coda.push(y)
        }
  }
  return liv
}

// x, y, raggio: il raggio è anche la chiave dello heap
const MELE: [number, number, number][] = [
  [86, 300, 8],
  [118, 264, 11],
  [142, 300, 6.5],
  [168, 252, 9],
  [188, 290, 12.5],
  [222, 290, 7.2],
  [104, 278, 5.6],
]
// fiorellini sparsi, lontani dallo stagno e dal sentiero
const FIORI = Array.from({ length: 110 }, (_, i) => [((i * 0.7549) % 1) * 1190 + 5, 350 + ((i * 0.5698) % 1) * 104]).filter(([x, y]) => !(x > 880 && x < 1140 && y > 366) && !(x > 330 && x < 880 && y > 328 && y < 446) && y > 344 + x * 0.004)

// il cielo dietro al titolo resta libero
const STELLE = Array.from({ length: 60 }, (_, i) => [(i * 37.7) % 100, (i * 23.3) % 54]).filter(([x, y]) => x > 56 || y < 5)

const PAPERE = ['#ffcb3d', T.bianco, '#ffb8ca', '#c9b6f7']
const postoCoda = (i: number) => 964 + i * 34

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

type Segreto = 'cipressi' | 'case' | 'papere' | 'melo' | 'sera'
type Detto = 'inizio' | 'muove' | 'fila' | 'papere' | 'melo' | 'ricresce' | 'sera' | 'giorno' | `cerca-${Segreto}` | number

const SEGRETI: { id: Segreto; nome: string; cerca: string; c: string }[] = [
  { id: 'cipressi', nome: 'InsertionSort', cerca: 'Guarda in cima alla collina, c’è una fila tutta in disordine.', c: '#7bd06a' },
  { id: 'case', nome: 'Dijkstra', cerca: 'Prova a far visita a una delle case con il tetto rosso.', c: '#ff9478' },
  { id: 'papere', nome: 'Coda', cerca: 'Cerca qualcuno che galleggia. Sul telefono fai scorrere il paesaggio verso destra.', c: '#8fd3f4' },
  { id: 'melo', nome: 'Heap', cerca: 'C’è un albero carico di frutti, dalla parte opposta dello stagno.', c: '#ff8fab' },
  { id: 'sera', nome: 'BFS', cerca: 'Per l’ultimo devi far scendere la sera. Chi è che sta lassù?', c: '#c9b6f7' },
]

function Nuvola({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 160 60" className={`nuvola pointer-events-none absolute ${className}`} aria-hidden>
      <path d="M26 54 q-22 0 -22 -16 q0 -15 19 -16 q5 -19 29 -18 q19 1 25 15 q8 -7 20 -4 q13 3 14 15 q21 -2 23 12 q0 12 -18 12 z" fill="#fff" />
    </svg>
  )
}

export function Paesaggio({ children }: { children: ReactNode }) {
  const { p, flag, addXp } = useProgress()
  const fermo = useReducedMotion()
  const [ordine, setOrdine] = useState(INIZIO)
  const [mosso, setMosso] = useState(0)
  const [detto, setDetto] = useState<Detto>('inizio')
  const [coda, setCoda] = useState([0, 1, 2, 3])
  const [salta, setSalta] = useState<[number, number]>([-1, 0]) // chi va in fondo e da quale giro
  const [cadute, setCadute] = useState<number[]>([])
  const [sera, setSera] = useState(false)
  const giro = useRef(0)
  const riga = useRef<HTMLDivElement>(null)
  const vista = useRef<HTMLDivElement>(null)
  const { d, padre } = useMemo(dijkstra, [])
  const livelli = useMemo(ampiezza, [])
  useEffect(() => () => window.clearInterval(giro.current), [])
  // sul telefono il paesaggio è più largo dello schermo: si parte dal centro
  useEffect(() => {
    const v = vista.current
    if (v) v.scrollLeft = (v.scrollWidth - v.clientWidth) / 2
  }, [])

  const trovati = SEGRETI.filter((s) => p.flags[`segreto:${s.id}`]).length
  const trova = (id: Segreto) => {
    if (p.flags[`segreto:${id}`]) return
    flag(`segreto:${id}`)
    addXp(trovati === SEGRETI.length - 1 ? 30 : 5)
    celebrate(riga.current, trovati === SEGRETI.length - 1 ? 2 : 0.8)
    bus.emit({ type: 'sound', kind: trovati === SEGRETI.length - 1 ? 'win' : 'ok' })
  }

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
      const q = passi[k++]
      if (q) {
        setOrdine(q.ordine)
        setMosso(q.mosso)
        return
      }
      window.clearInterval(giro.current)
      setMosso(0)
      setDetto((d) => (d === 'muove' ? 'fila' : d)) // nel frattempo può aver toccato altro
      trova('cipressi')
    }, fermo ? 0 : 270)
  }
  const visita = (i: number) => {
    setDetto(i)
    bus.emit({ type: 'sound', kind: 'pop' })
    trova('case')
  }
  const avanza = () => {
    setSalta(([, n]) => [coda[0], n + 1])
    setCoda(([prima, ...altre]) => [...altre, prima])
    setDetto('papere')
    bus.emit({ type: 'sound', kind: 'qua' })
    trova('papere')
  }
  const scuoti = () => {
    const appese = MELE.map((_, i) => i).filter((i) => !cadute.includes(i))
    bus.emit({ type: 'sound', kind: 'pop' })
    if (!appese.length) {
      setCadute([])
      setDetto('ricresce')
      return
    }
    setCadute([...cadute, appese.reduce((a, b) => (MELE[b][2] > MELE[a][2] ? b : a))])
    setDetto('melo')
    trova('melo')
  }
  const tramonta = () => {
    setSera(!sera)
    setDetto(sera ? 'giorno' : 'sera')
    bus.emit({ type: 'sound', kind: 'tick' })
    if (!sera) trova('sera')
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
  const ultima = cadute.length ? MELE[cadute[cadute.length - 1]] : null
  const buio = sera ? 'brightness(0.52) saturate(0.85) hue-rotate(16deg)' : 'brightness(1) saturate(1) hue-rotate(0deg)'
  const misure = 'block h-[290px] w-[757px] sm:h-[340px] sm:w-full sm:min-w-[887px] lg:h-[430px]'

  return (
    <section className={`relative overflow-hidden rounded-[28px] transition-colors duration-700 ${sera ? 'text-white' : ''}`} style={{ background: 'linear-gradient(180deg, #7fd0f8 0%, #bfe9fd 46%, #e2f6ff 78%)' }}>
      <div className={`pointer-events-none absolute inset-0 transition-opacity duration-700 ${sera ? 'opacity-100' : 'opacity-0'}`} style={{ background: 'linear-gradient(180deg, #17205c 0%, #34378c 45%, #8a5fb0 78%)' }} aria-hidden>
        {STELLE.map(([x, y], i) => (
          <span key={i} className={`absolute rounded-full bg-white ${i % 3 ? '' : 'lucciola'}`} style={{ left: `${x}%`, top: `${y}%`, width: i % 4 ? 2.5 : 4, height: i % 4 ? 2.5 : 4, animationDelay: `${-i * 0.7}s` }} />
        ))}
      </div>
      <div className={`transition-opacity duration-700 ${sera ? 'opacity-20' : ''}`} aria-hidden>
        <Nuvola className="right-[24%] top-[7%] w-40 max-sm:hidden" />
        <Nuvola className="right-[3%] top-[30%] w-32 opacity-90 [animation-delay:-20s] max-sm:top-[38%]" />
        <Nuvola className="left-[48%] top-[38%] w-24 opacity-80 [animation-delay:-33s] max-sm:hidden" />
      </div>
      <button type="button" onClick={tramonta} aria-label={sera ? 'Fai tornare il giorno' : 'Fai scendere la sera'} aria-pressed={sera} className="group absolute right-4 top-4 z-20 h-[76px] w-[76px] rounded-full sm:right-9 sm:top-8 sm:h-32 sm:w-32">
        <motion.svg key={sera ? 'luna' : 'sole'} viewBox="-60 -60 120 120" className="block h-full w-full overflow-visible transition-transform duration-300 group-hover:scale-110" initial={fermo ? false : { y: 70, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ type: 'spring', stiffness: 120, damping: 14 }} aria-hidden>
          {sera ? (
            <>
              <circle r="38" fill="#fff3c9" />
              {[[-12, -10, 8], [12, 8, 6], [-6, 16, 4.5]].map(([x, y, r]) => <circle key={x} cx={x} cy={y} r={r} fill="#f3dd9a" />)}
            </>
          ) : (
            <Sole />
          )}
        </motion.svg>
      </button>
      <div className="relative z-10 px-6 pt-8 sm:px-10 sm:pt-11">{children}</div>

      <div ref={vista} style={{ scrollbarWidth: 'none' }} className="relative overflow-x-auto overflow-y-hidden lg:-mt-20 [&::-webkit-scrollbar]:hidden">
        <div className="relative w-fit sm:w-full">
          {/* lo sfondo sta in un livello suo, così le animazioni non lo ridisegnano */}
          <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMax slice" className={`${misure} transition-[filter] duration-700 will-change-transform`} style={{ filter: buio }} aria-hidden>
            <defs>
              <filter id="mano" x="-5%" y="-5%" width="110%" height="110%">
                <feTurbulence type="fractalNoise" baseFrequency="0.018" numOctaves="2" seed="4" />
                <feDisplacementMap in="SourceGraphic" scale="7" />
              </filter>
            </defs>
            <g filter="url(#mano)">
              <path d={profilo(lontana)} fill="#a9dcee" />
              <path d={profilo((x) => 208 - 30 * Math.sin((x + 260) / 190))} fill="#9ddcc0" />
              <path d={profilo(crinale)} fill={T.prato} />
              {/* campo di grano a destra */}
              <path d="M900 256 C980 236 1090 238 1230 262 V356 C1100 330 1000 322 884 318 Z" fill={T.grano} />
              {[0, 1, 2, 3, 4].map((i) => (
                <path key={i} d={`M${892 - i} ${268 + i * 11} C1000 ${252 + i * 14} 1110 ${258 + i * 16} 1230 ${276 + i * 17}`} stroke={T.granoS} strokeWidth="3.5" fill="none" />
              ))}
              <path d={profilo((x) => 316 - 16 * Math.sin((x + 90) / 210))} fill={T.pratoS} />
              {/* stagno */}
              <ellipse cx="1016" cy="408" rx="118" ry="32" fill={T.acquaS} />
              <ellipse cx="1010" cy="405" rx="106" ry="26" fill={T.acqua} />
              {/* il melo */}
              <g transform="translate(18 0)">
              <path d="M150 420 C152 380 148 356 150 320 M150 366 L112 326 M150 354 L190 312 M112 326 L88 300 M112 326 L124 288 M190 312 L176 276 M190 312 L222 290" stroke={T.legno} strokeWidth="9" strokeLinecap="round" fill="none" />
              {[[88, 292, 34], [126, 272, 38], [172, 258, 40], [220, 284, 34], [150, 300, 36], [190, 300, 28]].map(([x, y, r], i) => (
                <circle key={i} cx={x} cy={y} r={r} fill={i % 2 ? T.foglia : '#7acb63'} />
              ))}
              </g>
              {/* cespugli e fiori */}
              {[[286, 432, 20], [310, 438, 14], [872, 446, 15], [1138, 380, 13]].map(([x, y, r], i) => (
                <circle key={i} cx={x} cy={y} r={r} fill={T.foglia} />
              ))}
              {FIORI.map(([x, y], i) => (
                <circle key={i} cx={x} cy={y} r={i % 3 ? 3 : 3.8} fill={['#ffffff', '#ffcb3d', '#ff8fab', '#ffffff', '#c9b6f7'][i % 5]} />
              ))}
            </g>
          </svg>
          <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMax slice" className={`${misure} absolute inset-0 transition-[filter] duration-700`} style={{ filter: buio }} role="group" aria-label="Paesaggio con nove cipressi, sei case collegate da strade, quattro papere e un melo">
            {/* melo */}
            <g transform="translate(18 0)" {...tasto(scuoti)} aria-label={cadute.length === MELE.length ? 'Fai ricrescere le mele' : 'Scuoti il melo'} className="tocca">
              <ellipse cx="152" cy="300" rx="112" ry="92" fill="transparent" />
              <ellipse cx="152" cy="300" rx="108" ry="88" className="anello" fill="none" stroke={T.ink} strokeWidth="3" />
              {MELE.map(([x, y, r], i) => {
                const k = cadute.indexOf(i)
                return (
                  <motion.g key={i} initial={false} animate={k < 0 ? { x, y, rotate: 0, scale: 1 } : { x: 66 + k * 27, y: 430 + (k % 2) * 7, rotate: 160 }} transition={fermo ? { duration: 0 } : k < 0 ? { duration: 0.4 } : { y: { type: 'spring', stiffness: 130, damping: 9 }, x: { duration: 0.8 }, rotate: { duration: 0.9 } }}>
                    <circle r={r} fill={T.mela} />
                    <circle cx={-r * 0.32} cy={-r * 0.34} r={r * 0.24} fill="#fff" opacity="0.65" />
                    <path d={`M0 ${-r + 1} q1 -5 4 -6`} stroke={T.legno} strokeWidth="2" fill="none" strokeLinecap="round" />
                  </motion.g>
                )
              })}
            </g>

            {/* papere */}
            <g {...tasto(avanza)} aria-label="Fai avanzare la fila delle papere" className="tocca">
              <ellipse cx="1010" cy="396" rx="122" ry="46" fill="transparent" />
              <ellipse cx="1010" cy="396" rx="118" ry="44" className="anello" fill="none" stroke={T.ink} strokeWidth="3" />
              <path d="M928 402 h13 M930 409 h9" stroke="#fff6e3" strokeWidth="5" strokeLinecap="round" />
              {[[966, 420], [1054, 424], [1090, 400]].map(([x, y], i) => <path key={x} d={`M${x} ${y} h26`} stroke="#fff" strokeWidth="2.6" strokeLinecap="round" opacity="0.8" className="onda" style={{ animationDelay: `${-i}s` }} />)}
              {PAPERE.map((c, id) => {
                const i = coda.indexOf(id)
                const y = 404 + (i % 2) * 3
                return (
                  <motion.g key={id} initial={false} animate={{ x: postoCoda(i), y: salta[0] === id && !fermo ? [404, 344, y] : y }} transition={fermo ? { duration: 0 } : { duration: salta[0] === id ? 0.75 : 0.5, ease: 'easeInOut' }}>
                    <Papera s={1.28} fill={c} />
                  </motion.g>
                )
              })}
            </g>

            {/* strade */}
            <g fill="none" strokeLinecap="round" aria-hidden>
              {STRADE.map((s) => (
                <path key={`${s[0]}${s[1]}`} d={curva(s)} stroke="#fbf0cb" strokeWidth="10" />
              ))}
            </g>
            {CASE.map(([x, y], i) =>
              i ? (
                <g key={i} transform={`translate(${x} ${y + 6})`} {...tasto(() => visita(i))} aria-label={`Casa ${i}, mostra la strada più breve per arrivarci`} aria-pressed={meta === i} className="tocca">
                  <circle cy="-14" r="36" fill="transparent" />
                  <circle cy="-14" r="32" className="anello" fill="none" stroke={T.ink} strokeWidth="3" />
                  <g className="su"><Casa s={1.28} tetto={meta === i ? T.viola : ['#f07a55', '#e8503a', '#ff9f43'][i % 3]} /></g>
                </g>
              ) : (
                <g key={i} transform={`translate(${x} ${y + 6})`} aria-hidden>
                  <path d="M11 -46 c-5 -7 6 -9 1 -17 c-4 -6 4 -8 2 -14" stroke={T.bianco} strokeWidth="4" strokeLinecap="round" fill="none" opacity="0.95" className="onda" />
                  <Casa s={1.42} tetto={T.viola} porta={T.grano} />
                </g>
              ),
            )}

            {/* cipressi */}
            <g {...tasto(riordina)} aria-label={detto === 'fila' ? 'Mescola di nuovo i cipressi' : 'Metti in fila i cipressi dal più basso al più alto'} className="tocca">
              <rect x="318" y="50" width="564" height="190" fill="transparent" />
              <rect x="322" y="54" width="556" height="184" rx="18" className="anello" fill="none" stroke={T.ink} strokeWidth="3" />
              {[...INIZIO].map((v) => {
                const i = ordine.indexOf(v)
                return (
                  <motion.g key={v} initial={false} animate={{ x: xDi(i), y: crinale(xDi(i)) + 5 }} transition={fermo ? { duration: 0 } : { type: 'spring', stiffness: 240, damping: 20 }}>
                    <g className="su"><Cipresso h={34 + v * 11.5} w={1.2} fill={mosso === v ? '#ffb224' : VERDI[v % 3]} /></g>
                  </motion.g>
                )
              })}
            </g>
          </svg>
          {/* finestre, lucciole e strada più breve restano accese anche di sera */}
          <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMax slice" className={`${misure} pointer-events-none absolute inset-0`} aria-hidden>
            <g>
              {CASE.map(([x, y], i) => (
                <motion.g key={i} transform={`translate(${x} ${y + 6}) scale(${i ? 1.28 : 1.42})`} initial={false} animate={{ opacity: sera ? 1 : 0 }} transition={{ duration: fermo || !sera ? 0.1 : 0.35, delay: sera && !fermo ? 0.6 + livelli[i] * 0.75 : 0 }}>
                  <circle cx="5" cy="-9" r="25" fill="#ffd95e" opacity="0.28" />
                  <rect x="4" y="-13" width="6.5" height="6.5" fill="#ffe27a" />
                  <path d="M-9 0 v-9 a3.6 3.6 0 0 1 7.2 0 v9 z" fill="#ffe27a" />
                </motion.g>
              ))}
              {sera && Array.from({ length: 14 }, (_, i) => <circle key={i} cx={(i * 173) % 1100 + 50} cy={300 + ((i * 61) % 130)} r="3" fill="#ffe27a" className="lucciola" style={{ animationDelay: `${-i * 0.45}s` }} />)}
            </g>
            <g fill="none" strokeLinecap="round">
              {percorso.map((q, i) => (
                <motion.path key={`${meta}-${i}`} d={q} stroke={sera ? '#ffcb3d' : T.viola} strokeWidth="5.5" initial={{ pathLength: fermo ? 1 : 0, opacity: 0 }} animate={{ pathLength: 1, opacity: 1 }} transition={{ duration: 0.45, delay: i * 0.42, ease: 'linear', opacity: { duration: 0.01, delay: i * 0.42 } }} />
              ))}
            </g>
          </svg>
        </div>
      </div>

      <div ref={riga} className="relative bg-white px-5 py-5 text-ink sm:px-8">
        <div className="flex items-center gap-4">
          <DisegnoPapera umore={trovati === SEGRETI.length ? 'felice' : 'calma'} className="w-16 shrink-0 -scale-x-100 sm:w-20" />
          <p className="min-w-0 flex-1 text-[17px] leading-relaxed" aria-live="polite">
            {detto === 'inizio' && 'Qui dentro si nascondono cinque algoritmi. Tocca quello che vuoi, a partire dai cipressi, e ti racconto chi hai trovato.'}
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
            {detto === 'papere' && (
              <>
                La prima della fila mangia il pane e torna in fondo. È una coda, cioè chi arriva prima esce prima, come alla cassa del supermercato.{' '}
                <Link to="/algoritmo/stack-queue" className="link">Prova a usarla</Link>
              </>
            )}
            {detto === 'melo' && ultima && (
              <>
                {cadute.length === 1 ? 'È caduta la mela più grande.' : cadute.length === MELE.length ? 'Erano tutte. Toccalo ancora e ricrescono.' : 'Di nuovo la più grande tra quelle rimaste.'} L’albero è uno heap, e uno heap tiene sempre il più grande in cima, pronto da prendere.{' '}
                <Link to="/algoritmo/heapify" className="link">Guarda come ci riesce</Link>
              </>
            )}
            {detto === 'ricresce' && 'Le mele sono tornate sui rami. Se tocchi ancora, cade di nuovo la più grande.'}
            {detto === 'sera' && (
              <>
                È scesa la sera. Le finestre si accendono dalla casa con il camino ai suoi vicini, poi ai vicini dei vicini. Si chiama visita in ampiezza, o BFS.{' '}
                <Link to="/algoritmo/bfs" className="link">Guardala su un grafo</Link>
              </>
            )}
            {detto === 'giorno' && 'Buongiorno. C’è ancora qualcosa da toccare qui intorno?'}
            {typeof detto === 'string' && detto.startsWith('cerca-') && SEGRETI.find((s) => detto === `cerca-${s.id}`)?.cerca}
          </p>
        </div>
        <ul className="mt-4 flex flex-wrap gap-2" aria-label={`Hai trovato ${trovati} algoritmi su ${SEGRETI.length}`}>
          {SEGRETI.map((s) => {
            const si = !!p.flags[`segreto:${s.id}`]
            return (
              <li key={s.id}>
                <motion.button type="button" key={String(si)} initial={si && !fermo ? { scale: 0.6 } : false} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 400, damping: 12 }} onClick={() => setDetto(`cerca-${s.id}`)} className="chip !border-transparent !px-3 !py-1 !text-[14.5px]" style={{ background: si ? s.c : 'var(--color-paper-deep)' }}>
                  {si ? <Check size={15} strokeWidth={3.2} aria-label="trovato" /> : <b aria-hidden>?</b>}
                  {si ? s.nome : 'da trovare'}
                </motion.button>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}

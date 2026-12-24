import { motion } from 'framer-motion'
import { useMemo, type ReactNode } from 'react'
import { convolvi, gaussiano } from '../num/immagini'
import { discesa } from '../num/ottimo'
import { quadro } from '../num/quadri'
import { Immagine } from './Immagine'

/*
  Le locandine dei giochi. Il disegno è la meccanica del gioco, calcolata con le
  stesse funzioni dell'app. Stanno ferme in "rest" e si muovono in "hover".
*/
const INK = '#0d3b45'
const LAMPONE = '#cf2a63'
const GIALLO = '#f4c54a'
const MARE = '#14758c'
const cifre = { fontFamily: 'KaTeX_Main, serif' }
const lettere = { fontFamily: 'KaTeX_Math, serif', fontStyle: 'italic' as const }
const codice = { fontFamily: "'Atkinson Hyperlegible Mono Variable', monospace", whiteSpace: 'pre' as const }
const titolo = { fontFamily: "'Anybody Variable', sans-serif", fontWeight: 700 }
const molla = { type: 'spring' as const, stiffness: 240, damping: 20 }

const Svg = ({ children }: { children: ReactNode }) => (
  <svg viewBox="0 0 360 200" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" aria-hidden>
    {children}
  </svg>
)
const via = (p: [number, number][]) => `M${p.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}`

/** Le ellissi sono le vere curve di livello di (x² + 4y²)/2, la strada è quella del gradiente. */
function Golf() {
  const X = (x: number) => 206 + x * 66
  const Y = (y: number) => 104 - y * 66
  const pts = discesa((x, y) => [x, 4 * y], [-2.45, 1.1], 0.42, 12).map(([x, y]): [number, number] => [X(x), Y(y)])
  return (
    <Svg>
      {[3.6, 2.9, 2.3, 1.75, 1.25, 0.8, 0.4].map((r) => <ellipse key={r} cx={X(0)} cy={Y(0)} rx={r * 66} ry={r * 33} fill={INK} fillOpacity="0.13" stroke="#fff" strokeOpacity="0.5" strokeWidth="1.2" />)}
      <motion.path d={via(pts)} fill="none" stroke="#fff" strokeWidth="3" strokeLinejoin="round" variants={{ rest: { pathLength: 1 }, hover: { pathLength: [0, 1], transition: { duration: 1.5, ease: 'easeOut' } } }} />
      <path d={`M${X(0)} ${Y(0)} V34`} stroke={INK} strokeWidth="3" strokeLinecap="round" />
      <path d={`M${X(0) + 1.5} 34 L${X(0) + 42} 47 L${X(0) + 1.5} 60 Z`} fill={LAMPONE} />
      <ellipse cx={X(0)} cy={Y(0)} rx="9" ry="4.5" fill={INK} />
      {pts.slice(1, 7).map(([x, y], i) => <circle key={i} cx={x} cy={y} r="3.4" fill="#fff" />)}
      <motion.circle r="9" fill="#fff" stroke={INK} strokeWidth="2.4" variants={{ rest: { cx: pts[0][0], cy: pts[0][1] }, hover: { cx: pts.map((p) => p[0]), cy: pts.map((p) => p[1]), transition: { duration: 1.5, ease: 'easeOut' } } }} />
    </Svg>
  )
}
function Tessera({ a, b, c = '#fff' }: { a: number; b: number; c?: string }) {
  return (
    <>
      <rect x="-54" y="-30" width="108" height="60" rx="9" fill={c} stroke={INK} strokeWidth="2.6" />
      <path d="M0 -22 V22" stroke={INK} strokeWidth="2" strokeDasharray="1 6" strokeLinecap="round" />
      <text x="-27" y="12" fontSize="35" textAnchor="middle" fill={INK} style={cifre}>{a}</text>
      <text x="27" y="12" fontSize="35" textAnchor="middle" fill={INK} style={cifre}>{b}</text>
    </>
  )
}
function Domino() {
  return (
    <Svg>
      <g transform="translate(66 100)"><Tessera a={3} b={4} /></g>
      <g transform="translate(180 100)"><Tessera a={4} b={2} c={GIALLO} /></g>
      <motion.g variants={{ rest: { x: 288, y: 92, rotate: 68 }, hover: { x: 294, y: 100, rotate: [68, 190, 180], transition: { duration: 0.8 } } }}>
        <Tessera a={5} b={2} />
      </motion.g>
      {[123, 237].map((x) => <circle key={x} cx={x} cy="100" r="5.5" fill={LAMPONE} />)}
    </Svg>
  )
}
function Zero() {
  const f = (x: number) => 104 - 58 * Math.sin((x - 226) / 74) * (1 - x / 1400)
  const pts = Array.from({ length: 92 }, (_, i): [number, number] => [i * 4, f(i * 4)])
  const prove = [64, 150, 300, 256]
  return (
    <Svg>
      <path d="M0 104 H360" stroke={INK} strokeWidth="2.6" />
      <path d={via(pts)} fill="none" stroke={INK} strokeOpacity="0.22" strokeWidth="3" strokeDasharray="2 9" strokeLinecap="round" />
      <motion.path d={via(pts)} fill="none" stroke={LAMPONE} strokeWidth="5" strokeLinecap="round" variants={{ rest: { pathLength: 0, opacity: 0 }, hover: { pathLength: 1, opacity: 1, transition: { duration: 1.1 } } }} />
      {prove.map((x, i) => {
        const su = f(x) < 104
        return (
          <g key={x} transform={`translate(${x} 104)`}>
            <circle r="17" fill={su ? '#fff' : INK} stroke={INK} strokeWidth="2.6" />
            <path d={su ? 'M-7 0 H7 M0 -7 V7' : 'M-7 0 H7'} stroke={su ? INK : '#fff'} strokeWidth="3.4" strokeLinecap="round" />
            <text y="42" textAnchor="middle" fontSize="16" fill={INK} style={cifre}>{i + 1}</text>
          </g>
        )
      })}
      <motion.circle cx="226" cy="104" r="8" fill={GIALLO} stroke={INK} strokeWidth="2.6" variants={{ rest: { scale: 0 }, hover: { scale: 1, transition: { delay: 0.6, ...molla } } }} />
    </Svg>
  )
}
const NUVOLA: [number, number][] = [[46, 150], [82, 122], [118, 141], [150, 96], [188, 112], [222, 72], [256, 88], [296, 44], [322, 58]]
function Occhio() {
  const n = NUVOLA.length
  const mx = NUVOLA.reduce((s, p) => s + p[0], 0) / n
  const my = NUVOLA.reduce((s, p) => s + p[1], 0) / n
  const m = NUVOLA.reduce((s, [x, y]) => s + (x - mx) * (y - my), 0) / NUVOLA.reduce((s, [x]) => s + (x - mx) ** 2, 0)
  const r = (x: number) => my + m * (x - mx)
  return (
    <Svg>
      {NUVOLA.map(([x, y], i) => <motion.path key={i} d={`M${x} ${y} V${r(x)}`} stroke={INK} strokeWidth="2.4" strokeDasharray="3 4" variants={{ rest: { opacity: 0 }, hover: { opacity: 1, transition: { delay: 0.45 } } }} />)}
      <motion.g style={{ originX: `${mx}px`, originY: `${my}px`, transformBox: 'view-box' as never }} variants={{ rest: { rotate: 25, y: 10 }, hover: { rotate: 0, y: 0, transition: molla } }}>
        <path d={`M-40 ${r(-40)} L400 ${r(400)}`} stroke={LAMPONE} strokeWidth="5" />
        {[70, 292].map((x) => <circle key={x} cx={x} cy={r(x)} r="10" fill="#fff" stroke={LAMPONE} strokeWidth="4" />)}
      </motion.g>
      {NUVOLA.map(([x, y], i) => <circle key={i} cx={x} cy={y} r="6.5" fill={INK} />)}
    </Svg>
  )
}
function Fette() {
  const caselle = Array.from({ length: 40 }, (_, k) => [Math.floor(k / 8), k % 8])
  return (
    <Svg>
      {caselle.map(([i, j]) => {
        const una = i > 0 && i < 4 && j % 2 === 0
        const due = i % 2 === 0 && j > 3
        return (
          <motion.rect key={`${i}${j}`} x={28 + j * 38.5} y={-6 + i * 34} width="32" height="28" rx="5" fill={GIALLO} stroke={INK} strokeWidth="1.6" variants={{ rest: { fill: una ? GIALLO : '#ffffff' }, hover: { fill: due ? LAMPONE : '#ffffff', transition: { delay: (i + j) * 0.03 } } }} />
        )
      })}
      <rect x="86" y="146" width="188" height="42" rx="9" fill={INK} />
      <motion.text x="180" y="173" textAnchor="middle" fontSize="20" fill="#fff" style={codice} variants={{ rest: { opacity: 1 }, hover: { opacity: 0 } }}>A[1:4, ::2]</motion.text>
      <motion.text x="180" y="173" textAnchor="middle" fontSize="20" fill="#fff" style={codice} variants={{ rest: { opacity: 0 }, hover: { opacity: 1 } }}>A[::2, 4:]</motion.text>
    </Svg>
  )
}
function Immagini() {
  const [A, B] = useMemo(() => {
    const A = quadro('fiore', 44, 44)
    const g = convolvi(A, [[-1, 0, 1], [-2, 0, 2], [-1, 0, 1]], 'replica')
    const h = convolvi(A, [[-1, -2, -1], [0, 0, 0], [1, 2, 1]], 'replica')
    return [convolvi(A, gaussiano(3, 0.7), 'replica'), g.map((r, i) => r.map((x, j) => Math.min(1, Math.hypot(x, h[i][j]) / 2.6)))]
  }, [])
  return (
    <div className="absolute inset-0 flex items-center justify-center gap-[7%]" aria-hidden>
      <motion.div className="w-[31%]" variants={{ rest: { rotate: -5 }, hover: { rotate: 0, transition: molla } }}><Immagine A={A} nome="" className="!border-[3px] !border-white" /></motion.div>
      <span className="font-display text-[clamp(24px,11cqw,40px)] font-semibold">?</span>
      <motion.div className="w-[31%]" variants={{ rest: { rotate: 6, y: 6 }, hover: { rotate: 0, y: 0, scale: 1.08, transition: molla } }}><Immagine A={B} nome="" className="!border-[3px] !border-white" /></motion.div>
    </div>
  )
}
function Bit() {
  const prima = [0, 1, 0, 0, 1, 1, 0]
  const dopo = [1, 0, 1, 1, 0, 0, 1]
  return (
    <Svg>
      {prima.map((b, i) => {
        const x = 24 + i * 46
        return (
          <g key={i}>
            <text x={x + 18} y="40" textAnchor="middle" fontSize="19" fill={INK} style={cifre}>{2 ** (6 - i)}</text>
            <rect x={x} y="54" width="36" height="78" rx="18" fill={INK} />
            <motion.circle cx={x + 18} r="14" variants={{ rest: { cy: b ? 72 : 114, fill: b ? GIALLO : '#8aa9ae' }, hover: { cy: dopo[i] ? 72 : 114, fill: dopo[i] ? GIALLO : '#8aa9ae', transition: { ...molla, delay: i * 0.05 } } }} />
          </g>
        )
      })}
      {[['38', 'rest'], ['89', 'hover']].map(([t, quando]) => (
        <motion.text key={t} x="180" y="178" textAnchor="middle" fontSize="38" fill={INK} style={titolo} variants={{ rest: { opacity: quando === 'rest' ? 1 : 0 }, hover: { opacity: quando === 'rest' ? 0 : 1, transition: { delay: 0.2 } } }}>{t}</motion.text>
      ))}
    </Svg>
  )
}
/** Un telefono in mezzo al tavolo, con una metà girata verso chi sta di fronte. */
function Duello() {
  const Lato = ({ c, scelta }: { c: string; scelta: number }) => (
    <>
      <text y="-14" textAnchor="middle" fontSize="23" fill="#fff"><tspan style={lettere}>K</tspan><tspan style={cifre}>(</tspan><tspan style={lettere}>I</tspan><tspan style={cifre}>) = ?</tspan></text>
      {[0, 1, 2].map((k) => (
        <motion.rect key={k} x={-93 + k * 64} y="4" width="58" height="33" rx="7" variants={{ rest: { fill: '#ffffff' }, hover: { fill: k === scelta ? c : '#ffffff', transition: { delay: scelta * 0.25 } } }} />
      ))}
      {['0', '1', 'n'].map((t, k) => <text key={t} x={-64 + k * 64} y="28" textAnchor="middle" fontSize="21" fill={INK} style={t === 'n' ? lettere : cifre}>{t}</text>)}
    </>
  )
  return (
    <Svg>
      <motion.g variants={{ rest: { rotate: -3 }, hover: { rotate: 0, transition: molla } }}>
        <rect x="62" y="8" width="236" height="184" rx="20" fill={INK} />
        <path d="M74 28 a10 10 0 0 1 10 -10 H276 a10 10 0 0 1 10 10 V100 H74Z" fill={LAMPONE} />
        <path d="M74 100 H286 V172 a10 10 0 0 1 -10 10 H84 a10 10 0 0 1 -10 -10Z" fill={MARE} />
        <g transform="translate(180 59) rotate(180)"><Lato c={GIALLO} scelta={1} /></g>
        <g transform="translate(180 141)"><Lato c={GIALLO} scelta={0} /></g>
      </motion.g>
    </Svg>
  )
}
function Bug() {
  const righe = ['while b - a > tol:', '    c = (a + b) / 2', '    if f(a) * f(c) > 0:', '        b = c', '    else: a = c']
  return (
    <Svg>
      <rect x="30" y="18" width="272" height="166" rx="8" fill="#fff" />
      {righe.map((l, i) => <text key={i} x="50" y={50 + i * 30} fontSize="15.5" fontWeight={i === 2 ? 700 : 450} fill={INK} style={codice}>{l}</text>)}
      <motion.path d="M86 118 q5 -5 10 0 t10 0 t10 0 t10 0 t10 0 t10 0 t10 0 t10 0 t10 0 t10 0 t10 0 t10 0 t10 0 t10 0 t10 0 t10 0 t10 0 t10 0" stroke={LAMPONE} strokeWidth="3" fill="none" strokeLinecap="round" variants={{ rest: { opacity: 0 }, hover: { opacity: 1, transition: { delay: 0.5 } } }} />
      <motion.g variants={{ rest: { x: 296, y: 56 }, hover: { x: 246, y: 106, transition: molla } }}>
        <path d="M24 24 L52 52" stroke={INK} strokeWidth="11" strokeLinecap="round" />
        <circle r="33" fill={GIALLO} fillOpacity="0.32" stroke={INK} strokeWidth="6" />
      </motion.g>
    </Svg>
  )
}
function Pezzi() {
  const righe: [string, number, number, number, string][] = [
    ['x = x0', 0, 52, -6, '#ffffff'],
    ['while abs(f(x)) > tol:', 0, -22, 4, GIALLO],
    ['x = x - f(x) / df(x)', 1, 40, 5, '#ffffff'],
    ['return x', 0, -10, -7, '#ffffff'],
  ]
  return (
    <Svg>
      {righe.map(([t, r, dx, giro, c], i) => (
        <motion.g key={t} variants={{ rest: { x: 48 + r * 30 + dx, y: 18 + i * 43 + (i % 2 ? 6 : -4), rotate: giro }, hover: { x: 48 + r * 30, y: 18 + i * 43, rotate: 0, transition: { ...molla, delay: i * 0.06 } } }}>
          <rect width="234" height="35" rx="6" fill={c} stroke={INK} strokeWidth="1.8" />
          <text x="14" y="23.5" fontSize="15.5" fontWeight="600" fill={INK} style={codice}>{t}</text>
        </motion.g>
      ))}
    </Svg>
  )
}
function Dimostra() {
  const righe: [ReactNode, number, number][] = [
    [<><tspan style={cifre}>‖</tspan><tspan style={lettere}>Ax</tspan><tspan style={cifre}>‖ ≤ ‖</tspan><tspan style={lettere}>A</tspan><tspan style={cifre}>‖ ‖</tspan><tspan style={lettere}>x</tspan><tspan style={cifre}>‖</tspan></>, -16, -5],
    [<><tspan style={cifre}>1 = ‖</tspan><tspan style={lettere}>AA</tspan><tspan style={cifre} fontSize="14" dy="-8">−1</tspan><tspan style={cifre} dy="8">‖</tspan></>, 30, 5],
    [<><tspan style={cifre}>1 ≤ </tspan><tspan style={lettere}>K</tspan><tspan style={cifre}>(</tspan><tspan style={lettere}>A</tspan><tspan style={cifre}>)</tspan></>, -6, -4],
  ]
  return (
    <Svg>
      {righe.map(([t, dx, giro], i) => (
        <motion.g key={i} variants={{ rest: { x: 66 + dx, y: 15 + i * 58, rotate: giro }, hover: { x: 66, y: 15 + i * 58, rotate: 0, transition: { ...molla, delay: i * 0.08 } } }}>
          <rect width="212" height="46" rx="7" fill={i === 1 ? GIALLO : '#fff'} stroke={INK} strokeWidth="1.8" />
          <text x="18" y="31" fontSize="22" fill={INK}>{t}</text>
        </motion.g>
      ))}
      <motion.rect x="292" y="144" width="26" height="26" fill={INK} variants={{ rest: { scale: 0.7, rotate: 14 }, hover: { scale: [0.2, 1.3, 1], rotate: 0, transition: { delay: 0.4, duration: 0.4 } } }} />
    </Svg>
  )
}
/** Fogli visti di lato. */
function Pila() {
  const c = ['#14758c', '#2460a8', '#5a5cab', '#cf2a63', '#a5561a', '#1a7a55', '#f4c54a', '#14758c', '#cf2a63', '#5a5cab']
  return (
    <Svg>
      <path d="M40 184 H320" stroke={INK} strokeWidth="3" strokeLinecap="round" />
      {c.map((k, i) => (
        <motion.g key={i} variants={{ rest: { y: i > 6 ? -70 : 0, opacity: i > 6 ? 0 : 1, x: Math.sin(i * 2.4) * 9 }, hover: { y: 0, opacity: 1, x: Math.sin(i * 2.4) * 9, transition: { ...molla, delay: Math.max(0, i - 6) * 0.14 } } }}>
          <path d={`M96 ${172 - i * 15} L112 ${163 - i * 15} H268 L252 ${172 - i * 15}Z`} fill="#fff" />
          <rect x="96" y={172 - i * 15} width="156" height="10" fill={k} />
          <path d={`M252 ${172 - i * 15} L268 ${163 - i * 15} V${173 - i * 15} L252 ${182 - i * 15}Z`} fill={k} opacity="0.6" />
        </motion.g>
      ))}
    </Svg>
  )
}
/** Due discese sulla stessa valle: quella di oggi e quella dell'altra volta. */
function Fantasma() {
  const X = (x: number) => 270 + x * 78
  const Y = (y: number) => 110 - y * 78
  const mia = discesa((x, y) => [x, 3 * y], [-3.1, 0.95], 0.34, 14).map(([x, y]): [number, number] => [X(x), Y(y)])
  const sua = discesa((x, y) => [x, 3 * y], [-3.1, -0.95], 0.22, 22).map(([x, y]): [number, number] => [X(x), Y(y)])
  const corri = (p: [number, number][], fine: number, durata: number) => ({ rest: { cx: p[2][0], cy: p[2][1] }, hover: { cx: p.slice(2, fine).map((q) => q[0]), cy: p.slice(2, fine).map((q) => q[1]), transition: { duration: durata, ease: 'linear' as const } } })
  return (
    <Svg>
      {[3.7, 2.8, 2, 1.3, 0.7].map((r) => <ellipse key={r} cx={X(0)} cy={Y(0)} rx={r * 78} ry={(r * 78) / Math.sqrt(3)} fill={INK} fillOpacity="0.1" stroke="#fff" strokeOpacity="0.5" />)}
      <path d={via(sua)} fill="none" stroke={INK} strokeOpacity="0.45" strokeWidth="3" strokeDasharray="3 8" strokeLinecap="round" />
      <path d={via(mia)} fill="none" stroke={LAMPONE} strokeWidth="4" strokeLinejoin="round" />
      <motion.circle r="10" fill="#fff" fillOpacity="0.75" stroke={INK} strokeWidth="2.4" strokeDasharray="4 4" variants={corri(sua, 12, 1.6)} />
      <motion.circle r="11" fill={LAMPONE} stroke="#fff" strokeWidth="3" variants={corri(mia, 14, 1.6)} />
      <circle cx={X(0)} cy={Y(0)} r="7" fill={GIALLO} stroke={INK} strokeWidth="2.4" />
    </Svg>
  )
}
function Mistero() {
  return (
    <Svg>
      {[0, 1, 2, 3, 4].map((i) => (
        <motion.g key={i} variants={{ rest: { x: 0 }, hover: { x: i < 3 ? 14 : 0, transition: { ...molla, delay: i * 0.1 } } }}>
          <rect x="34" y={20 + i * 33} width={172 - i * 14} height="25" rx="5" fill={i < 3 ? '#fff' : INK} fillOpacity={i < 3 ? 1 : 0.22} />
          {i < 3 && <path d={`M46 ${32.5 + i * 33} H${[172, 140, 158][i] - 8}`} stroke={INK} strokeOpacity="0.5" strokeWidth="4" strokeLinecap="round" strokeDasharray="26 7 40 7 18 7" />}
        </motion.g>
      ))}
      <motion.g variants={{ rest: { rotate: 0 }, hover: { rotate: [0, -7, 6, 0], transition: { duration: 0.7 } } }}>
        <circle cx="276" cy="100" r="62" fill={GIALLO} stroke={INK} strokeWidth="3" />
        <text x="276" y="133" textAnchor="middle" fontSize="96" fill={INK} style={titolo}>?</text>
      </motion.g>
    </Svg>
  )
}
function VeroFalso() {
  return (
    <Svg>
      <rect x="96" y="42" width="168" height="122" rx="10" fill="#fff" opacity="0.6" transform="rotate(-5 180 100)" />
      <motion.g variants={{ rest: { rotate: 0, x: 0 }, hover: { rotate: 9, x: 36, transition: molla } }}>
        <rect x="90" y="36" width="180" height="128" rx="10" fill="#fff" stroke={INK} strokeWidth="2.2" />
        <text x="180" y="110" textAnchor="middle" fontSize="30" fill={INK}><tspan style={lettere}>K</tspan><tspan style={cifre}>(</tspan><tspan style={lettere}>A</tspan><tspan style={cifre}>) ≥ 1</tspan></text>
        <motion.g variants={{ rest: { opacity: 0, scale: 0.4 }, hover: { opacity: 1, scale: 1, transition: { delay: 0.15 } } }}>
          <circle cx="252" cy="52" r="20" fill="#2f8f63" stroke="#fff" strokeWidth="3" />
          <path d="M243 52 l6 7 l12 -14" stroke="#fff" strokeWidth="4.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </motion.g>
      </motion.g>
      <g stroke={INK} strokeWidth="5" strokeLinecap="round" opacity="0.55">
        <path d="M34 90 L54 110 M54 90 L34 110" />
        <path d="M306 101 l8 9 l16 -19" fill="none" strokeLinejoin="round" />
      </g>
    </Svg>
  )
}
/** Dodici prove, ognuna un po' più vicina delle altre: una successione che converge. */
function Settimana() {
  const x = (k: number) => 34 + k * 26.5
  const y = (k: number) => 100 + 74 * Math.cos(k * 1.16) * 0.8 ** k
  const p = Array.from({ length: 12 }, (_, k): [number, number] => [x(k), y(k)])
  return (
    <Svg>
      <path d="M0 100 H360" stroke={INK} strokeWidth="2.2" strokeDasharray="2 8" strokeLinecap="round" />
      <path d={via(Array.from({ length: 80 }, (_, i): [number, number] => [x(i / 6.6), 100 - 74 * 0.8 ** (i / 6.6)]))} fill="none" stroke={INK} strokeOpacity="0.3" strokeWidth="2" />
      <path d={via(Array.from({ length: 80 }, (_, i): [number, number] => [x(i / 6.6), 100 + 74 * 0.8 ** (i / 6.6)]))} fill="none" stroke={INK} strokeOpacity="0.3" strokeWidth="2" />
      <motion.path d={via(p)} fill="none" stroke="#fff" strokeWidth="4" strokeLinejoin="round" variants={{ rest: { pathLength: 1 }, hover: { pathLength: [0, 1], transition: { duration: 1.4 } } }} />
      {p.map(([a, b], k) => (
        <motion.circle key={k} cx={a} cy={b} r={k === 11 ? 12 : 8} fill={k === 11 ? GIALLO : '#fff'} stroke={INK} strokeWidth="2.6" variants={{ rest: { scale: 1 }, hover: { scale: [0.4, 1.2, 1], transition: { delay: 0.1 * k, duration: 0.35 } } }} />
      ))}
    </Svg>
  )
}

const ARTE: Record<string, () => JSX.Element> = { golf: Golf, domino: Domino, zero: Zero, occhio: Occhio, fette: Fette, immagini: Immagini, bit: Bit, duello: Duello, bug: Bug, pezzi: Pezzi, dimostra: Dimostra, pila: Pila, fantasma: Fantasma, mistero: Mistero, verofalso: VeroFalso, settimana: Settimana }

export function ArteFormato({ id, play = false }: { id: string; play?: boolean }) {
  const A = ARTE[id]
  if (!A) return null
  if (!play) return <A />
  return (
    <motion.div initial="rest" animate="hover" transition={{ delayChildren: 0.3 }} className="absolute inset-0 flex items-center">
      <div className="relative aspect-[9/5] w-full [&_svg]:overflow-visible">
        <A />
      </div>
    </motion.div>
  )
}

import { motion, type Variants } from 'framer-motion'
import { INK } from '../../../lib/palette'

/*
  Copertine dei laboratori: ognuna è una miniatura dell'esperimento.
  Ferme finché il contenitore non passa a "hover".
*/
const K = INK.ink
const W = '#ffffff'
const L = 'rgb(21 33 58 / 0.35)'
const Y = INK.yellow
const mono = { fontFamily: "'Atkinson Hyperlegible Mono Variable', monospace", fontWeight: 600 }
const spring = { type: 'spring' as const, stiffness: 240, damping: 19 }

function Svg({ children }: { children: React.ReactNode }) {
  return (
    <svg viewBox="0 0 360 180" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" aria-hidden>
      {children}
    </svg>
  )
}

function Grafi() {
  const P: [number, number][] = [
    [62, 118],
    [122, 44],
    [138, 142],
    [208, 88],
    [286, 40],
    [300, 138],
  ]
  const E: [number, number, number][] = [
    [0, 1, 0],
    [0, 2, 0],
    [1, 3, 1],
    [2, 3, 1],
    [1, 4, 1],
    [3, 5, 2],
    [4, 5, 2],
  ]
  const lev = [0, 1, 1, 2, 2, 3]
  return (
    <Svg>
      {E.map(([a, b]) => (
        <path key={`${a}${b}`} d={`M${P[a]} L${P[b]}`} stroke="#546079" strokeWidth="2.6" />
      ))}
      {E.map(([a, b, l]) => (
        <motion.path key={`v${a}${b}`} d={`M${P[a]} L${P[b]}`} stroke={Y} strokeWidth="6" strokeLinecap="round" variants={{ rest: { pathLength: a === 0 ? 1 : 0, opacity: a === 0 ? 1 : 0 }, hover: { pathLength: [0, 1], opacity: 1, transition: { delay: l * 0.28, duration: 0.3 } } }} />
      ))}
      {P.map(([x, y], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r="18" fill={W} stroke={L} strokeWidth="1.5" />
          <motion.circle cx={x} cy={y} r="16" fill={Y} variants={{ rest: { scale: lev[i] < 2 ? 1 : 0 }, hover: { scale: [0, 1], transition: { ...spring, delay: lev[i] * 0.28 } } }} style={{ transformOrigin: `${x}px ${y}px` }} />
          <text x={x} y={y + 5.5} textAnchor="middle" fontSize="16" fill={K} style={mono}>
            {i + 1}
          </text>
        </g>
      ))}
    </Svg>
  )
}

function Strutture() {
  const N: [number, number, number][] = [
    [40, 180, 34],
    [20, 100, 84],
    [60, 260, 84],
    [10, 60, 134],
    [30, 140, 134],
    [50, 220, 134],
  ]
  return (
    <Svg>
      {[
        [0, 1],
        [0, 2],
        [1, 3],
        [1, 4],
        [2, 5],
      ].map(([a, b]) => (
        <path key={`${a}${b}`} d={`M${N[a][1]} ${N[a][2]} L${N[b][1]} ${N[b][2]}`} stroke="#546079" strokeWidth="2.6" />
      ))}
      <motion.path d={`M${N[2][1]} ${N[2][2]} L300 134`} stroke="#546079" strokeWidth="2.6" strokeDasharray="6 6" variants={{ rest: { opacity: 0 }, hover: { opacity: 1, transition: { delay: 0.75 } } }} />
      {N.map(([v, x, y]) => (
        <g key={v}>
          <circle cx={x} cy={y} r="19" fill={W} stroke={L} strokeWidth="1.5" />
          <text x={x} y={y + 5.5} textAnchor="middle" fontSize="16" fill={K} style={mono}>
            {v}
          </text>
        </g>
      ))}
      <motion.g variants={{ rest: { x: 304, y: 30, rotate: 8 }, hover: { x: [304, 180, 260, 300], y: [30, 10, 58, 134], rotate: 0, transition: { duration: 1.1, times: [0, 0.35, 0.7, 1] } } }}>
        <circle r="19" fill={Y} stroke={L} strokeWidth="1.5" />
        <text y="5.5" textAnchor="middle" fontSize="16" fill={K} style={mono}>
          70
        </text>
      </motion.g>
    </Svg>
  )
}

function Gara() {
  const lanes = [
    { t: 'Merge', w: 214, to: 268 },
    { t: 'Quick', w: 236, to: 290 },
    { t: 'Heap', w: 180, to: 252 },
    { t: 'Selection', w: 104, to: 120 },
  ]
  return (
    <Svg>
      {lanes.map((l, i) => (
        <g key={l.t} transform={`translate(0 ${20 + i * 38})`}>
          <rect x="22" width="316" height="28" rx="7" fill={W} fillOpacity="0.35" stroke={L} strokeWidth="1.5" />
          <motion.rect x="22" height="28" rx="7" fill={i === 1 ? Y : W} stroke={L} strokeWidth="1.5" variants={{ rest: { width: l.w }, hover: { width: [100, l.to], transition: { duration: 1, ease: 'easeInOut' } } }} />
          <text x="34" y="19" fontSize="14" fill={K} style={mono}>
            {l.t}
          </text>
        </g>
      ))}
    </Svg>
  )
}

function Pivot() {
  const v = [3, 8, 2, 7, 1, 9, 4, 6]
  const pv = 5
  // dopo Partition: minori a sinistra, pivot, maggiori a destra
  const order = [...v.filter((x) => x < pv), pv, ...v.filter((x) => x > pv)]
  const X = (i: number) => 30 + i * 34
  return (
    <Svg>
      <motion.path d="M20 80 H340" stroke={L} strokeWidth="1.5" strokeDasharray="7 7" variants={{ rest: { opacity: 0.5 }, hover: { opacity: 1 } }} />
      {[...v, pv].map((x, i) => (
        <motion.rect key={x} y={160 - x * 16} width="27" height={x * 16} rx="5" fill={x === pv ? Y : x < pv ? W : INK.violet} stroke={L} strokeWidth="1.5" variants={{ rest: { x: X(i) }, hover: { x: X(order.indexOf(x)), transition: { ...spring, delay: 0.1 + i * 0.04 } } }} />
      ))}
      <path d="M16 160 H344" stroke={L} strokeWidth="1.5" />
    </Svg>
  )
}

function HashArt() {
  const full = [2, 3, 4, 5, 8]
  const cell = (i: number) => 24 + i * 32
  const drop: Variants = { rest: { x: cell(2) + 14, y: 34 }, hover: { x: [2, 3, 4, 5, 6].map((i) => cell(i) + 14), y: [68, 68, 68, 68, 108], transition: { duration: 1.5 } } }
  return (
    <Svg>
      {Array.from({ length: 10 }, (_, i) => (
        <g key={i}>
          <rect x={cell(i)} y="92" width="28" height="34" rx="6" fill={full.includes(i) ? INK.violet : W} stroke={L} strokeWidth="1.5" />
          <text x={cell(i) + 14} y="146" textAnchor="middle" fontSize="13" fill={K} style={mono}>
            {i}
          </text>
        </g>
      ))}
      <motion.circle r="12" fill={Y} stroke={L} strokeWidth="1.5" variants={drop} />
    </Svg>
  )
}

const ART: Record<string, () => JSX.Element> = { grafi: Grafi, strutture: Strutture, gara: Gara, pivot: Pivot, hash: HashArt }

export function LabArt({ id }: { id: string }) {
  const A = ART[id]
  return <A />
}

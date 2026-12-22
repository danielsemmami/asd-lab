import { motion, type Variants } from 'framer-motion'
import type { FormatId } from '../lib/arena'

/*
  Locandine dei formati: ognuna mette in scena la propria meccanica con il
  materiale dei capitoli. Stanno ferme ("rest") e si muovono quando il
  contenitore passa a "hover" (mouse o fuoco da tastiera).
*/
const INK = '#1d1b4b'
const W = '#ffffff'
const mono = { fontFamily: "'Recursive Variable', monospace", fontVariationSettings: "'MONO' 1, 'CASL' 0" }
const disp = { fontFamily: "'Anybody Variable', sans-serif", fontStretch: '140%', fontWeight: 900 }
const spring = { type: 'spring' as const, stiffness: 260, damping: 18 }

function Svg({ children, fit = 'slice' }: { children: React.ReactNode; fit?: 'slice' | 'meet' }) {
  return (
    <svg viewBox="0 0 360 200" preserveAspectRatio={`xMidYMid ${fit}`} className="absolute inset-0 h-full w-full" aria-hidden>
      {children}
    </svg>
  )
}

function Bug() {
  const lines = ['for i = 2, …, n do', '  j = i', '  while j > 1 and …', '    Swap(A, j, j − 1)', '    j = j + 1']
  return (
    <Svg>
      <rect x="34" y="24" width="270" height="164" rx="12" fill={INK} />
      {lines.map((l, i) => (
        <text key={i} x="54" y={54 + i * 28} fontSize="15" fontWeight={i === 4 ? 800 : 500} fill={i === 4 ? '#ffd60a' : '#ffffffcc'} style={{ ...mono, whiteSpace: 'pre' }}>
          {l}
        </text>
      ))}
      <motion.path d="M90 173 q5 -5 10 0 t10 0 t10 0 t10 0 t10 0 t10 0 t10 0" stroke="#ff6a2b" strokeWidth="3" fill="none" strokeLinecap="round" variants={{ rest: { opacity: 0.9 }, hover: { opacity: [0.2, 1, 0.2, 1], transition: { duration: 0.8 } } }} />
      <motion.g variants={{ rest: { x: 236, y: 156, rotate: -90 }, hover: { x: [236, 200, 214, 178], y: [156, 160, 150, 160], rotate: [-90, -100, -76, -90], transition: { duration: 1.6 } } }}>
        <g stroke={INK} strokeWidth="3" strokeLinecap="round">
          {[-1, 1].map((s) => [-9, 0, 9].map((y) => <path key={`${s}${y}`} d={`M${s * 8} ${y} l${s * 13} ${y < 0 ? -6 : y > 0 ? 6 : 0}`} stroke={W} />))}
          <ellipse rx="13" ry="18" fill="#ffd60a" />
          <circle cy="-19" r="8" fill={W} />
          <path d="M0 -12 V17" />
        </g>
        <circle cx="-6" cy="-2" r="3" fill={INK} />
        <circle cx="6" cy="5" r="3" fill={INK} />
      </motion.g>
    </Svg>
  )
}

function Pezzi() {
  const rows: [string, number, number, number, string][] = [
    ['if p < r then', 0, 62, -7, '#ffd60a'],
    ['q = Partition(A, p, r)', 1, -26, 4, '#ffffff'],
    ['QuickSort(A, p, q − 1)', 1, 48, 6, '#ffd6ea'],
    ['QuickSort(A, q + 1, r)', 1, -8, -5, '#c8f1dc'],
  ]
  return (
    <Svg>
      {rows.map(([t, ind, dx, rot, c], i) => (
        <motion.g key={t} variants={{ rest: { x: 44 + ind * 28 + dx, y: 24 + i * 41 + (i % 2 ? 5 : -5), rotate: rot }, hover: { x: 44 + ind * 28, y: 24 + i * 41, rotate: 0, transition: { ...spring, delay: i * 0.06 } } }}>
          <rect width="236" height="33" rx="8" fill={c} stroke={INK} strokeWidth="2.5" />
          <text x="13" y="22" fontSize="14.5" fontWeight="700" fill={INK} style={mono}>
            {t}
          </text>
        </motion.g>
      ))}
    </Svg>
  )
}

function Pila() {
  const cs = ['#ffd60a', '#ff3d9a', '#c8f1dc', '#ff6a2b', '#cfe3fb', '#ffffff', '#ffd60a']
  const sheet = (y: number, c: string, sk: number) => (
    <path d={`M${92 + sk} ${y} l88 -24 l88 24 l-88 24 z`} fill={c} stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
  )
  return (
    <Svg>
      {cs.slice(0, 6).map((c, i) => (
        <g key={i}>{sheet(170 - i * 15, c, i % 2 ? 4 : -3)}</g>
      ))}
      <motion.g variants={{ rest: { y: -34, rotate: -6, opacity: 1 }, hover: { y: 0, rotate: 0, transition: { type: 'spring', stiffness: 300, damping: 13 } } }} style={{ transformOrigin: '180px 80px' }}>
        {sheet(80, '#ff3d9a', 0)}
        <text x="180" y="86" textAnchor="middle" fontSize="16" fill={INK} style={disp}>
          push
        </text>
      </motion.g>
    </Svg>
  )
}

function Fantasma() {
  const ghost = 'M-20 20 V-4 a20 20 0 0 1 40 0 V20 l-7 -7 l-6.5 7 l-6.5 -7 l-6.5 7 l-6.5 -7 z'
  return (
    <Svg>
      {[74, 136].map((y) => (
        <g key={y}>
          <path d={`M-60 ${y + 24} H420`} stroke={INK} strokeWidth="3" />
          {Array.from({ length: 9 }, (_, i) => (
            <path key={i} d={`M${20 + i * 40} ${y + 24} v8`} stroke={INK} strokeWidth="3" />
          ))}
        </g>
      ))}
      <g>
        {Array.from({ length: 28 }, (_, i) => (
          <rect key={i} x={306 + (i % 2) * 9} y={44 + Math.floor(i / 2) * 8.5} width="9" height="8.5" fill={(i + Math.floor(i / 2)) % 2 ? W : INK} />
        ))}
      </g>
      <motion.g variants={{ rest: { x: 196, y: 78 }, hover: { x: [196, 226, 240], y: [78, 72, 78], transition: { duration: 1.1 } } }}>
        <path d={ghost} fill="#ffffff" fillOpacity="0.55" stroke={INK} strokeWidth="2.5" strokeDasharray="5 4" />
        <circle cx="4" cy="-4" r="3" fill={INK} />
        <circle cx="13" cy="-4" r="3" fill={INK} />
      </motion.g>
      <motion.g variants={{ rest: { x: 128, y: 140 }, hover: { x: [128, 200, 286], y: [140, 134, 140], transition: { duration: 1.1, ease: 'easeIn' } } }}>
        <path d="M-58 -8 h26 M-66 4 h30 M-54 15 h22" stroke={W} strokeWidth="4" strokeLinecap="round" />
        <path d={ghost} fill="#ffd60a" stroke={INK} strokeWidth="2.5" />
        <circle cx="4" cy="-4" r="3" fill={INK} />
        <circle cx="13" cy="-4" r="3" fill={INK} />
      </motion.g>
    </Svg>
  )
}

function Mistero() {
  const ws = [220, 176, 238, 150, 196]
  return (
    <Svg>
      <text x="286" y="172" textAnchor="middle" fontSize="190" fill="#ff3d9a" style={disp}>
        ?
      </text>
      {ws.map((w, i) => (
        <motion.rect key={i} x="28" y={26 + i * 31} height="20" rx="5" fill={i === 0 ? '#ffd60a' : '#ffffff'} fillOpacity={i === 0 ? 1 : 0.9 - i * 0.14} width={w} variants={i < 2 ? { rest: { scaleX: 1 }, hover: { scaleX: [1, 0.06, 1], transition: { duration: 0.9, delay: i * 0.15 } } } : undefined} style={{ transformOrigin: '28px 0px' }} />
      ))}
      <text x="38" y="41" fontSize="13" fontWeight="800" fill={INK} style={mono}>
        costo O(m log n)
      </text>
    </Svg>
  )
}

function Lampo() {
  const cards: [string, string, number, number][] = [
    ['Θ(n²)', '#cfe3fb', -13, 20],
    ['O(log n)', '#ffffff', 1, 126],
    ['Θ(n log n)', '#ffd60a', 12, 232],
  ]
  return (
    <Svg>
      {cards.map(([t, c, r, x], i) => (
        <motion.g key={t} variants={{ rest: { x, y: 46 + Math.abs(r) * 0.8, rotate: r }, hover: { x: x + (i - 1) * 8, y: 30 + Math.abs(r) * 0.8, rotate: r * 1.5, transition: spring } }}>
          <rect width="108" height="118" rx="13" fill={c} stroke={INK} strokeWidth="2.5" />
          <text x="54" y="66" textAnchor="middle" fontSize={t.length > 9 ? 12.5 : t.length > 7 ? 15 : 21} fill={INK} style={disp}>
            {t}
          </text>
        </motion.g>
      ))}
    </Svg>
  )
}

function Indovina() {
  const v = [5, 2, 8, 3, 9, 1, 7, 4, 6]
  const cs = ['#ffd60a', '#ffffff', '#cfe3fb']
  return (
    <Svg>
      {v.map((x, i) => (
        <motion.rect key={x} y={184 - x * 17} width="27" height={x * 17} rx="5" fill={cs[x % 3]} stroke={INK} strokeWidth="2.5" variants={{ rest: { x: 38 + i * 32 }, hover: { x: 38 + (x - 1) * 32, transition: { ...spring, delay: x * 0.05 } } }} />
      ))}
      <path d="M20 184 H340" stroke={INK} strokeWidth="3" />
    </Svg>
  )
}

function VeroFalso() {
  const card = (t: string, c: string) => (
    <>
      <rect x="-56" y="-70" width="112" height="140" rx="14" fill={c} stroke={INK} strokeWidth="2.5" />
      <text textAnchor="middle" y="8" fontSize="25" fill={INK} style={disp}>
        {t}
      </text>
    </>
  )
  const v = (x: number, r: number, hx: number, hr: number): Variants => ({ rest: { x, y: 106, rotate: r }, hover: { x: hx, y: 100, rotate: hr, transition: spring } })
  return (
    <Svg>
      <motion.g variants={v(112, -11, 90, -20)}>{card('falso', '#ffd3d6')}</motion.g>
      <motion.g variants={v(246, 9, 268, 19)}>{card('vero', '#ffd60a')}</motion.g>
    </Svg>
  )
}

function Settimana() {
  return (
    <Svg fit="meet">
      {['L', 'M', 'M', 'G', 'V', 'S', 'D'].map((d, i) => (
        <motion.g key={i} variants={{ rest: { y: [0, 14, 4, 20, 8, 24, 12][i] }, hover: { y: 6, transition: { ...spring, delay: i * 0.04 } } }}>
          <rect x={22 + i * 46} y="30" width="40" height="126" rx="10" fill={i > 4 ? '#ffd60a' : W} stroke={INK} strokeWidth="2.5" />
          <text x={42 + i * 46} y="62" textAnchor="middle" fontSize="21" fill={INK} style={disp}>
            {d}
          </text>
          <circle cx={42 + i * 46} cy="126" r="10" fill={INK} fillOpacity={0.14} />
        </motion.g>
      ))}
    </Svg>
  )
}

function Duello() {
  const face = (x: number, c: string, flip: boolean) => (
    <g transform={`translate(${x} 100) ${flip ? 'rotate(180)' : ''}`}>
      <rect x="-52" y="20" width="46" height="34" rx="9" fill={W} stroke={INK} strokeWidth="2.5" />
      <rect x="6" y="20" width="46" height="34" rx="9" fill={c} stroke={INK} strokeWidth="2.5" />
      <text x="-29" y="41" textAnchor="middle" fontSize="10.5" fill={INK} style={disp}>
        vero
      </text>
      <text x="29" y="41" textAnchor="middle" fontSize="10.5" fill={INK} style={disp}>
        falso
      </text>
    </g>
  )
  return (
    <Svg>
      <rect y="100" width="360" height="110" fill="#0a6fd6" />
      <rect x="112" y="12" width="136" height="176" rx="20" fill={INK} />
      <rect x="120" y="22" width="120" height="78" fill="#ff8fc4" />
      <rect x="120" y="100" width="120" height="78" fill="#6aaef0" />
      {face(180, W, false)}
      {face(180, W, true)}
      <motion.g variants={{ rest: { y: 0 }, hover: { y: [0, -9, 12, -4, 0], transition: { duration: 1 } } }}>
        <rect x="120" y="94" width="120" height="12" fill={W} stroke={INK} strokeWidth="2.5" />
        <circle cx="192" cy="100" r="11" fill="#ffd60a" stroke={INK} strokeWidth="2.5" />
      </motion.g>
      <motion.path variants={{ rest: { x: 44, y: 156, rotate: 30 }, hover: { x: [44, 70, 60], y: [156, 142, 148], rotate: 30, transition: { duration: 0.5 } } }} d="M0 0 c0 -9 13 -9 13 0 v-30 c0 -9 13 -9 13 0 v26 c10 -5 26 0 26 12 v22 c0 14 -9 24 -24 24 h-8 c-14 0 -20 -10 -20 -22 z" fill={W} stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
      <motion.path variants={{ rest: { x: 316, y: 44, rotate: 210 }, hover: { x: [316, 290, 300], y: [44, 58, 52], rotate: 210, transition: { duration: 0.5, delay: 0.12 } } }} d="M0 0 c0 -9 13 -9 13 0 v-30 c0 -9 13 -9 13 0 v26 c10 -5 26 0 26 12 v22 c0 14 -9 24 -24 24 h-8 c-14 0 -20 -10 -20 -22 z" fill={W} stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
    </Svg>
  )
}

const read = { fontFamily: "'Literata Variable', serif", fontStyle: 'italic', fontWeight: 600 }

function TombolaArt() {
  const cells = ['1', 'log n', 'n²', 'n', '2ⁿ', 'n + m', 'n log n', 'n³', 'n + k', '√n', 'm log n', 'n·m']
  const beans = [1, 4, 6, 11]
  return (
    <Svg>
      <g transform="rotate(-5 180 100)">
        <rect x="40" y="26" width="280" height="150" rx="14" fill={W} stroke={INK} strokeWidth="3" />
        {cells.map((c, i) => {
          const x = 50 + (i % 4) * 66
          const y = 36 + Math.floor(i / 4) * 45
          return (
            <g key={c}>
              <rect x={x} y={y} width="60" height="39" rx="7" fill={i % 2 ? '#fff6c2' : '#f3f1fb'} stroke={INK} strokeWidth="2" />
              <text x={x + 30} y={y + 25} textAnchor="middle" fontSize="15" fill={INK} style={read}>
                {c}
              </text>
            </g>
          )
        })}
        {beans.map((i, k) => {
          const x = 80 + (i % 4) * 66
          const y = 55 + Math.floor(i / 4) * 45
          return (
            <motion.path key={i} d="M-20 -8 C-12 -17 10 -15 15 -4 C19 7 10 16 2 14 C-5 12 -2 6 -8 5 C-19 5 -26 0 -20 -8 Z" fill="#ff3d9a" stroke={INK} strokeWidth="2" style={{ mixBlendMode: 'multiply' }} variants={{ rest: { x, y, rotate: k * 50 }, hover: { x, y: [y - 60, y], rotate: [k * 50 - 120, k * 50], transition: { duration: 0.35, delay: k * 0.12 } } }} />
          )
        })}
      </g>
    </Svg>
  )
}

function ScalaArt() {
  const steps = ['log n', '√n', 'n', 'n log n', 'n²', '2ⁿ']
  return (
    <Svg>
      {steps.map((t, i) => (
        <motion.g key={t} variants={{ rest: { y: 0 }, hover: { y: [0, -10, 0], transition: { delay: i * 0.08, duration: 0.35 } } }}>
          <rect x={14 + i * 56} y={156 - i * 25} width="54" height={60 + i * 25} rx="7" fill={i === 3 ? '#ffd60a' : W} stroke={INK} strokeWidth="2.5" />
          <text x={41 + i * 56} y={178 - i * 25} textAnchor="middle" fontSize="14.5" fill={INK} style={read}>
            {t}
          </text>
        </motion.g>
      ))}
      <motion.g variants={{ rest: { x: 150, y: 28, rotate: -8 }, hover: { x: 182, y: 46, rotate: 0, transition: spring } }}>
        <rect x="-58" y="-21" width="82" height="38" rx="9" fill={INK} />
        <text x="-17" y="4" textAnchor="middle" fontSize="16" fill={W} style={read}>
          log(n!)
        </text>
      </motion.g>
    </Svg>
  )
}

function DimostraArt() {
  const rows: [string, number, number, string][] = [
    ['Supponi per assurdo…', -14, -4, W],
    ['w(e) ≤ w(f)', 34, 5, '#ffd60a'],
    ['Togli f, metti e.', -4, -6, W],
  ]
  return (
    <Svg>
      {rows.map(([t, dx, rot, c], i) => (
        <motion.g key={t} variants={{ rest: { x: 62 + dx, y: 20 + i * 52, rotate: rot }, hover: { x: 62, y: 20 + i * 52, rotate: 0, transition: { ...spring, delay: i * 0.08 } } }}>
          <rect width="222" height="42" rx="10" fill={c} stroke={INK} strokeWidth="2.5" />
          <text x="16" y="27" fontSize="18" fill={INK} style={read}>
            {t}
          </text>
        </motion.g>
      ))}
      <motion.rect width="32" height="32" fill={INK} variants={{ rest: { x: 292, y: 150, scale: 1, rotate: 8 }, hover: { x: 288, y: 146, scale: [0.2, 1.4, 1], rotate: 0, transition: { delay: 0.35, duration: 0.4 } } }} />
    </Svg>
  )
}

const ART: Record<FormatId, () => JSX.Element> = { bug: Bug, pezzi: Pezzi, pila: Pila, fantasma: Fantasma, mistero: Mistero, lampo: Lampo, indovina: Indovina, verofalso: VeroFalso, settimana: Settimana, duello: Duello, tombola: TombolaArt, scala: ScalaArt, dimostra: DimostraArt }

export function FormatArt({ id, play = false }: { id: FormatId; play?: boolean }) {
  const A = ART[id]
  if (!play) return <A />
  return (
    <motion.div initial="rest" animate="hover" transition={{ delayChildren: 0.3 }} className="absolute inset-0 flex items-center">
      <div className="relative aspect-[9/5] w-full [&_svg]:overflow-visible">
        <A />
      </div>
    </motion.div>
  )
}

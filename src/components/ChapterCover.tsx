import type { ReactNode } from 'react'
import { Casa, Cipresso, Papera, T } from './disegno'

/*
  Una scenetta per capitolo, sempre nello stesso paesaggio. Il disegno occupa
  180 × 96 e il terreno continua fuori dal riquadro, così la scena riempie
  contenitori di ogni proporzione.
*/
const Terra = ({ y = 74, c = T.prato }: { y?: number; c?: string }) => <path d={`M-600 ${y + 8} C-200 ${y - 4} 40 ${y + 2} 90 ${y} S 400 ${y - 6} 780 ${y + 6} V900 H-600 Z`} fill={c} />
const Acqua = ({ y = 58 }: { y?: number }) => (
  <>
    <rect x="-600" y={y} width="1400" height="900" fill={T.acqua} />
    {[8, 20, 32].map((k, i) => (
      <path key={k} d={`M${14 + i * 46} ${y + k} h22 M${128 - i * 30} ${y + k + 4} h16`} stroke={T.bianco} strokeWidth="1.6" strokeLinecap="round" opacity="0.8" className="onda" style={{ animationDelay: `${-i * 1.3}s` }} />
    ))}
  </>
)

/** Pianta con h e un paio di foglie ogni 13 unità. */
function Pianta({ x, h, c }: { x: number; h: number; c: string }) {
  const coppie = Math.max(1, Math.floor(h / 13))
  return (
    <g transform={`translate(${x} 78)`}>
      <g className="vento" style={{ animationDelay: `${-x / 40}s` }}>
      <path d={`M0 0 C3 ${-h * 0.3} -3 ${-h * 0.7} 0 ${-h}`} stroke={T.pino} strokeWidth="2.6" fill="none" strokeLinecap="round" />
      {Array.from({ length: coppie }, (_, i) => (
        <g key={i} transform={`translate(0 ${-h * ((i + 1) / coppie)})`} fill={c}>
          <path d="M0 0 C-3 -9 -12 -9 -15 -5 C-10 1 -4 2 0 0 Z" />
          <path d="M0 0 C3 -9 12 -9 15 -5 C10 1 4 2 0 0 Z" />
        </g>
      ))}
      </g>
    </g>
  )
}

/** Felce: ogni ramo è una felce più piccola. */
function felce(x: number, y: number, l: number, a: number, n: number, k: string): ReactNode[] {
  const x2 = x + Math.cos(a) * l
  const y2 = y + Math.sin(a) * l
  const out: ReactNode[] = [<path key={k} d={`M${x} ${y} L${x2} ${y2}`} stroke={n > 1 ? T.pino : T.foglia} strokeWidth={Math.max(1.3, l / 13)} strokeLinecap="round" />]
  if (n === 0) return out
  ;[0.28, 0.46, 0.63, 0.79, 0.92].forEach((t, i) => {
    for (const s of [-1, 1]) out.push(...felce(x + (x2 - x) * t, y + (y2 - y) * t, l * 0.46 * (1.12 - t * 0.72), a + s * 0.95, n - 1, `${k}${i}${s}`))
  })
  return out
}

const SCENE: Record<number, () => ReactNode> = {
  // chi cresce piano e chi esce dal foglio
  1: () => (
    <>
      <Terra />
      <Pianta x={30} h={13} c={T.foglia} />
      <Pianta x={68} h={30} c={T.foglia} />
      <Pianta x={108} h={54} c="#7acb63" />
      <Pianta x={150} h={240} c={T.pratoS} />
    </>
  ),
  2: () => (
    <>
      <Terra y={80} />
      {felce(92, 86, 80, -Math.PI / 2 - 0.05, 2, 'a')}
      {felce(38, 88, 44, -Math.PI / 2 - 0.2, 2, 'b')}
      {felce(148, 88, 50, -Math.PI / 2 + 0.18, 2, 'c')}
    </>
  ),
  3: () => (
    <>
      <circle cx="28" cy="20" r="9" fill={T.grano} />
      <Terra />
      {[18, 26, 34, 43, 52, 60, 68].map((h, i) => (
        <g key={h} transform={`translate(${24 + i * 22} 78)`}>
          <Cipresso h={h} w={0.72} fill={i % 2 ? T.pino : '#3a9c69'} />
        </g>
      ))}
    </>
  ),
  // una pila di sassi e una coda di papere
  4: () => (
    <>
      <Acqua y={62} />
      <path d="M-600 60 H52 C62 62 58 76 44 78 C20 84 -100 82 -600 84 Z" fill={T.prato} />
      {[[17, 6.5], [14, 6], [11.5, 5.5], [8.5, 5]].map(([rx, ry], i) => (
        <ellipse key={i} cx={29 + (i % 2 ? 1.5 : -1)} cy={61 - i * 10.6} rx={rx} ry={ry} fill={i % 2 ? T.sassoS : T.sasso} />
      ))}
      {[0, 1, 2, 3].map((i) => (
        <g key={i} transform={`translate(${84 + i * 26} ${70 + (i % 2) * 2})`}>
          <Papera s={i ? 0.78 : 1.1} />
        </g>
      ))}
    </>
  ),
  5: () => (
    <>
      <Terra y={80} />
      {[[62, 40, 17], [90, 26, 21], [118, 40, 17], [76, 34, 17], [104, 34, 17]].map(([x, y, r], i) => (
        <circle key={i} cx={x} cy={y} r={r} fill={i % 2 ? '#7acb63' : T.foglia} />
      ))}
      <path d="M90 86 V50 M90 60 L68 42 M90 60 L112 42 M68 42 L57 30 M68 42 L79 28 M112 42 L101 28 M112 42 L123 30" stroke={T.legno} strokeWidth="4" strokeLinecap="round" fill="none" />
      {[[90, 48], [68, 42], [112, 42], [57, 30], [79, 27], [101, 27], [123, 30]].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="4.4" fill={T.mela} />
      ))}
    </>
  ),
  // altalena in equilibrio
  6: () => (
    <>
      <Terra />
      <path d="M80 78 L90 55 L100 78 Z" fill={T.legno} />
      <rect x="30" y="50" width="120" height="6" rx="3" fill={T.grano} />
      {[[44, 1], [136, -1]].map(([x, s]) => (
        <g key={x} transform={`translate(${x} 50) scale(${-s} 1)`}>
          <Papera s={1.15} fill={s > 0 ? T.bianco : '#e8dffd'} />
        </g>
      ))}
      <circle cx="146" cy="16" r="8" fill={T.grano} />
    </>
  ),
  // cassette della posta, in una ci sono due lettere
  7: () => (
    <>
      <Terra y={78} />
      <rect x="8" y="58" width="164" height="4.5" rx="2" fill={T.legno} />
      {[24, 90, 156].map((x) => (
        <rect key={x} x={x - 2} y="60" width="4" height="24" fill={T.legno} />
      ))}
      {[T.blu, T.mela, T.viola, T.pino, T.granoS].map((c, i) => (
        <g key={i} transform={`translate(${14 + i * 32} 58)`}>
          {[1, 0, 2, 0, 1][i] > 0 && <rect x="6" y="-38" width="13" height="16" fill={T.bianco} transform="rotate(-6 12 -30)" />}
          {i === 2 && <rect x="10" y="-41" width="13" height="16" fill="#fff1c4" transform="rotate(9 14 -30)" />}
          <path d="M0 0 V-17 a12 12 0 0 1 24 0 V0 Z" fill={c} />
          <rect x="6" y="-16" width="12" height="2.6" rx="1.3" fill={T.ink} opacity="0.55" />
        </g>
      ))}
    </>
  ),
  // il sasso più grande sta in cima
  8: () => (
    <>
      <Terra y={80} />
      {[[57, 75, 8.4, 0], [79, 75, 7.8, 1], [101, 76, 7.2, 0], [122, 76, 6.6, 1], [70, 55, 12, 1], [111, 56, 11.4, 0], [90, 28, 18, 1]].map(([x, y, r, k], i) => (
        <ellipse key={i} cx={x} cy={y} rx={r * 1.12} ry={r} fill={k ? T.sasso : T.sassoS} />
      ))}
      <path d="M78 22 a14 11 0 0 1 12 -9" stroke={T.bianco} strokeWidth="2" strokeLinecap="round" fill="none" opacity="0.7" />
    </>
  ),
  // isole, due già unite da un ponte
  9: () => (
    <>
      <Acqua y={44} />
      {[[38, 66, 27], [98, 70, 25], [152, 60, 20]].map(([x, y, r], i) => (
        <g key={i}>
          <ellipse cx={x} cy={y + 3} rx={r} ry={r * 0.32} fill="#ffe9ab" />
          <ellipse cx={x} cy={y} rx={r * 0.88} ry={r * 0.27} fill={T.pratoS} />
        </g>
      ))}
      <path d="M56 65 Q68 53 82 68" stroke={T.legno} strokeWidth="4.5" fill="none" strokeLinecap="round" />
      <g transform="translate(30 65)"><Cipresso h={42} w={0.75} /></g>
      <g transform="translate(43 67)"><Cipresso h={25} w={0.65} fill="#3a9c69" /></g>
      <g transform="translate(100 70)"><Casa s={0.85} /></g>
      <g transform="translate(152 60)"><Cipresso h={33} w={0.72} fill={T.pinoS} /></g>
    </>
  ),
  // lo zaino e le cose che forse ci stanno
  10: () => (
    <>
      <Terra y={78} />
      <path d="M58 26 C58 10 86 10 86 26" stroke={T.legno} strokeWidth="4" fill="none" />
      <path d="M42 82 V42 C42 22 102 22 102 42 V82 Z" fill={T.tetto} />
      <path d="M42 48 C50 58 94 58 102 48 V42 C102 22 42 22 42 42 Z" fill={T.mela} />
      <rect x="54" y="60" width="36" height="22" rx="5" fill="#ff9478" />
      <rect x="68" y="51" width="8" height="12" rx="2" fill={T.grano} />
      <rect x="116" y="52" width="11" height="30" rx="3.5" fill={T.blu} />
      <rect x="118.5" y="45" width="6" height="8" fill={T.sasso} />
      <rect x="133" y="70" width="30" height="6" rx="1.5" fill={T.viola} />
      <rect x="135" y="76" width="30" height="6" rx="1.5" fill={T.granoS} />
      <circle cx="149" cy="63" r="7" fill={T.mela} />
      <path d="M149 57 c0 -4 3 -5 5 -5" stroke={T.pino} strokeWidth="1.8" fill="none" strokeLinecap="round" />
    </>
  ),
  11: () => (
    <>
      <Terra y={34} />
      <path d="M32 48 Q60 66 86 52 T146 46 M32 48 Q36 76 66 82 M86 52 Q80 74 66 82 M66 82 Q104 92 128 78 M146 46 Q150 66 128 78 M86 52 Q104 70 128 78" stroke="#fdf5d8" strokeWidth="4.4" fill="none" strokeLinecap="round" />
      {[[32, 50, T.tetto], [86, 54, T.viola], [146, 48, T.tetto], [66, 84, T.blu], [128, 80, T.tetto]].map(([x, y, c], i) => (
        <g key={i} transform={`translate(${x} ${y})`}>
          <Casa s={0.74} tetto={c as string} />
        </g>
      ))}
      <g transform="translate(112 44)"><Cipresso h={26} w={0.6} /></g>
      <g transform="translate(166 86)"><Cipresso h={32} w={0.65} fill="#3a9c69" /></g>
    </>
  ),
  // onde nello stagno
  12: () => (
    <>
      <rect x="-600" y="-600" width="1400" height="1500" fill={T.acqua} />
      {[62, 46, 30, 15].map((r, i) => (
        <ellipse key={r} cx="84" cy="52" rx={r * 1.25} ry={r * 0.6} fill={i % 2 ? '#b0e2f8' : '#a0dbf6'} stroke={T.bianco} strokeWidth="1.6" />
      ))}
      <circle cx="84" cy="51" r="4" fill={T.sassoS} />
      {[[26, 26, 11], [150, 72, 13], [152, 24, 9], [36, 80, 9]].map(([x, y, r], i) => (
        <g key={i} transform={`translate(${x} ${y})`}>
          <path d={`M0 0 L${r} ${-r * 0.28} A${r} ${r * 0.55} 0 1 1 ${r * 0.8} ${-r * 0.36} Z`} fill={i % 2 ? T.foglia : T.pratoS} />
          {i < 2 && <circle cx={-r * 0.2} cy={-r * 0.2} r="3.2" fill="#ff9db8" />}
        </g>
      ))}
    </>
  ),
  // case collegate con meno cavo possibile
  13: () => (
    <>
      <Terra y={70} />
      <path d="M22 46 Q50 60 74 38 Q98 58 122 36 Q142 52 160 46" stroke={T.ink} strokeWidth="1.5" fill="none" />
      {[[74, 80, 44], [122, 78, 44]].map(([x, y, h]) => (
        <g key={x} stroke={T.legno} strokeLinecap="round">
          <path d={`M${x} ${y} v${-h}`} strokeWidth="3.6" />
          <path d={`M${x - 8} ${y - h + 4} h16`} strokeWidth="2.6" />
        </g>
      ))}
      <g transform="translate(24 76)"><Casa s={1} /></g>
      <g transform="translate(98 86)"><Casa s={0.9} tetto={T.blu} /></g>
      <g transform="translate(158 76)"><Casa s={1} tetto={T.viola} /></g>
    </>
  ),
  14: () => (
    <>
      <path d="M-600 40 C-200 34 40 44 90 34 S 300 22 780 36 V900 H-600 Z" fill="#b8e8ac" />
      <Terra y={48} />
      <path d="M30 104 C60 92 126 92 122 76 C118 62 66 70 72 56 C76 48 112 50 132 42" stroke="#fdf5d8" strokeWidth="9" fill="none" strokeLinecap="round" />
      <path d="M30 104 C60 92 126 92 122 76 C118 62 66 70 72 56 C76 48 112 50 132 42" stroke={T.mela} strokeWidth="1.8" strokeDasharray="5 5" fill="none" />
      <path d="M134 43 V14" stroke={T.legno} strokeWidth="2.8" strokeLinecap="round" />
      <path d="M134 14 L156 20 L134 28 Z" fill={T.mela} />
      <g transform="translate(40 74)"><Cipresso h={36} w={0.72} /></g>
      <g transform="translate(26 78)"><Cipresso h={24} w={0.62} fill="#3a9c69" /></g>
      <g transform="translate(158 84)"><Cipresso h={30} w={0.68} fill={T.pinoS} /></g>
    </>
  ),
}

export function ChapterCover({ n, className = '', basso }: { n: number; className?: string; basso?: boolean }) {
  return (
    <svg viewBox="0 0 180 96" className={`overflow-visible ${className}`} aria-hidden preserveAspectRatio={basso ? 'xMidYMax meet' : 'xMidYMid meet'} fill="none">
      {(SCENE[n] ?? SCENE[11])()}
    </svg>
  )
}

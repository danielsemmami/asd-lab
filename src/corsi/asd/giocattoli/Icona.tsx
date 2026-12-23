import { T } from '../../../components/disegno'
import type { GiocoId } from './tipi'

/* Un disegnino per ogni giochino, in un quadrato di 48. */
const SEGNI: Record<GiocoId, JSX.Element> = {
  fila: (
    <>
      {[[3, 30], [14, 15], [25, 36], [36, 22]].map(([x, h], i) => <rect key={x} x={x} y={43 - h} width="9" height={h} rx="2.5" fill={i === 2 ? T.grano : T.ink} />)}
    </>
  ),
  porte: (
    <>
      <path d="M8 44 V20 a16 16 0 0 1 32 0 V44 Z" fill={T.muro} />
      <path d="M12 44 V21 a12 12 0 0 1 24 0 V44 Z" fill={T.ink} />
      <path d="M12 44 V21 a12 12 0 0 1 9 -11.6 V48 Z" fill={T.mela} />
      <text x="28.5" y="34" fontSize="15" textAnchor="middle" fill={T.grano} fontWeight="700">?</text>
    </>
  ),
  strada: (
    <>
      <path d="M8 38 L22 30 L18 12 L40 9 M22 30 L40 34 L40 9" stroke="#fff" strokeWidth="3.4" fill="none" />
      <path d="M8 38 L22 30 L40 34" stroke={T.ink} strokeWidth="5" fill="none" strokeLinecap="round" />
      {[[8, 38], [22, 30], [18, 12], [40, 9]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="4.6" fill={T.ink} />)}
      <circle cx="40" cy="34" r="6.4" fill={T.grano} stroke={T.ink} strokeWidth="2.4" />
    </>
  ),
  dischi: (
    <>
      <rect x="21.5" y="5" width="5" height="36" rx="2.5" fill={T.legno} />
      <rect x="14" y="13" width="20" height="8.5" rx="4.2" fill="#ee829c" />
      <rect x="9" y="22.5" width="30" height="8.5" rx="4.2" fill={T.grano} />
      <rect x="4" y="32" width="40" height="8.5" rx="4.2" fill={T.viola} />
    </>
  ),
  zaino: (
    <>
      <path d="M17 9 q0 -7 7 -7 q7 0 7 7" stroke="#0b5f43" strokeWidth="4" fill="none" />
      <path d="M8 21 Q8 7 24 7 Q40 7 40 21 V39 Q40 45 34 45 H14 Q8 45 8 39 Z" fill={T.pino} />
      <rect x="13" y="28" width="22" height="13" rx="4" fill={T.grano} />
      <path d="M13 33 H35" stroke="#c98a00" strokeWidth="2" />
    </>
  ),
  albero: (
    <>
      <path d="M24 10 L11 26 M24 10 L37 26 M11 26 L18 41" stroke={T.ink} strokeWidth="3" />
      <circle cx="24" cy="10" r="6.6" fill={T.ink} />
      <circle cx="11" cy="26" r="6.6" fill={T.ink} />
      <circle cx="37" cy="26" r="6.6" fill={T.ink} />
      <circle cx="19" cy="41" r="6" fill={T.grano} stroke={T.ink} strokeWidth="2.2" />
    </>
  ),
  ponti: (
    <>
      <path d="M10 12 L38 10 M38 10 L36 38" stroke="#fff" strokeWidth="3" strokeDasharray="3 4" />
      <path d="M10 12 L12 37 L36 38 M10 12 L25 24" stroke={T.ink} strokeWidth="4" fill="none" />
      {[[10, 12, T.grano], [38, 10, T.mela], [12, 37, T.grano], [36, 38, T.grano], [25, 24, T.grano]].map(([x, y, c]) => <circle key={`${x}${y}`} cx={x as number} cy={y as number} r="5.6" fill={c as string} stroke={T.ink} strokeWidth="2.2" />)}
    </>
  ),
  gocce: (
    <>
      <circle cx="16" cy="18" r="13" fill={T.viola} />
      <circle cx="33" cy="31" r="14" fill={T.grano} opacity="0.95" />
      <circle cx="12" cy="13" r="3" fill="#fff" opacity="0.8" />
      <circle cx="28" cy="25" r="3" fill="#fff" opacity="0.8" />
    </>
  ),
  resto: (
    <>
      <rect x="3" y="8" width="34" height="19" rx="3.5" fill="#ff9d8a" />
      <rect x="6" y="11" width="28" height="13" rx="2" fill="none" stroke="#fff" strokeWidth="1.6" />
      <circle cx="31" cy="32" r="13" fill={T.grano} stroke="#c98a1c" strokeWidth="3" />
      <text x="31" y="38" fontSize="16" textAnchor="middle" fill={T.ink} fontWeight="700">2</text>
    </>
  ),
  tratto: (
    <>
      <rect x="12" y="3" width="26" height="41" rx="5" fill="#fff" />
      {[[3, 12, 12], [13, 5, 19], [22, 24, 9], [31, 9, 15]].map(([x, y, h], i) => <rect key={x} x={x} y={y} width="7" height={h} rx="2" fill={i === 2 ? '#ff9d8a' : T.foglia} />)}
      <rect x="40" y="24" width="7" height="16" rx="2" fill="#ff9d8a" />
      <path d="M1 24 H47" stroke={T.ink} strokeWidth="2" />
    </>
  ),
}

export const Icona = ({ id, className = 'w-[46px]' }: { id: GiocoId; className?: string }) => (
  <svg viewBox="0 0 48 48" className={`overflow-visible ${className}`} aria-hidden>
    {SEGNI[id]}
  </svg>
)

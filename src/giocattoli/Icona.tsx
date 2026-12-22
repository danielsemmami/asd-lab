import { DisegnoPapera } from '../components/Paperella'
import { T } from '../components/disegno'
import type { GiocoId } from './tipi'

/* Un disegnino per ogni giochino, in un quadrato di 48. */
const SEGNI: Record<GiocoId, JSX.Element> = {
  papere: (
    <>
      <DisegnoPapera box={{ x: 0, y: 18, width: 21, height: 18.5 }} />
      <DisegnoPapera box={{ x: 15, y: 6, width: 35, height: 31 }} />
      <path d="M1 37 q6 -4 11.5 0 t11.5 0 t11.5 0 t11.5 0 V44 H1 Z" fill="#2f96c9" />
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
      <path d="M8 42 Q10 25 24 27 T40 8" stroke={T.muro} strokeWidth="9" fill="none" strokeLinecap="round" />
      <path d="M8 42 Q10 25 24 27 T40 8" stroke={T.grano} strokeWidth="3" fill="none" strokeDasharray="1 6.5" strokeLinecap="round" />
      <circle cx="8" cy="41" r="5" fill={T.blu} />
      <path d="M40 16 C32 8 33 1 40 1 C47 1 48 8 40 16 Z" fill={T.mela} />
      <circle cx="40" cy="7" r="2.4" fill="#fff" />
    </>
  ),
  dischi: (
    <>
      <rect x="21.5" y="5" width="5" height="36" rx="2.5" fill={T.legno} />
      <rect x="14" y="13" width="20" height="8.5" rx="4.2" fill="#ff8fab" />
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
      <path d="M2 6 H46" stroke={T.legno} strokeWidth="6" strokeLinecap="round" />
      <path d="M24 8 V16 M24 20 Q12 22 12 32 M24 20 Q36 22 36 32" stroke={T.legno} strokeWidth="3" fill="none" />
      <circle cx="24" cy="19" r="7" fill={T.mela} />
      <circle cx="12" cy="36" r="7" fill={T.foglia} />
      <circle cx="36" cy="36" r="7" fill={T.grano} />
    </>
  ),
  ponti: (
    <>
      <ellipse cx="11" cy="33" rx="11" ry="7" fill={T.foglia} />
      <ellipse cx="38" cy="33" rx="10" ry="7" fill={T.foglia} />
      <path d="M9 31 Q24 9 40 31" stroke="#8a5a34" strokeWidth="6" fill="none" />
      <path d="M16 23 V32 M24 20 V32 M32 23 V32" stroke="#8a5a34" strokeWidth="2.6" />
      <path d="M4 43 q5 -4 10 0 t10 0 t10 0 t10 0" stroke="#fff" strokeWidth="2.6" fill="none" strokeLinecap="round" />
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

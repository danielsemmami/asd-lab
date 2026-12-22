/* Tavolozza e pezzi condivisi dalle illustrazioni: colline, cipressi, case. */
export const T = {
  pino: '#25805a',
  pinoS: '#1a6b4a',
  foglia: '#57b857',
  prato: '#a9df83',
  pratoS: '#86cf66',
  grano: '#ffcb3d',
  granoS: '#f2b229',
  tetto: '#ea6547',
  muro: '#fff6e3',
  legno: '#996641',
  acqua: '#8fd3f4',
  acquaS: '#56b3e0',
  sasso: '#bfc9c4',
  sassoS: '#97a69f',
  mela: '#d03a28',
  viola: '#7550cf',
  blu: '#1c73b3',
  bianco: '#fffdf7',
  ink: '#17362d',
}

/** Cipresso con la base in (0, 0). */
export function Cipresso({ h, w = 1, fill = T.pino }: { h: number; w?: number; fill?: string }) {
  const a = 9 * w
  const b = 13 * w
  return (
    <g className="vento" style={{ animationDelay: `${-((h * 7) % 46) / 10}s` }}>
      <rect x={-1.8 * w} y={-8 * w} width={3.6 * w} height={10 * w} fill={T.legno} />
      <path d={`M0 ${-h} C ${a} ${-h * 0.7} ${b} ${-h * 0.34} ${a} ${-h * 0.12} Q ${a * 0.5} ${-5 * w} 0 ${-5 * w} Q ${-a * 0.5} ${-5 * w} ${-a} ${-h * 0.12} C ${-b} ${-h * 0.34} ${-a} ${-h * 0.7} 0 ${-h} Z`} fill={fill} />
      <path d={`M0 ${-h * 0.96} C ${-a} ${-h * 0.68} ${-b * 0.95} ${-h * 0.34} ${-a * 0.85} ${-h * 0.13} C ${-a * 0.1} ${-h * 0.3} ${-a * 0.2} ${-h * 0.7} 0 ${-h * 0.96} Z`} fill="#fff" opacity="0.14" />
    </g>
  )
}

/** Casetta con il centro della base in (0, 0). */
export function Casa({ s = 1, tetto = T.tetto, porta = T.legno }: { s?: number; tetto?: string; porta?: string }) {
  return (
    <g transform={`scale(${s})`}>
      <rect x="6.5" y="-33" width="4.5" height="10" fill={T.legno} />
      <rect x="-15" y="-19" width="30" height="19" fill={T.muro} />
      <path d="M-19 -18 L-9 -31 H9 L19 -18 Z" fill={tetto} />
      <path d="M-9 0 v-9 a3.6 3.6 0 0 1 7.2 0 v9 z" fill={porta} />
      <rect x="4" y="-13" width="6.5" height="6.5" fill={T.acquaS} />
    </g>
  )
}

/** Paperella con il petto verso sinistra, a pelo d'acqua in (0, 0). */
export function Papera({ s = 1, fill = T.bianco }: { s?: number; fill?: string }) {
  return (
    <g transform={`scale(${s})`}>
      <g className="galleggia" style={{ animationDelay: `${-s * 1.7}s` }}>
      <path d="M-9 0 C-13 -4 -10 -9 -6 -8 C1 -7 5 -9 11 -11 C12 -5 9 0 3 0 Z" fill={fill} />
      <circle cx="-8" cy="-12" r="4.6" fill={fill} />
      <path d="M-12 -12.5 l-5 1.6 l5 1.4 z" fill="#ffa256" />
      <circle cx="-9" cy="-13" r="0.9" fill={T.ink} />
      </g>
    </g>
  )
}

/** Il sole che sorride, centrato nell'origine e con raggio 57. */
export const Sole = () => (
  <>
    <g className="raggi">
      {Array.from({ length: 12 }, (_, i) => <path key={i} d="M-5 -43 L0 -57 L5 -43 Z" fill="#ffcb3d" transform={`rotate(${i * 30})`} />)}
    </g>
    <circle r="38" fill="#ffcb3d" />
    <circle r="31" fill="#ffe27a" cx="-4" cy="-4" opacity="0.6" />
    <g className="occhio" fill={T.ink}><circle cx="-11" cy="-4" r="3.6" /><circle cx="11" cy="-4" r="3.6" /></g>
    <path d="M-9 8 q9 9 18 0" stroke={T.ink} strokeWidth="3.4" strokeLinecap="round" fill="none" />
    <circle cx="-20" cy="6" r="5" fill="#ffa256" opacity="0.7" /><circle cx="20" cy="6" r="5" fill="#ffa256" opacity="0.7" />
  </>
)

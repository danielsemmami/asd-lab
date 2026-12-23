import { useReducedMotion } from 'framer-motion'

const M = 'M7.5 31 C10 20 11.2 10.4 14 10.4 C16.7 10.4 17.3 22.6 20 22.6 C22.7 22.6 23.3 10.4 26 10.4 C28.8 10.4 30 20 32.5 31'
// dal massimo di destra la pallina scende e si ferma nel minimo
const DISCESA = 'M26 10.4 C23.3 10.4 22.7 22.6 20 22.6 C18.6 22.6 17.9 19 17.2 16.4 C17.9 19 18.6 22.6 20 22.6 C21 22.6 21.6 20.6 22 18.8 C21.6 20.6 21 22.6 20 22.6'

/** Il marchio: una M che è il grafico di una funzione con due massimi, e un punto nel suo minimo. Sta in un quadrato di 40. */
export function Marchio({ vivo, segno = 'var(--color-yellow)', fondo = 'var(--color-ink)' }: { vivo?: boolean; segno?: string; fondo?: string }) {
  const fermo = useReducedMotion()
  return (
    <g>
      <path d={M} fill="none" stroke="#fff" strokeWidth="3.3" strokeLinecap="round" strokeLinejoin="round" />
      {vivo && !fermo ? (
        <circle r="3.9" fill={segno} stroke={fondo} strokeWidth="1.5">
          <animateMotion dur="6s" repeatCount="indefinite" path={DISCESA} keyPoints="0;0;0.44;0.58;0.74;0.86;1;1" keyTimes="0;0.06;0.2;0.27;0.34;0.4;0.46;1" calcMode="linear" />
        </circle>
      ) : (
        <circle cx="20" cy="22.6" r="3.9" fill={segno} stroke={fondo} strokeWidth="1.5" />
      )}
    </g>
  )
}

export function Logo({ size = 40, fondo = 'var(--color-ink)', segno }: { size?: number; fondo?: string; segno?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" className="shrink-0" style={{ borderRadius: size * 0.27 }} aria-hidden>
      <rect width="40" height="40" style={{ fill: fondo }} />
      <Marchio fondo={fondo} segno={segno} />
    </svg>
  )
}

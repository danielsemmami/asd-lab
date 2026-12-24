import { motion, useReducedMotion } from 'framer-motion'

/*
  Il marchio: una sigma da stampa con le sue grazie, girata di un quarto, che così diventa la M, e davanti la
  chiocciola che fa da a. Come nei libri un'asta è piena e l'altra sottile. Sta in un quadrato di 40.
  Le stesse forme sono in index.html e in android/res/drawable. In public/favicon.svg è appena più piena, per
  leggersi anche a 16 pixel.
*/
const SIGMA = 'M100 0V76L75 78.5V74.5Q94 73.5 94 59V17.4L54.3 51.1L7 10.9V59Q7 73.5 25 74.5V78.5L0 76V0H4L50 39L96 0Z'
const CODA = 'M4.25 -4.15V1.35A2.87 2.87 0 0 0 10 1.35V0A10 10 0 1 0 5.4 8.4'
const GIALLO = '#ffc933'

/** La chiocciola, con il centro in 0. `moto` è la classe che la fa girare su se stessa. */
function Chiocciola({ moto = 'rotola' }: { moto?: string }) {
  return (
    <g className={moto} fill="none" stroke={GIALLO} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
      <circle r="4.25" />
      <path d={CODA} />
    </g>
  )
}

/** Con `vivo` la chiocciola continua a girare, con `giri` fa un giro ogni volta che il numero cresce. */
export function Marchio({ vivo, giri }: { vivo?: boolean; giri?: number }) {
  return (
    <g>
      <path d={SIGMA} transform="translate(5 6.9) scale(.285)" fill="#fff" />
      <circle cx="29.8" cy="28.3" r="6.5" fill="#000" />
      <g transform="translate(29.8 28.3) scale(.47)">
        {giri === undefined ? (
          <Chiocciola moto={vivo ? 'gira' : 'rotola'} />
        ) : (
          <motion.g initial={false} animate={{ rotate: giri * 360 }} transition={{ type: 'spring', stiffness: 120, damping: 17 }} style={{ originX: '0px', originY: '0px' }}>
            <Chiocciola moto="" />
          </motion.g>
        )}
      </g>
    </g>
  )
}

export function Logo({ size = 40 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" className="shrink-0" style={{ borderRadius: size * 0.25 }} aria-hidden>
      <rect width="40" height="40" />
      <Marchio />
    </svg>
  )
}

/** Il nome per esteso, dove la sigma fa da M e la chiocciola da a. All'apertura la sigma si gira e la chiocciola arriva rotolando. */
export function Insegna({ className = '' }: { className?: string }) {
  const fermo = useReducedMotion()
  return (
    <span className={`marca inline-flex items-baseline leading-none ${className}`} role="img" aria-label="Mathsterclass">
      <svg viewBox="0 0 41.4 22" className="h-[0.74em] w-auto shrink-0 overflow-visible" aria-hidden>
        <motion.g initial={fermo ? false : { rotate: -90 }} animate={{ rotate: 0 }} transition={{ type: 'spring', stiffness: 150, damping: 15, delay: 0.35 }} style={{ originX: '50%', originY: '50%' }}>
          <path d={SIGMA} transform="translate(.4 0) scale(.28)" fill="#fff" />
        </motion.g>
        <motion.g initial={fermo ? false : { x: 40, rotate: 540 }} animate={{ x: 0, rotate: 0 }} transition={{ type: 'spring', stiffness: 90, damping: 15, delay: 0.75 }} style={{ transformBox: 'fill-box', originX: '50%', originY: '50%' }}>
          <g transform="translate(33.2 14.7)">
            <circle r="8.6" fill="#000" />
            <g transform="scale(.655)">
              <Chiocciola />
            </g>
          </g>
        </motion.g>
      </svg>
      <motion.span aria-hidden className="ml-[0.03em]" initial={fermo ? false : { opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.35, delay: 0.95 }}>
        thsterclass
      </motion.span>
    </span>
  )
}

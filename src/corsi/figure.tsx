import { contours } from 'd3-contour'

/* Le insegne dei corsi, per la pagina in cui si scelgono. Ogni corso ne ha una. */

const NODI: [number, number, string][] = [[42, 92, '#f7bf3c'], [104, 40, '#ee829c'], [112, 132, '#6fc27a'], [186, 78, '#7fb2e6'], [252, 34, '#f29c55'], [262, 128, '#c9b6f7'], [330, 84, '#f7bf3c']]
const ARCHI: [number, number, boolean?][] = [[0, 1], [0, 2, true], [1, 3], [2, 3, true], [1, 4], [3, 5, true], [4, 5], [4, 6], [5, 6, true]]

/** Un cammino minimo acceso su un grafo. */
export function FiguraAsd({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 372 170" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden>
      <rect width="372" height="170" fill="#15213a" />
      {ARCHI.map(([a, b, on]) => <line key={`${a}${b}`} x1={NODI[a][0]} y1={NODI[a][1]} x2={NODI[b][0]} y2={NODI[b][1]} stroke={on ? '#f7bf3c' : '#46567d'} strokeWidth={on ? 6 : 3} strokeLinecap="round" />)}
      {NODI.map(([x, y, c], i) => <circle key={i} cx={x} cy={y} r={i === 0 || i === 6 ? 17 : 13} fill={c} />)}
    </svg>
  )
}

const LARGO = 62
const ALTO = 30
const conca = (x: number, y: number) => 0.55 * (x - 0.9) ** 2 + 1.5 * (y + 0.35 - 0.35 * Math.sin(1.5 * x)) ** 2 + 0.5 * Math.cos(1.7 * x) * Math.cos(1.4 * y)
const PX = (i: number) => -3.1 + (i / (LARGO - 1)) * 6.2
const PY = (j: number) => 1.5 - (j / (ALTO - 1)) * 3
const FASCE = ['#cfe5dc', '#a9d3cd', '#7dbabb', '#4d9ba3', '#2a7784', '#165460', '#0d3b45']
let mappa: string[] | null = null
function isolinee() {
  if (mappa) return mappa
  const z = Array.from({ length: LARGO * ALTO }, (_, k) => -conca(PX(k % LARGO), PY(Math.floor(k / LARGO))))
  const soglie = [-60, -4.6, -2.9, -1.8, -1, -0.45, -0.05]
  mappa = contours().size([LARGO, ALTO]).thresholds(soglie)(z).map((c) => c.coordinates.flat().map((anello) => `M${anello.map(([x, y]) => `${(x * 6).toFixed(1)} ${(y * 5.667).toFixed(1)}`).join('L')}Z`).join(''))
  return mappa
}
/** Curve di livello di una funzione e la discesa del gradiente verso il suo minimo. */
export function FiguraCalcolo({ className = '' }: { className?: string }) {
  const passi: [number, number][] = [[-2.45, 1.1]]
  for (let k = 0; k < 26; k++) {
    const [x, y] = passi[k]
    const h = 1e-4
    const gx = (conca(x + h, y) - conca(x - h, y)) / (2 * h)
    const gy = (conca(x, y + h) - conca(x, y - h)) / (2 * h)
    passi.push([x - 0.12 * gx, y - 0.12 * gy])
  }
  const X = (x: number) => ((x + 3.1) / 6.2) * 372
  const Y = (y: number) => ((1.5 - y) / 3) * 170
  const [mx, my] = passi[passi.length - 1]
  return (
    <svg viewBox="0 0 372 170" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden>
      {isolinee().map((d, i) => <path key={i} d={d} fill={FASCE[i]} stroke="#f3f8f6" strokeOpacity="0.55" strokeWidth="0.9" />)}
      <path d={`M${passi.map(([x, y]) => `${X(x).toFixed(1)} ${Y(y).toFixed(1)}`).join('L')}`} fill="none" stroke="#fff" strokeWidth="2.4" strokeLinejoin="round" />
      {passi.slice(0, 9).map(([x, y], i) => <circle key={i} cx={X(x)} cy={Y(y)} r="4.4" fill="#cf2a63" stroke="#fff" strokeWidth="1.5" />)}
      <circle cx={X(mx)} cy={Y(my)} r="7" fill="#f4c54a" stroke="#0d3b45" strokeWidth="2" />
    </svg>
  )
}

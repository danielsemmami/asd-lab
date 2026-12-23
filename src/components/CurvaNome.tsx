import { useReducedMotion } from 'framer-motion'
import { useEffect, useMemo, useRef } from 'react'
import { curvaDi } from './Avatar'

/*
  La figura di Lissajous di un nome, disegnata come al banco di un laboratorio:
  un'onda in alto dà la x, un'onda a destra dà la y, e il punto che le segue
  tutte e due traccia la curva che poi diventa il ritratto del profilo.
*/
const L = 260 // lato del quadrato
const M = 30 // margine
const S = 74 // spessore delle strisce con le onde
const W = M + L + S + 14
const N = 260

export function CurvaNome({ nome, className = '' }: { nome: string; className?: string }) {
  const { a, b, delta } = useMemo(() => curvaDi(nome || 'mathsterclass'), [nome])
  const fermo = useReducedMotion()
  const punto = useRef<SVGCircleElement>(null)
  const suX = useRef<SVGCircleElement>(null)
  const suY = useRef<SVGCircleElement>(null)
  const guida = useRef<SVGPathElement>(null)
  const scia = useRef<SVGPathElement>(null)
  const top = S + 14
  const cx = M + L / 2
  const cy = top + L / 2
  const R = L / 2 - 14
  const px = (t: number) => cx + R * Math.sin(a * t + delta)
  const py = (t: number) => cy + R * Math.sin(b * t)
  const onda = (t: number) => ((t % (2 * Math.PI)) / (2 * Math.PI)) * S
  const curva = useMemo(() => Array.from({ length: N + 1 }, (_, i) => { const t = (i / N) * 2 * Math.PI; return `${i ? 'L' : 'M'}${px(t).toFixed(1)} ${py(t).toFixed(1)}` }).join(''), [a, b, delta])
  const ondaX = useMemo(() => Array.from({ length: N + 1 }, (_, i) => { const t = (i / N) * 2 * Math.PI * 0.999; return `${i ? 'L' : 'M'}${px(t).toFixed(1)} ${(S - onda(t)).toFixed(1)}` }).join(''), [a, delta])
  const ondaY = useMemo(() => Array.from({ length: N + 1 }, (_, i) => { const t = (i / N) * 2 * Math.PI * 0.999; return `${i ? 'L' : 'M'}${(M + L + 14 + onda(t)).toFixed(1)} ${py(t).toFixed(1)}` }).join(''), [b])

  useEffect(() => {
    let id = 0
    let prima = 0
    let t = 0.4
    const metti = () => {
      const [x, y, w] = [px(t), py(t), onda(t)]
      punto.current?.setAttribute('transform', `translate(${x} ${y})`)
      suX.current?.setAttribute('transform', `translate(${x} ${S - w})`)
      suY.current?.setAttribute('transform', `translate(${M + L + 14 + w} ${y})`)
      guida.current?.setAttribute('d', `M${x} ${S - w}V${y}H${M + L + 14 + w}`)
      let d = ''
      for (let k = 0; k <= 34; k++) {
        const u = t - (34 - k) * 0.016
        d += `${k ? 'L' : 'M'}${px(u).toFixed(1)} ${py(u).toFixed(1)}`
      }
      scia.current?.setAttribute('d', d)
    }
    metti()
    if (fermo) return
    const giro = (ora: number) => {
      if (prima) t = (t + Math.min(50, ora - prima) * 0.00042) % (2 * Math.PI)
      prima = ora
      metti()
      id = requestAnimationFrame(giro)
    }
    id = requestAnimationFrame(giro)
    return () => cancelAnimationFrame(id)
  }, [a, b, delta, fermo])

  return (
    <svg viewBox={`0 0 ${W} ${top + L + 8}`} className={className} role="img" aria-label={`Curva con ${a} oscillazioni in orizzontale e ${b} in verticale`}>
      <rect x={M} y={top} width={L} height={L} rx="4" fill="#fff" fillOpacity="0.07" />
      {Array.from({ length: 11 }, (_, i) => (
        <g key={i} stroke="#fff" strokeOpacity={i === 5 ? 0.4 : 0.12} strokeWidth="1">
          <path d={`M${M + (i * L) / 10} ${top}v${L}M${M} ${top + (i * L) / 10}h${L}`} />
        </g>
      ))}
      <path d={ondaX} fill="none" stroke="#8fd3cf" strokeWidth="2" strokeOpacity="0.85" />
      <path d={ondaY} fill="none" stroke="#f3a5bb" strokeWidth="2" strokeOpacity="0.85" />
      <path d={curva} fill="none" stroke="#fff" strokeWidth="2.6" strokeOpacity="0.9" strokeLinejoin="round" />
      <path ref={guida} fill="none" stroke="#fff" strokeOpacity="0.45" strokeDasharray="3 5" />
      <path ref={scia} fill="none" stroke="#f4c54a" strokeWidth="5" strokeLinecap="round" />
      <circle ref={suX} r="4.5" fill="#8fd3cf" />
      <circle ref={suY} r="4.5" fill="#f3a5bb" />
      <circle ref={punto} r="8" fill="#f4c54a" />
    </svg>
  )
}

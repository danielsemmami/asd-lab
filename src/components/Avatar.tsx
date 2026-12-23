import { useMemo } from 'react'
import { hashStr } from '../lib/daily'

/*
  Il ritratto di un nome: una curva di Lissajous, x = sin(aθ + δ) e y = sin(bθ).
  Le frequenze, lo sfasamento e i colori si ricavano dal nome, quindi lo stesso
  nome disegna sempre la stessa curva.
*/
const FREQ: [number, number][] = [[1, 2], [2, 3], [3, 4], [1, 3], [3, 5], [2, 5], [4, 5], [3, 2], [5, 4], [4, 3], [5, 2], [5, 3]]
const TINTE: [string, string][] = [['#15213a', '#f7bf3c'], ['#0b6b70', '#ffffff'], ['#cf2a63', '#ffe3ea'], ['#5b45b0', '#f7dd95'], ['#1c73b3', '#ffffff'], ['#9a4a0c', '#ffe6d1'], ['#20702c', '#ffffff'], ['#7a2048', '#f6c7d6']]

export function curvaDi(nome: string) {
  const h = hashStr(nome.toLowerCase())
  const [a, b] = FREQ[h % FREQ.length]
  const delta = (((h >>> 6) % 7) + 1) * (Math.PI / 9)
  const [fondo, segno] = TINTE[(h >>> 12) % TINTE.length]
  const N = 160
  const d = Array.from({ length: N }, (_, i) => {
    const t = (i / N) * 2 * Math.PI
    return `${i ? 'L' : 'M'}${(20 + 12.5 * Math.sin(a * t + delta)).toFixed(2)} ${(20 + 12.5 * Math.sin(b * t)).toFixed(2)}`
  }).join('')
  return { d: `${d}Z`, fondo, segno, a, b, delta }
}

export function Avatar({ nome, size = 40, className = '' }: { nome: string; size?: number; className?: string }) {
  const c = useMemo(() => curvaDi(nome), [nome])
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" className={`shrink-0 rounded-full ${className}`} aria-hidden>
      <rect width="40" height="40" fill={c.fondo} />
      <path d={c.d} fill="none" stroke={c.segno} strokeWidth={size > 70 ? 1.5 : 2} strokeLinejoin="round" />
    </svg>
  )
}

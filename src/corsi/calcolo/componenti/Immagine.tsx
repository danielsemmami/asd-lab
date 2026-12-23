import { useEffect, useRef } from 'react'
import type { Mat } from '../num/matrici'

/** Una matrice guardata come immagine in scala di grigi. Con segno, lo zero è grigio medio. */
export function Immagine({ A, nome, segno, max, className = '' }: { A: Mat; nome: string; segno?: boolean; max?: number; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const [n, m] = [A.length, A[0].length]
  useEffect(() => {
    const c = ref.current?.getContext('2d')
    if (!c) return
    const d = c.createImageData(m, n)
    const top = max ?? 1
    for (let i = 0; i < n; i++)
      for (let j = 0; j < m; j++) {
        const v = segno ? 0.5 + A[i][j] / (2 * top) : A[i][j] / top
        const g = Math.max(0, Math.min(255, Math.round(v * 255)))
        const k = 4 * (i * m + j)
        d.data[k] = d.data[k + 1] = d.data[k + 2] = g
        d.data[k + 3] = 255
      }
    c.putImageData(d, 0, 0)
  }, [A, n, m, segno, max])
  return <canvas ref={ref} width={m} height={n} role="img" aria-label={nome} className={`block w-full rounded-md border-[1.5px] border-line ${className}`} style={{ imageRendering: 'pixelated', aspectRatio: `${m} / ${n}` }} />
}

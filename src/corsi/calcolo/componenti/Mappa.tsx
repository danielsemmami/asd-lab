import { useMemo, type ReactNode } from 'react'
import { Curva, Livelli, Maniglia, Piano, Punto } from '../../../viz/Piano'
import type { Paesaggio } from '../num/ottimo'

/** Quote scelte in modo che ogni fascia copra un pezzo di mappa visibile. */
export function quote(f: (x: number, y: number) => number, x: [number, number], y: [number, number], n = 13): number[] {
  const v: number[] = []
  for (let i = 0; i < 48; i++) for (let j = 0; j < 32; j++) v.push(f(x[0] + ((x[1] - x[0]) * (i + 0.5)) / 48, y[0] + ((y[1] - y[0]) * (j + 0.5)) / 32))
  v.sort((a, b) => a - b)
  return Array.from({ length: n }, (_, k) => v[Math.floor(((k + 0.35) / n) ** 1.35 * (v.length - 1))]).filter((s, i, a) => i === 0 || s > a[i - 1] + 1e-9)
}

interface MappaProps {
  p: Pick<Paesaggio, 'f' | 'x' | 'y' | 'minimi' | 'nome'>
  tracce?: { pts: [number, number][]; colore: string; spesso?: number; punti?: boolean }[]
  da?: [number, number]
  su?: (x: number, y: number) => void
  arrivi?: boolean
  forma?: number
  max?: number
  min?: number
  nudo?: boolean
  children?: ReactNode
  className?: string
}
/** Una funzione di due variabili vista dall'alto, come una carta con le quote. */
export function Mappa({ p, tracce = [], da, su, arrivi, forma = 0.62, max = 440, min = 260, nudo, children, className }: MappaProps) {
  const soglie = useMemo(() => quote(p.f, p.x, p.y), [p])
  return (
    <Piano x={p.x} y={p.y} uguali forma={forma} max={max} min={min} assi="no" griglia={false} tacche={!nudo} margini={nudo ? { l: 0, r: 0, t: 0, b: 0 } : undefined} sfondo="#e3f0ea" className={className} nome={`Mappa a curve di livello di ${p.nome}, il colore scuro è in basso`} tocca={su}>
      <Livelli f={p.f} soglie={soglie} />
      {arrivi && p.minimi.map((m) => <Punto key={m.join()} x={m[0]} y={m[1]} r={5} vuoto colore="#fff" bordo="#fff" />)}
      {tracce.map((t, i) => (
        <g key={i}>
          <Curva pts={t.pts} colore="#fff" spesso={(t.spesso ?? 2.6) + 2.6} opaca={0.85} />
          <Curva pts={t.pts} colore={t.colore} spesso={t.spesso ?? 2.6} />
          {t.punti !== false && t.pts.slice(0, 60).map((q, k) => <Punto key={k} x={q[0]} y={q[1]} r={k === t.pts.length - 1 ? 6 : 3.4} colore={t.colore} />)}
        </g>
      ))}
      {children}
      {da && su && <Maniglia x={da[0]} y={da[1]} nome="Punto di partenza" su={su} passo={0.1} />}
    </Piano>
  )
}

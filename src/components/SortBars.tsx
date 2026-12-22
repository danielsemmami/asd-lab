import type { SortStep } from '../lib/sortSteps'

/** Barre di un ordinamento: giallo confronto, rosa scrittura, viola pivot, verde definitivo. */
export function SortBars({ step, max, height = 220, label = 'Barre che si stanno ordinando' }: { step: SortStep; max: number; height?: number; label?: string }) {
  const n = step.a.length
  const W = 560
  const H = height
  const bw = W / n
  const sorted = new Set(step.sorted ?? [])
  const gap = n > 60 ? 0.6 : 1.5
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="block w-full" role="img" aria-label={label}>
      {step.a.map((v, i) => {
        const h = Math.max(3, (v / max) * (H - 6))
        const fill = step.write?.includes(i) ? '#ee829c' : step.cmp?.includes(i) ? '#f7bf3c' : step.pivot === i ? '#7550cf' : sorted.has(i) ? '#6fc27a' : '#1c73b3'
        return <rect key={i} x={i * bw + gap} y={H - h} width={Math.max(1, bw - gap * 2)} height={h} rx={n > 60 ? 1 : 3} fill={fill} stroke="#15213a" strokeWidth={n > 60 ? 0.6 : 1.5} />
      })}
    </svg>
  )
}

export function SortLegend() {
  const items: [string, string][] = [
    ['#f7bf3c', 'confronto'],
    ['#ee829c', 'scrittura'],
    ['#7550cf', 'pivot'],
    ['#6fc27a', 'al suo posto'],
  ]
  return (
    <div className="flex flex-wrap gap-3 text-xs font-semibold">
      {items.map(([c, l]) => (
        <span key={l} className="inline-flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-sm border-[1.5px] border-line" style={{ background: c }} /> {l}
        </span>
      ))}
    </div>
  )
}

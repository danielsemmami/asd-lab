import { scaleLinear, scaleLog } from 'd3-scale'
import { line } from 'd3-shape'
import { motion } from 'framer-motion'
import { memo, useId, useState } from 'react'

export interface Series {
  id: string
  label: string
  color: string
  points: [number, number][]
  dash?: string // linee teoriche tratteggiate
  marker?: 'circle' | 'square' | 'triangle' | 'diamond' | 'none'
}

interface Props {
  series: Series[]
  title: string
  desc: string
  xLabel: string
  yLabel: string
  logY?: boolean
  height?: number
  yMax?: number
  fmtX?: (x: number) => string
  hline?: { y: number; label: string }
}

const fmt = (v: number) => (Math.abs(v) >= 10000 ? `${Math.round(v / 1000)}k` : Math.abs(v) >= 100 ? String(Math.round(v)) : String(Math.round(v * 100) / 100))

function Marker({ kind, x, y, color }: { kind: Series['marker']; x: number; y: number; color: string }) {
  const p = { fill: color, stroke: 'var(--color-ink)', strokeWidth: 1.5 }
  if (kind === 'square') return <rect x={x - 4} y={y - 4} width={8} height={8} {...p} />
  if (kind === 'triangle') return <path d={`M${x},${y - 5} L${x + 5},${y + 4} L${x - 5},${y + 4} Z`} {...p} />
  if (kind === 'diamond') return <path d={`M${x},${y - 5} L${x + 5},${y} L${x},${y + 5} L${x - 5},${y} Z`} {...p} />
  if (kind === 'none') return null
  return <circle cx={x} cy={y} r={4} {...p} />
}

export const LineChart = memo(function LineChart({ series, title, desc, xLabel, yLabel, logY, height = 320, yMax, fmtX = fmt, hline }: Props) {
  const id = useId()
  const [hover, setHover] = useState<string | null>(null)
  const W = 640
  const H = height
  const M = { l: 54, r: 132, t: 16, b: 44 }
  const all = series.flatMap((s) => s.points)
  if (!all.length) return null
  const xs = all.map((p) => p[0])
  const ys = all.map((p) => p[1]).filter((v) => Number.isFinite(v))
  const x = scaleLinear().domain([Math.min(...xs), Math.max(...xs)]).range([M.l, W - M.r])
  const top = yMax ?? Math.max(...ys, hline?.y ?? 0) * 1.05
  const y = logY ? scaleLog().domain([Math.max(1, Math.min(...ys.filter((v) => v > 0))), Math.max(2, top)]).range([H - M.b, M.t]).clamp(true) : scaleLinear().domain([0, top || 1]).range([H - M.b, M.t]).clamp(true)
  const mk = line<[number, number]>()
    .defined((p) => Number.isFinite(p[1]) && (!logY || p[1] > 0))
    .x((p) => x(p[0]))
    .y((p) => y(p[1]))

  // etichette dirette a fine linea, spinte per non sovrapporsi
  const ends = series
    .map((s) => {
      const last = [...s.points].reverse().find((p) => Number.isFinite(p[1]))
      return { s, y: last ? y(last[1]) : 0 }
    })
    .sort((a, b) => a.y - b.y)
  for (let i = 1; i < ends.length; i++) if (ends[i].y - ends[i - 1].y < 15) ends[i].y = ends[i - 1].y + 15
  const overflow = ends.length ? ends[ends.length - 1].y - (H - M.b) : 0
  if (overflow > 0) ends.forEach((e) => (e.y -= overflow))

  const xt = x.ticks(6)
  const yt = logY ? (y as ReturnType<typeof scaleLog>).ticks(5).filter((t) => [1, 2, 5].includes(Number(String(t)[0])) && /^\d0*$/.test(String(t))) : (y as ReturnType<typeof scaleLinear>).ticks(5)

  return (
    <figure className="m-0">
      <svg viewBox={`0 0 ${W} ${H}`} className="block w-full" role="img" aria-labelledby={`${id}-t ${id}-d`}>
        <title id={`${id}-t`}>{title}</title>
        <desc id={`${id}-d`}>{desc}</desc>
        {yt.map((t) => (
          <g key={t}>
            <line x1={M.l} x2={W - M.r} y1={y(t)} y2={y(t)} stroke="var(--color-rule)" strokeDasharray="2 4" />
            <text x={M.l - 8} y={y(t)} dy="0.32em" textAnchor="end" fontSize={11} fill="var(--color-ink-soft)" fontWeight={600}>
              {fmt(t)}
            </text>
          </g>
        ))}
        {xt.map((t) => (
          <text key={t} x={x(t)} y={H - M.b + 18} textAnchor="middle" fontSize={11} fill="var(--color-ink-soft)" fontWeight={600}>
            {fmtX(t)}
          </text>
        ))}
        <line x1={M.l} x2={W - M.r} y1={H - M.b} y2={H - M.b} stroke="var(--color-ink)" strokeWidth={2} />
        <line x1={M.l} x2={M.l} y1={M.t} y2={H - M.b} stroke="var(--color-ink)" strokeWidth={2} />
        <text x={(M.l + W - M.r) / 2} y={H - 6} textAnchor="middle" fontSize={12} fontWeight={600} fill="var(--color-ink)">
          {xLabel}
        </text>
        <text transform={`translate(14 ${(M.t + H - M.b) / 2}) rotate(-90)`} textAnchor="middle" fontSize={12} fontWeight={600} fill="var(--color-ink)">
          {yLabel}
          {logY ? ' (scala log)' : ''}
        </text>
        {hline && (
          <g>
            <line x1={M.l} x2={W - M.r} y1={y(hline.y)} y2={y(hline.y)} stroke="var(--color-red)" strokeWidth={2} strokeDasharray="6 4" />
            <text x={M.l + 6} y={y(hline.y) - 6} fontSize={11} fontWeight={600} fill="var(--color-red)">
              {hline.label}
            </text>
          </g>
        )}
        {series.map((s) => {
          const dim = hover && hover !== s.id
          return (
            <g key={s.id} opacity={dim ? 0.18 : 1} style={{ transition: 'opacity .2s' }} onMouseEnter={() => setHover(s.id)} onMouseLeave={() => setHover(null)}>
              {s.dash ? (
                <motion.path d={mk(s.points) ?? ''} fill="none" stroke={s.color} strokeWidth={2.5} strokeDasharray={s.dash} strokeLinejoin="round" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6, delay: 0.3 }} />
              ) : (
                <motion.path d={mk(s.points) ?? ''} fill="none" stroke={s.color} strokeWidth={3.5} strokeLinejoin="round" strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.8, ease: 'easeOut' }} />
              )}
              {!s.dash && s.points.filter((p) => Number.isFinite(p[1])).map((p, i) => <Marker key={i} kind={s.marker} x={x(p[0])} y={y(p[1])} color={s.color} />)}
            </g>
          )
        })}
        {ends.map(({ s, y: ly }) => (
          <g key={s.id} onMouseEnter={() => setHover(s.id)} onMouseLeave={() => setHover(null)} style={{ cursor: 'default' }}>
            <Marker kind={s.dash ? 'none' : s.marker} x={W - M.r + 10} y={ly} color={s.color} />
            {s.dash && <line x1={W - M.r + 3} x2={W - M.r + 17} y1={ly} y2={ly} stroke={s.color} strokeWidth={2.5} strokeDasharray="4 3" />}
            <text x={W - M.r + 22} y={ly} dy="0.32em" fontSize={12} fontWeight={600} fill="var(--color-ink)" opacity={hover && hover !== s.id ? 0.3 : 1}>
              {s.label}
            </text>
          </g>
        ))}
      </svg>
      <details className="mt-1 text-xs">
        <summary className="cursor-pointer font-semibold text-ink-soft">Dati in tabella</summary>
        <div className="mt-1 overflow-x-auto">
          <table className="text-left">
            <thead>
              <tr>
                <th className="pr-3">{xLabel}</th>
                {series.map((s) => (
                  <th key={s.id} className="pr-3">
                    {s.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {series[0].points.map((p, i) => (
                <tr key={i}>
                  <td className="pr-3 font-mono">{fmtX(p[0])}</td>
                  {series.map((s) => (
                    <td key={s.id} className="pr-3 font-mono">
                      {s.points[i] && Number.isFinite(s.points[i][1]) ? fmt(s.points[i][1]) : '—'}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </figure>
  )
})

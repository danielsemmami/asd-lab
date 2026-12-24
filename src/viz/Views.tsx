import { leggibile } from '../lib/tex'
import { AnimatePresence, motion } from 'framer-motion'
import { useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import type { ArrayView, BarsView, DepositoView, GraphView, HashView, MatrixView, PegsView, TextView, Tone, TreeView, View } from '../lib/types'
import { M } from '../components/Tex'
import { usePick } from './PickContext'
import { PlotRender } from './Plot'
import { barCls, edgeColor, toneCls, toneGlyph, toneSvg } from './tones'

/** Un pezzo di disegno che si può scegliere. Con la tastiera si comporta come un pulsante. */
const comando = (attivo: boolean, nome: (string | undefined)[], fai: () => void) =>
  attivo
    ? {
        role: 'button',
        tabIndex: 0,
        'aria-label': nome.filter(Boolean).join(' '),
        onKeyDown: (e: KeyboardEvent) => {
          if (e.key !== 'Enter' && e.key !== ' ') return
          e.preventDefault()
          fai()
        },
      }
    : {}

const MONO = "'Atkinson Hyperlegible Mono Variable', ui-monospace, monospace"
const monoStyle = { fontFamily: MONO }
const DISPLAY = 'var(--font-display)'

const spring = { type: 'spring' as const, stiffness: 420, damping: 34 }

function Title({ children }: { children?: string }) {
  if (!children) return null
  return <div className="mb-2 inline-flex items-center gap-1.5 rounded-full border-[1.5px] border-ink/15 bg-paper px-2.5 py-0.5 text-[13px] font-semibold text-ink-soft">{children}</div>
}

function pickRing(id: string, pick: ReturnType<typeof usePick>) {
  if (pick.right === id) return 'ring-4 ring-green/70'
  if (pick.wrong === id) return 'ring-4 ring-red/70 shake'
  return ''
}

/* --------------------------------- Array -------------------------------- */
export function ArrayRender({ v }: { v: ArrayView }) {
  const pick = usePick()
  const canPick = pick.enabled && pick.target === 'cell'
  const base = v.indexBase ?? 1
  const key = v.key ?? 'A'
  const numeric = v.cells.map((c) => (typeof c.v === 'number' ? c.v : Number.NaN))
  const maxAbs = Math.max(1, ...numeric.filter((x) => Number.isFinite(x)).map(Math.abs))
  const showBars = v.bars && numeric.every((x) => Number.isFinite(x)) && v.cells.length > 0
  const ptrAt = (i: number) => (v.pointers ?? []).filter((p) => p.i === i).map((p) => p.label)
  const lunghe = !showBars && v.cells.some((c) => String(c.v).length > (v.cells.length > 8 ? 2 : 3))
  const w = lunghe ? 'px-2' : v.cells.length > 12 ? 'w-full sm:w-9' : v.cells.length > 8 ? 'w-full sm:w-10' : 'w-full sm:w-11'
  return (
    <div>
      <Title>{v.title}</Title>
      {v.cells.length === 0 ? (
        <div className="h-12 rounded-xl border-[1.5px] border-dashed border-rule px-3 py-3 text-sm text-lead">vuoto</div>
      ) : (
        <div className={`flex items-end overflow-x-auto overflow-y-hidden pb-1 pr-2 pt-4 ${lunghe ? 'flex-wrap gap-x-1.5 gap-y-1' : v.cells.length > 8 ? 'gap-[3px] sm:gap-1.5' : 'gap-1.5'} ${showBars ? 'mx-auto w-full max-w-[720px] justify-center pl-2 sm:gap-2' : ''}`}>
          {v.cells.map((c, i) => {
            const tone: Tone = v.tones?.[i] ?? 'idle'
            const id = `${key}:${i}`
            const val = c.v
            const digitStr = v.pad && typeof val === 'number' ? String(val).padStart(v.pad, '0') : String(val)
            return (
              <motion.div layout transition={spring} key={c.id} className={`flex flex-col items-center ${showBars ? 'min-w-7 max-w-[68px] flex-1 sm:min-w-8' : lunghe ? 'shrink-0' : 'min-w-[25px] max-w-[42px] flex-1 sm:max-w-none sm:flex-none'}`}>
                {showBars && (
                  <div className="flex h-32 w-full items-end sm:h-44">
                    <motion.div
                      layout
                      initial={false}
                      animate={{ y: tone === 'swap' ? [0, -16, 0] : tone === 'compare' || tone === 'active' ? [0, -7, 0] : 0 }}
                      transition={{ ...spring, y: { duration: 0.38 } }}
                      className={`mx-auto w-[88%] rounded-t-xl ${barCls[tone]} ${tone === 'swap' ? 'hatch text-ink/15' : ''}`}
                      style={{ height: `${Math.max(6, (Math.abs(val as number) / maxAbs) * 100)}%` }}
                    />
                  </div>
                )}
                <button
                  type="button"
                  disabled={!canPick}
                  onClick={() => pick.onPick(id)}
                  aria-label={`Posizione ${i + base}, valore ${val}`}
                  className={`relative flex h-11 ${showBars ? 'w-full' : w} items-center justify-center rounded-xl border-[1.5px] font-mono text-[15px] font-semibold transition ${toneCls[tone]} ${canPick ? 'cursor-pointer' : 'cursor-default'} ${pickRing(id, pick)}`}
                >
                  {toneGlyph[tone] && <span className="pointer-events-none absolute -right-1.5 -top-2 grid h-4 min-w-4 place-items-center rounded-full border-[1.5px] border-line bg-white px-0.5 text-[9px] leading-none text-ink" aria-hidden>{toneGlyph[tone]}</span>}
                  {v.digit !== undefined && typeof val === 'number' ? (
                    <span>
                      {digitStr.split('').map((ch, k, arr) => (
                        <span key={k} className={arr.length - 1 - k === v.digit ? 'rounded bg-yellow px-px text-ink' : 'opacity-70'}>
                          {ch}
                        </span>
                      ))}
                    </span>
                  ) : (
                    String(val)
                  )}
                </button>
                {v.showIndex !== false && <div className="mt-1 font-mono text-[13px] text-lead">{i + base}</div>}
                <div className="h-4 font-mono text-[13px] font-bold leading-4 text-pink-deep">{ptrAt(i).join(',')}</div>
              </motion.div>
            )
          })}
        </div>
      )}
    </div>
  )
}

/* ---------------------------------- Tree -------------------------------- */
interface Pos {
  x: number
  y: number
}
export function layoutTree(v: TreeView): { pos: Record<string, Pos>; width: number; depth: number } {
  const pos: Record<string, Pos> = {}
  let cursor = 0
  let maxDepth = 0
  const seen = new Set<string>()
  const binaryWalk = (id: string | null, d: number) => {
    if (!id || !v.nodes[id] || seen.has(id)) return
    seen.add(id)
    const [l, r] = v.nodes[id].children
    binaryWalk(l ?? null, d + 1)
    pos[id] = { x: cursor++, y: d }
    maxDepth = Math.max(maxDepth, d)
    binaryWalk(r ?? null, d + 1)
  }
  const naryWalk = (id: string, d: number): number => {
    if (seen.has(id)) return pos[id]?.x ?? 0
    seen.add(id)
    maxDepth = Math.max(maxDepth, d)
    const kids = v.nodes[id].children.filter((c): c is string => !!c && !!v.nodes[c])
    if (!kids.length) {
      pos[id] = { x: cursor++, y: d }
      return pos[id].x
    }
    const xs = kids.map((k) => naryWalk(k, d + 1))
    pos[id] = { x: (Math.min(...xs) + Math.max(...xs)) / 2, y: d }
    return pos[id].x
  }
  v.roots.forEach((r, idx) => {
    if (idx > 0) cursor += 0.6
    if (v.binary) binaryWalk(r, 0)
    else naryWalk(r, 0)
  })
  return { pos, width: Math.max(1, cursor), depth: maxDepth }
}

export function TreeRender({ v }: { v: TreeView }) {
  const pick = usePick()
  const canPick = pick.enabled && pick.target === 'node'
  const { pos, width, depth } = useMemo(() => layoutTree(v), [v])
  // sul telefono si stringono le colonne, non le scritte: in un albero binario due nodi
  // sulla stessa riga hanno sempre almeno una colonna in mezzo
  const cornice = useRef<HTMLDivElement>(null)
  const [largo, setLargo] = useState(0) // finché non si conosce la larghezza non si disegna niente
  useLayoutEffect(() => {
    const el = cornice.current
    if (!el) return
    const misura = () => el.clientWidth && setLargo(el.clientWidth)
    misura()
    const o = new ResizeObserver(misura)
    o.observe(el)
    return () => o.disconnect()
  }, [v.roots.length === 0]) // l'albero vuoto non ha cornice da misurare
  const UX = Math.max(v.binary ? 21 : 29, Math.min(52, (largo - 28) / width))
  const UY = 64
  const R = v.binary ? 18 : Math.min(18, UX / 2 - 1.5)
  const bordo = Math.max(0, R + 6 - UX / 2) // i nodi alle estremità non devono uscire dal disegno
  const targhe = Math.max(0, ...Object.values(v.nodes).map((n) => (n.badge ? n.badge.length * 7.2 + 4 : 0)))
  const W = Math.max(width * UX + 2 * bordo + Math.max(0, targhe - 6), 120)
  const H = (depth + 1) * UY + 26
  const px = (p: Pos) => bordo + p.x * UX + UX / 2
  const py = (p: Pos) => p.y * UY + R + 14
  const edges: { k: string; a: Pos; b: Pos; tone: Tone }[] = []
  for (const id in v.nodes) {
    const a = pos[id]
    if (!a) continue
    for (const c of v.nodes[id].children) if (c && pos[c]) edges.push({ k: `${id}-${c}`, a, b: pos[c], tone: v.edgeTones?.[`${id}-${c}`] ?? 'idle' })
  }
  if (!v.roots.length) return <div><Title>{v.title}</Title><div className="rounded-xl border-[1.5px] border-dashed border-rule px-3 py-3 text-sm text-lead">{v.emptyText ?? 'vuoto'}</div></div>
  return (
    <div>
      <Title>{v.title}</Title>
      <div ref={cornice} className="overflow-x-auto">
        {largo > 0 && <svg viewBox={`0 0 ${W} ${H}`} className="mx-auto block" style={{ width: W > largo ? W : Math.min(W * 1.3, largo, 900), height: 'auto', maxWidth: 'none' }} role={pick.enabled ? 'group' : 'img'} aria-label="Albero">
          {edges.map((e) => (
            <motion.line key={e.k} initial={false} animate={{ x1: px(e.a), y1: py(e.a), x2: px(e.b), y2: py(e.b) }} transition={spring} stroke={edgeColor[e.tone]} strokeWidth={e.tone === 'idle' ? 2.8 : 4.6} strokeLinecap="round" />
          ))}
          {Object.values(v.nodes).map((n) => {
            const p = pos[n.id]
            if (!p) return null
            const tone = n.tone ?? 'idle'
            const [fill, stroke, text] = toneSvg[tone]
            const ring = pick.right === n.id ? 'var(--color-green)' : pick.wrong === n.id ? 'var(--color-red)' : null
            const label = String(n.label)
            return (
              <motion.g key={n.id} initial={false} animate={{ x: px(p), y: py(p) }} transition={spring} onClick={() => canPick && pick.onPick(n.id)} style={{ cursor: canPick ? 'pointer' : 'default' }}>
                {ring && <circle r={R + 6} fill="none" stroke={ring} strokeWidth={4} opacity={0.7} />}
                {canPick && <circle r={R + 4} fill="none" stroke="var(--color-pink)" strokeWidth={2} strokeDasharray="4 3" />}
                <g {...comando(canPick, ['Nodo', label, n.badge, n.sub], () => pick.onPick(n.id))}>
                <motion.circle key={tone} r={R} fill={fill} stroke={stroke} strokeWidth={2.4} initial={{ scale: tone === 'idle' || tone === 'muted' ? 1 : 1.32 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 420, damping: 13 }} />
                <text textAnchor="middle" dy="0.35em" fontSize={label.length > 4 ? 10.5 : label.length > 2 ? 12 : 14.5} fontWeight={600} fill={text} style={monoStyle}>
                  {label}
                </text>
                </g>
                {toneGlyph[tone] && tone !== 'path' && (
                  <text x={-R + 1} y={-R + 5} fontSize={12} fontWeight={700} fill="var(--color-ink)" aria-hidden>{toneGlyph[tone]}</text>
                )}
                {n.badge && (
                  <g transform={`translate(${R - 2}, ${-R + 1})`} aria-hidden>
                    <rect x={-2} y={-11} width={n.badge.length * 7.2 + 7} height={16} rx={8} fill="var(--t-rosa)" />
                    <text x={1.5} y={1} fontSize={11.5} fontWeight={700} fill="var(--color-ink)" style={monoStyle}>{n.badge}</text>
                  </g>
                )}
                {n.sub && (
                  <text aria-hidden y={R + 14} textAnchor="middle" fontSize={12.5} fontWeight={600} stroke="#fff" strokeWidth={3.5} paintOrder="stroke" fill="var(--color-ink-soft)" style={monoStyle}>
                    {n.sub}
                  </text>
                )}
              </motion.g>
            )
          })}
        </svg>}
      </div>
    </div>
  )
}

/* --------------------------------- Graph -------------------------------- */
export function GraphRender({ v }: { v: GraphView }) {
  const pick = usePick()
  const canPick = pick.enabled && pick.target === 'node'
  const byId = Object.fromEntries(v.nodes.map((n) => [n.id, n]))
  const R = 4.6
  const pairs = new Set(v.edges.map((e) => `${e.u}>${e.v}`))
  const H = 100
  // dove scrivere ogni peso: a metà dell'arco, oppure un po' più in là se lì c'è già qualcosa
  const messi: [number, number][] = []
  const dove = v.edges.map((e) => {
    const a = byId[e.u]
    const b = byId[e.v]
    if (!v.weighted || e.w === undefined || !a || !b) return 0.5
    const libero = (t: number) => {
      const [x, y] = [a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t]
      return messi.every(([p, q]) => Math.abs(p - x) > 6.6 || Math.abs(q - y) > 5.8) && v.nodes.every((n) => n.id === e.u || n.id === e.v || Math.hypot(n.x - x, n.y - y) > 7.4)
    }
    const t = v.directed && pairs.has(`${e.v}>${e.u}`) ? 0.5 : ([0.5, 0.4, 0.6, 0.33, 0.67, 0.27, 0.73].find(libero) ?? 0.5)
    messi.push([a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t])
    return t
  })
  return (
    <div>
      <Title>{v.title}</Title>
      <svg viewBox={`-4 -4 108 ${H + 8}`} className="mx-auto w-full max-w-[620px]" style={{ maxHeight: 440 }} role={canPick ? 'group' : 'img'} aria-label="Grafo">
        <defs>
          {(['idle', 'path', 'compare', 'frontier', 'done', 'muted', 'bad', 'active'] as Tone[]).map((t) => (
            <marker key={t} id={`arr-${t}`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="4.5" markerHeight="4.5" orient="auto-start-reverse">
              <path d="M0,0 L10,5 L0,10 z" fill={edgeColor[t]} />
            </marker>
          ))}
        </defs>
        {[false, true].map((soloPesi) => v.edges.map((e, i) => {
          const a = byId[e.u]
          const b = byId[e.v]
          if (!a || !b) return null
          const tone = e.tone ?? 'idle'
          const dx = b.x - a.x
          const dy = b.y - a.y
          const len = Math.hypot(dx, dy) || 1
          const ux = dx / len
          const uy = dy / len
          const curved = v.directed && pairs.has(`${e.v}>${e.u}`)
          const off = curved ? 4 : 0
          const nx = -uy * off
          const ny = ux * off
          const x1 = a.x + ux * R + nx * 0.5
          const y1 = a.y + uy * R + ny * 0.5
          const x2 = b.x - ux * (R + (v.directed ? 0.8 : 0)) + nx * 0.5
          const y2 = b.y - uy * (R + (v.directed ? 0.8 : 0)) + ny * 0.5
          const mx = (a.x + b.x) / 2 + nx
          const my = (a.y + b.y) / 2 + ny
          const d = curved ? `M${x1},${y1} Q${mx},${my} ${x2},${y2}` : `M${x1},${y1} L${x2},${y2}`
          const lw = tone === 'idle' ? 1 : tone === 'muted' ? 0.7 : 1.8
          if (soloPesi)
            return (
              <g key={`p${i}`}>
              {v.weighted && e.w !== undefined && (
                <g transform={`translate(${curved ? mx : a.x + dx * dove[i]}, ${curved ? my : a.y + dy * dove[i]})`}>
                  <rect x={-(1.6 + String(e.w).length * 1.25)} y={-2.8} width={3.2 + String(e.w).length * 2.5} height={5.6} rx={2.8} fill={tone === 'idle' || tone === 'muted' ? '#fff' : edgeColor[tone]} stroke="#93a3bd" strokeWidth={0.4} />
                  <text textAnchor="middle" dy="0.36em" fontSize={3.9} fontWeight={600} fill={tone === 'idle' ? 'var(--color-ink)' : tone === 'muted' ? '#7a978a' : '#fff'} style={monoStyle}>
                    {e.w}
                  </text>
                </g>
              )}
              </g>
            )
          return (
            <g key={i}>
              <motion.path initial={false} animate={{ d, stroke: edgeColor[tone] }} strokeWidth={lw} strokeLinecap="round" fill="none" markerEnd={v.directed ? `url(#arr-${tone})` : undefined} strokeDasharray={tone === 'frontier' ? '1.6 1.2' : tone === 'muted' ? '1 1' : undefined} />
            </g>
          )
        }))}
        {v.nodes.map((n) => {
          const tone = n.tone ?? 'idle'
          const [fill, stroke, text] = toneSvg[tone]
          const ring = pick.right === n.id ? 'var(--color-green)' : pick.wrong === n.id ? 'var(--color-red)' : null
          return (
            <g key={n.id} transform={`translate(${n.x}, ${n.y})`} onClick={() => canPick && pick.onPick(n.id)} style={{ cursor: canPick ? 'pointer' : 'default' }}>
              {ring && <circle r={R + 1.8} fill="none" stroke={ring} strokeWidth={1.2} />}
              {canPick && <circle r={R + 1.3} fill="none" stroke="var(--color-pink)" strokeWidth={0.5} strokeDasharray="1.2 1" />}
              <g {...comando(canPick, ['Vertice', String(n.label), n.badge], () => pick.onPick(n.id))}>
              <motion.circle key={tone} r={R} fill={fill} stroke={stroke} strokeWidth={0.75} initial={{ scale: tone === 'idle' || tone === 'muted' ? 1 : 1.32 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 420, damping: 13 }} />
              <text textAnchor="middle" dy="0.36em" fontSize={4.3} fontWeight={600} fill={text} style={{ fontFamily: DISPLAY }}>
                {n.label}
              </text>
              </g>
              {n.badge && (
                <g transform={`translate(${R * 0.55}, ${-R - 1.4})`} aria-hidden={canPick}>
                  <rect x={-0.6} y={-3.3} width={n.badge.length * 2.3 + 2} height={4.7} rx={2.35} fill="var(--t-rosa)" />
                  <text x={0.4} y={0.35} fontSize={3.7} fontWeight={700} fill="var(--color-ink)" style={monoStyle}>
                    {n.badge}
                  </text>
                </g>
              )}
            </g>
          )
        })}
      </svg>
    </div>
  )
}

/* -------------------------------- Matrix -------------------------------- */
export function MatrixRender({ v }: { v: MatrixView }) {
  const pick = usePick()
  const canPick = pick.enabled && pick.target === 'matrix'
  if (v.tex) return <MatriceTex v={v} />
  return (
    <div className="min-w-0">
      <Title>{v.title}</Title>
      <div className="overflow-x-auto">
        <table className="border-separate border-spacing-1 font-mono text-[13px]">
          {v.colHeads && (
            <thead>
              <tr>
                {v.rowHeads && <th className="px-1 text-left text-[13px] font-normal text-lead">{v.corner ?? ''}</th>}
                {v.colHeads.map((h, j) => (
                  <th key={j} className="min-w-9 px-1 text-center font-bold text-pink-deep">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
          )}
          <tbody>
            {v.cells.map((row, r) => (
              <tr key={r}>
                {v.rowHeads && <th className="whitespace-nowrap pr-2 text-right font-bold text-blue">{v.rowHeads[r]}</th>}
                {row.map((c, cI) => {
                  const tone: Tone = v.tones?.[`${r},${cI}`] ?? 'idle'
                  const id = `${r},${cI}`
                  return (
                    <td key={cI} className="p-0">
                      <button type="button" disabled={!canPick} aria-label={`${v.rowHeads?.[r] ?? `riga ${r}`}, ${v.colHeads?.[cI] ?? `colonna ${cI}`}: ${c ?? 'vuota'}`} onClick={() => pick.onPick(id)} className={`h-9 min-w-9 w-full rounded-lg border-[1.5px] px-1 text-center font-semibold transition-colors ${toneCls[tone]} ${c === null ? 'border-dashed !bg-transparent' : ''} ${canPick ? '' : ''} ${pickRing(id, pick)}`}>
                        {c === null ? '' : String(c)}
                      </button>
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

/** La stessa matrice con i numeri composti e le parentesi tonde. */
function MatriceTex({ v }: { v: MatrixView }) {
  const pick = usePick()
  const canPick = pick.enabled && pick.target === 'matrix'
  const n = v.cells[0]?.length ?? 0
  const largo = n > 6 ? 'min-w-9 h-9 text-[15px]' : n > 2 ? 'min-w-10 h-10 text-[16px] sm:min-w-12 sm:h-12 sm:text-[17px]' : 'min-w-11 h-11 text-[17px] sm:min-w-12 sm:h-12'
  return (
    <div className="min-w-0">
      <Title>{v.title}</Title>
      <div className="overflow-x-auto pb-1">
        <div className={`${v.rowHeads || v.colHeads ? '' : 'parentesi'} inline-grid gap-1`} style={{ gridTemplateColumns: `${v.rowHeads ? 'auto ' : ''}repeat(${n}, auto)` }}>
          {v.colHeads && (
            <>
              {v.rowHeads && <span />}
              {v.colHeads.map((h, j) => <span key={`h${j}`} className="self-end pb-0.5 text-center text-[14px] text-lead"><M>{String(h)}</M></span>)}
            </>
          )}
          {v.cells.map((riga, r) => (
            <div key={r} className="contents">
              {v.rowHeads && <span className="self-center pr-1.5 text-right text-[15px] text-lead"><M>{String(v.rowHeads[r])}</M></span>}
              {riga.map((c, j) => {
                const tone: Tone = v.tones?.[`${r},${j}`] ?? 'idle'
                const id = `${v.key ? `${v.key}:` : ''}${r},${j}`
                return (
                  <motion.button
                    key={j}
                    type="button"
                    disabled={!canPick}
                    onClick={() => pick.onPick(id)}
                    initial={false}
                    animate={{ scale: tone === 'swap' || tone === 'active' ? [1, 1.07, 1] : 1 }}
                    transition={{ duration: 0.3 }}
                    className={`${largo} ${v.sep === j ? 'ml-2.5' : ''} relative grid place-items-center rounded-lg border-[1.5px] px-1.5 tabular-nums transition-colors ${toneCls[tone]} ${c === null ? 'border-dashed !bg-transparent' : ''} ${canPick ? 'cursor-pointer' : 'cursor-default'} ${pickRing(id, pick)}`}
                  >
                    <span className="sr-only">{`riga ${r + 1}, colonna ${j + 1}, ${typeof c === 'string' ? leggibile(c) || 'vuota' : (c ?? 'vuota')}`}</span>
                    <span aria-hidden>{c === null ? '' : <M>{String(c)}</M>}</span>
                  </motion.button>
                )
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

/* --------------------------------- Hash --------------------------------- */
export function HashRender({ v }: { v: HashView }) {
  const pick = usePick()
  const canPick = pick.enabled && pick.target === 'slot'
  return (
    <div>
      <Title>{v.title}</Title>
      <div className="flex flex-wrap items-start gap-1.5">
        {v.slots.map((s, i) => {
          const tone: Tone = v.tones?.[i] ?? 'idle'
          const id = `slot:${i}`
          return (
            <div key={i} className="flex flex-col items-center">
              <div className="mb-0.5 font-mono text-[13px] text-lead">{i}</div>
              <button type="button" disabled={!canPick} onClick={() => pick.onPick(id)} aria-label={`Slot ${i}`} className={`relative flex h-12 w-11 items-center justify-center rounded-xl border-[1.5px] font-mono text-[15px] font-semibold transition sm:w-12 ${toneCls[tone]} ${canPick ? 'cursor-pointer' : ''} ${pickRing(id, pick)}`}>
                {toneGlyph[tone] && <span className="pointer-events-none absolute -right-1.5 -top-2 grid h-4 min-w-4 place-items-center rounded-full border-[1.5px] border-line bg-white px-0.5 text-[9px] leading-none" aria-hidden>{toneGlyph[tone]}</span>}
                {v.chains ? '•' : s === null ? <span className="text-rule">/</span> : String(s)}
              </button>
              {v.chains && (
                <div className="mt-1 flex flex-col items-center">
                  {v.chains[i].map((k, j) => (
                    <motion.div layout key={`${k}-${j}`} initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col items-center">
                      <div className="h-2.5 w-0.5 bg-ink" />
                      <div className={`flex h-8 w-11 items-center justify-center rounded-lg border-[1.5px] font-mono text-xs font-semibold sm:w-12 ${j === 0 && tone === 'done' ? toneCls.done : toneCls.idle}`}>{k}</div>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

/* ------------------------------- Pegs (Hanoi) ---------------------------- */
const discColors = ['var(--color-pink)', 'var(--color-blue)', 'var(--color-yellow)', 'var(--color-green)', 'var(--color-violet)', 'var(--color-orange)', 'var(--color-teal)']
export function PegsRender({ v }: { v: PegsView }) {
  const W = 330
  const H = 40 + v.n * 18
  const pegX = [55, 165, 275]
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="mx-auto w-full max-w-[600px]" role="img" aria-label="Torre di Hanoi">
      <rect x={10} y={H - 10} width={W - 20} height={7} rx={3.5} fill="var(--color-ink)" />
      {pegX.map((x, i) => (
        <g key={i}>
          <rect x={x - 3} y={20} width={6} height={H - 30} rx={3} fill="var(--color-ink)" />
          <text x={x} y={13} textAnchor="middle" fontSize={11} fontWeight={700} fill="var(--color-ink-soft)">
            piolo {i + 1}
          </text>
        </g>
      ))}
      {v.pegs.flatMap((peg, pi) =>
        peg.map((d, level) => {
          const w = 24 + (d / v.n) * 80
          return (
            <motion.rect key={`d${d}`} layout initial={false} animate={{ x: pegX[pi] - w / 2, y: H - 10 - (level + 1) * 17 }} transition={spring} width={w} height={15} rx={7.5} fill={discColors[(d - 1) % discColors.length]} stroke="var(--color-ink)" strokeWidth={v.moving === d ? 3.5 : 2} />
          )
        }),
      )}
    </svg>
  )
}

/* ------------------------------- Timeline -------------------------------- */
export function TimelineRender({ v }: { v: BarsView }) {
  const total = v.items.reduce((s, x) => s + x.len, 0) || 1
  let acc = 0
  return (
    <div>
      <Title>{v.title}</Title>
      <div className="flex w-full max-w-[640px] overflow-hidden rounded-xl border-[1.5px] border-line">
        {v.items.map((it) => {
          const start = acc
          acc += it.len
          return (
            <motion.div layout key={it.id} transition={spring} className={`relative flex h-12 items-center justify-center border-r border-line font-mono text-xs font-semibold last:border-r-0 ${toneCls[it.tone ?? 'idle']}`} style={{ width: `${(it.len / total) * 100}%` }} title={`${it.label}, inizia a ${start}`}>
              {it.label}
              <span className="absolute bottom-0.5 left-1 text-[9px] font-normal opacity-70">{start}</span>
            </motion.div>
          )
        })}
      </div>
    </div>
  )
}

/* ------------------------------- strutture d'appoggio ------------------- */
const CAPI: Record<DepositoView['forma'], [string, string]> = {
  coda: ['esce', 'entra'],
  pila: ['fondo', 'cima'],
  priorita: ['esce il minimo', ''],
  insiemi: ['', ''],
  elenco: ['', ''],
}
/** Gli elementi in fila, con scritto da che parte si entra e da che parte si esce. */
export function DepositoRender({ v }: { v: DepositoView }) {
  const [sx, dx] = CAPI[v.forma]
  const capo = 'shrink-0 text-[13px] font-semibold text-ink-soft'
  return (
    <div className="min-w-0" role="group" aria-label={`${v.title}, ${v.items.length ? v.items.map((x) => `${x.v}${x.sub ? ` ${x.sub}` : ''}`).join(', ') : 'vuoto'}`}>
      <div className="mb-1.5 text-[14.5px] font-semibold">{v.title}</div>
      <div className={`flex min-h-[52px] flex-wrap items-center gap-1.5 bg-paper px-2.5 py-1.5 ${v.forma === 'coda' ? 'border-y-2 border-edge' : v.forma === 'pila' ? 'rounded-l-lg border-y-2 border-l-2 border-edge' : 'rounded-lg border-2 border-line'}`}>
        {v.items.length > 0 && sx && <span className={capo}>{sx}</span>}
        <AnimatePresence initial={false} mode="popLayout">
          {v.items.map((x) => (
            <motion.span key={x.id} layout initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, y: -14 }} transition={spring} className={`inline-flex min-h-9 min-w-9 flex-col items-center justify-center rounded-lg border-[1.5px] px-2 leading-none ${toneCls[x.tone ?? 'idle']}`}>
              <span className="text-[15.5px] font-semibold tabular-nums">{x.v}</span>
              {x.sub && <span className="mt-0.5 text-[12.5px] font-medium tabular-nums">{x.sub}</span>}
            </motion.span>
          ))}
        </AnimatePresence>
        {v.items.length > 0 && dx && <span className={capo}>{dx}</span>}
        {!v.items.length && <span className="text-[15px] text-lead">{v.vuoto ?? 'vuota'}</span>}
      </div>
    </div>
  )
}

export function TextRender({ v }: { v: TextView }) {
  return (
    <div>
      <Title>{v.title}</Title>
      <div className="rounded-xl border-[1.5px] border-line bg-white px-3 py-2 font-mono text-[13px] leading-6">
        {v.lines.map((l, i) => (
          <div key={i}>{l}</div>
        ))}
      </div>
    </div>
  )
}

export function ViewRender({ v }: { v: View }) {
  switch (v.kind) {
    case 'array':
      return <ArrayRender v={v} />
    case 'tree':
      return <TreeRender v={v} />
    case 'graph':
      return <GraphRender v={v} />
    case 'matrix':
      return <MatrixRender v={v} />
    case 'hash':
      return <HashRender v={v} />
    case 'pegs':
      return <PegsRender v={v} />
    case 'timeline':
      return <TimelineRender v={v} />
    case 'text':
      return <TextRender v={v} />
    case 'deposito':
      return <DepositoRender v={v} />
    case 'plot':
      return (
        <div className="w-full min-w-0">
          <Title>{v.title}</Title>
          <PlotRender v={v} />
        </div>
      )
    case 'formula':
      return (
        <div className="w-full min-w-0">
          <Title>{v.title}</Title>
          <div className="flex flex-col gap-3 text-[18px]">
            {v.righe.map((t, i) => <M key={i + t} block className="!my-0">{t}</M>)}
          </div>
        </div>
      )
    case 'stack':
      return (
        // due alberi a confronto si dividono lo spazio, così ognuno si stringe quanto serve
        <div className={v.row && v.views.every((x) => x.kind === 'tree') ? 'grid grid-cols-1 gap-5 sm:grid-cols-2' : v.row ? 'flex flex-wrap items-start gap-x-3 gap-y-5 sm:gap-6' : 'flex min-w-0 flex-col gap-3.5 sm:gap-4'}>
          {v.views.map((x, i) => (
            <ViewRender key={i} v={x} />
          ))}
        </div>
      )
  }
}

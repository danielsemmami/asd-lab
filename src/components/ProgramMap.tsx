import { motion, useReducedMotion } from 'framer-motion'
import { BookOpen, Dumbbell, GraduationCap } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { algorithms, chapters } from '../content/chapters'
import { MAP_EDGES, MAP_POS, directPrereqs, prereqs, unlocks } from '../content/map'
import { gensForChapter } from '../exercises'
import { INK, chInk, chOnInk, chSoft, chVars, medio } from '../lib/palette'
import { chapterMastery } from '../lib/mastery'
import { useProgress } from '../lib/progress'
import { ChapterCover } from './ChapterCover'
import { Cipresso } from './disegno'
import { DisegnoPapera } from './Paperella'

const W = 1000
const H = 640
const R = 29

const edgePath = (a: number, b: number) => {
  const [x1, y1] = MAP_POS[a]
  const [x2, y2] = MAP_POS[b]
  const mx = (x1 + x2) / 2
  return `M${x1} ${y1} C${mx} ${y1} ${mx} ${y2} ${x2} ${y2}`
}

export function useChapterMastery() {
  const { p } = useProgress()
  return useMemo(() => Object.fromEntries(chapters.map((c) => [c.n, chapterMastery(p, c.n).m])) as Record<number, number>, [p])
}

/** Il prossimo capitolo da studiare: il primo non ancora solido con i prerequisiti avviati. */
export function suggest(m: Record<number, number>): number {
  return chapters.find((c) => m[c.n] < 40)?.n ?? chapters.reduce((a, c) => (m[c.n] < m[a] ? c.n : a), 1)
}

function Links({ title, ns, onPick }: { title: string; ns: number[]; onPick: (n: number) => void }) {
  if (!ns.length) return null
  return (
    <p className="flex flex-wrap items-center gap-1.5 text-[14px] text-ink-soft">
      {title}
      {ns.map((n) => (
        <button key={n} onClick={() => onPick(n)} className="rounded-md px-2 py-0.5 text-[14px] font-medium transition" style={{ background: chSoft(n) }}>
          {chapters[n - 1].short}
        </button>
      ))}
    </p>
  )
}

function Detail({ n, m, next, onPick }: { n: number; m: number; next: boolean; onPick: (n: number) => void }) {
  const { p } = useProgress()
  const c = chapters[n - 1]
  const algs = algorithms.filter((a) => a.chapter === n)
  const v = p.libretto[n]
  return (
    <motion.div key={n} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.18 }} className="flex h-full xl:flex-col" style={chVars(n)}>
      <div className="relative min-h-44 w-56 shrink-0 overflow-hidden border-r border-line xl:h-32 xl:min-h-0 xl:w-auto xl:border-b xl:border-r-0" style={{ background: medio(chInk(n)) }}>
        <ChapterCover n={n} className="absolute inset-0 h-full w-full p-3" />
      </div>
      <div className="flex flex-1 flex-col gap-3 p-5">
        <div>
          {next && <p className="mb-1.5 w-fit rounded-md bg-yellow-soft px-2 py-0.5 text-[14px]">Potresti continuare da qui</p>}
          <h3 className="font-display text-[23px] font-semibold leading-[1.12]">
            {n}. {c.title}
          </h3>
          <p className="mt-1.5 text-[15px] leading-snug text-ink-soft">{c.hook}</p>
        </div>
        <Links title="Prima conviene vedere" ns={directPrereqs(n)} onPick={onPick} />
        <Links title="Ti servirà per" ns={unlocks(n)} onPick={onPick} />
        <p className="text-[14px] font-semibold">
          Lo sai al {m}%. Qui trovi {algs.length ? `${algs.length} ${algs.length === 1 ? 'animazione' : 'animazioni'} e ` : ''}
          {gensForChapter(n).length} tipi di esercizio.
        </p>
        <div className="mt-auto flex flex-wrap gap-2 pt-1">
          <Link to={`/capitolo/${n}`} className="btn btn-sm" style={{ ['--btn-bg' as string]: '#0f7a55', ['--btn-fg' as string]: '#fff', ['--btn-line' as string]: '#0f7a55' }}>
            <BookOpen size={15} /> Vai al capitolo
          </Link>
          <Link to={`/esercizi?cap=${n}`} className="btn btn-sm">
            <Dumbbell size={15} /> Esercizi
          </Link>
          <Link to={`/libretto/${n}`} className="btn btn-sm">
            <GraduationCap size={15} /> {v ? `Voto ${v.lode ? '30L' : v.v}` : 'Prova'}
          </Link>
        </div>
      </div>
    </motion.div>
  )
}

export function ProgramMap() {
  const { p } = useProgress()
  const nav = useNavigate()
  const fermo = useReducedMotion()
  const m = useChapterMastery()
  const next = suggest(m)
  const [picked, setPicked] = useState<number | null>(null)
  const [hover, setHover] = useState<number | null>(null)
  const cur = hover ?? picked ?? next
  const back = useMemo(() => prereqs(cur), [cur])
  const onPath = (n: number) => n === cur || back.has(n)

  return (
    <div className="paper grid grid-cols-1 overflow-hidden xl:grid-cols-[minmax(0,1fr)_330px]">
      {/* schermi larghi: il grafo */}
      <div className="hidden items-center bg-[#d0f0b8] md:flex xl:border-r xl:border-line">
      <div className="relative w-full [container-type:inline-size]" onMouseLeave={() => setHover(null)}>
        <svg viewBox={`0 0 ${W} ${H}`} className="block w-full" aria-hidden>
          {[[70, 130, 74], [98, 138, 50], [300, 62, 62], [770, 330, 82], [800, 338, 56], [742, 336, 44], [120, 600, 70], [148, 608, 48], [915, 560, 78], [944, 568, 54], [886, 566, 40], [485, 262, 46]].map(([x, y, h]) => (
            <g key={`${x}${y}`} transform={`translate(${x} ${y})`} opacity="0.75">
              <Cipresso h={h} w={0.95} fill="#7acb63" />
            </g>
          ))}
          {MAP_EDGES.map(([a, b]) => {
            const on = onPath(b) && onPath(a)
            return (
              <g key={`${a}-${b}`}>
                <path d={edgePath(a, b)} fill="none" stroke={on ? '#ffcb3d' : '#fff9e3'} strokeWidth={on ? 13 : 10} strokeLinecap="round" className="transition-all duration-300" />
                {on && <path d={edgePath(a, b)} fill="none" stroke="#996641" strokeWidth={2.5} strokeDasharray="2 12" strokeLinecap="round" className="map-flow" />}
              </g>
            )
          })}
          {chapters.map((c) => {
            const [x, y] = MAP_POS[c.n]
            const C = 2 * Math.PI * (R + 7)
            return (
              <g key={c.n}>
                <circle cx={x} cy={y} r={R + 11} fill="#fff" />
                <circle cx={x} cy={y} r={R + 7} fill="none" stroke="#d8ebe1" strokeWidth="5" />
                <motion.circle cx={x} cy={y} r={R + 7} fill="none" stroke="#0f7a55" strokeWidth="5" transform={`rotate(-90 ${x} ${y})`} strokeDasharray={C} initial={{ strokeDashoffset: C }} animate={{ strokeDashoffset: C * (1 - m[c.n] / 100) }} transition={{ duration: 0.8, delay: 0.1 }} />
              </g>
            )
          })}
        </svg>
        <ol className="absolute inset-0" aria-label="Mappa dei capitoli">
          {chapters.map((c) => {
            const [x, y] = MAP_POS[c.n]
            const on = onPath(c.n)
            return (
              <li key={c.n} className="absolute w-0" style={{ left: `${(x / W) * 100}%`, top: `${(y / H) * 100}%` }}>
                <button
                  onMouseEnter={() => setHover(c.n)}
                  onFocus={() => setHover(c.n)}
                  onBlur={() => setHover(null)}
                  onClick={() => setPicked(c.n)}
                  onDoubleClick={() => nav(`/capitolo/${c.n}`)}
                  aria-pressed={cur === c.n}
                  aria-label={`Capitolo ${c.n}, ${c.title}, imparato al ${m[c.n]}%`}
                  className="absolute grid aspect-square w-[5.8cqw] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-[1.5px] border-line font-display text-[2.3cqw] font-semibold transition duration-200"
                  style={{ background: on ? chInk(c.n) : medio(chInk(c.n)), color: on ? chOnInk(c.n) : INK.ink, scale: cur === c.n ? '1.22' : '1' }}
                >
                  {c.n}
                </button>
                <span className={`pointer-events-none absolute left-0 top-[4.1cqw] w-max -translate-x-1/2 whitespace-nowrap rounded-md bg-white/85 px-1.5 leading-tight text-[clamp(12.5px,1.65cqw,15.5px)] font-medium transition-colors ${on ? 'text-ink' : 'text-lead'}`} aria-hidden>
                  {c.short}
                  {p.libretto[c.n] ? `, ${p.libretto[c.n].lode ? '30L' : p.libretto[c.n].v}` : ''}
                </span>
              </li>
            )
          })}
        </ol>
          <motion.div className="pointer-events-none absolute w-[7cqw] -translate-x-1/2" aria-hidden initial={false} animate={{ left: `${(MAP_POS[cur][0] / W) * 100}%`, top: `${((MAP_POS[cur][1] - R - 71) / H) * 100}%` }} transition={fermo ? { duration: 0 } : { type: 'spring', stiffness: 90, damping: 15 }}>
            <DisegnoPapera className="w-full" />
          </motion.div>
      </div>
      </div>

      {/* telefono: la stessa mappa come percorso verticale */}
      <ol className="relative p-4 md:hidden" aria-label="Capitoli">
        {chapters.map((c, i) => (
          <li key={c.n} className="relative">
            {i < 13 && <span className="absolute left-[21px] top-10 h-full w-[7px] -translate-x-1/2 bg-[#d0f0b8]" aria-hidden />}
            <Link to={`/capitolo/${c.n}`} className="relative flex min-h-[58px] items-center gap-3 rounded-xl active:bg-paper">
              <span className="grid h-[42px] w-[42px] shrink-0 place-items-center rounded-full border-[1.5px] border-line font-display text-lg font-semibold" style={{ background: chInk(c.n), color: chOnInk(c.n) }}>
                {c.n}
              </span>
              <span className="min-w-0 flex-1 py-1 font-semibold leading-tight">
                {c.title}
                {c.n === next && <span className="ml-2 inline-block rounded bg-yellow-soft px-1.5 text-[13.5px] font-medium">riparti da qui</span>}
              </span>
              <span className="text-sm font-semibold text-ink-soft">{m[c.n]}%</span>
            </Link>
          </li>
        ))}
      </ol>

      <div className="hidden border-t border-line md:block xl:min-h-[430px] xl:border-t-0">
        <Detail key={cur} n={cur} m={m[cur]} next={cur === next} onPick={setPicked} />
      </div>
    </div>
  )
}

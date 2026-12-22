import { motion } from 'framer-motion'
import { BookOpen, Dumbbell, GraduationCap } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { algorithms, chapters } from '../content/chapters'
import { MAP_EDGES, MAP_POS, directPrereqs, prereqs, unlocks } from '../content/map'
import { gensForChapter } from '../exercises'
import { INK, chInk, chOnInk, chSoft, chVars } from '../lib/palette'
import { chapterMastery } from '../lib/mastery'
import { useProgress } from '../lib/progress'
import { ChapterCover } from './ChapterCover'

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
        <button key={n} onClick={() => onPick(n)} className="rounded-md border-2 border-ink px-1.5 text-[13px] font-bold transition hover:-translate-y-0.5" style={{ background: chInk(n), color: chOnInk(n) }}>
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
      <div className="relative min-h-44 w-56 shrink-0 overflow-hidden border-r-2 border-ink xl:h-32 xl:min-h-0 xl:w-auto xl:border-b-2 xl:border-r-0" style={{ background: chSoft(n) }}>
        <ChapterCover n={n} className="absolute inset-0 h-full w-full p-3" />
      </div>
      <div className="flex flex-1 flex-col gap-3 p-5">
        <div>
          {next && <p className="mb-1.5 w-fit rounded-md bg-yellow px-1.5 text-[13.5px] font-bold">Il prossimo da studiare</p>}
          <h3 className="font-display text-[23px] font-black leading-[1.02]">
            {n}. {c.title}
          </h3>
          <p className="mt-1.5 text-[15px] leading-snug text-ink-soft">{c.hook}</p>
        </div>
        <Links title="Serve prima" ns={directPrereqs(n)} onPick={onPick} />
        <Links title="Apre la strada a" ns={unlocks(n)} onPick={onPick} />
        <p className="text-[14px] font-semibold">
          Padronanza {m}%. {algs.length ? `${algs.length} ${algs.length === 1 ? 'animazione' : 'animazioni'} e ` : ''}
          {gensForChapter(n).length} tipi di esercizio.
        </p>
        <div className="mt-auto flex flex-wrap gap-2 pt-1">
          <Link to={`/capitolo/${n}`} className="btn btn-sm" style={{ ['--btn-bg' as string]: chInk(n), ['--btn-fg' as string]: chOnInk(n) }}>
            <BookOpen size={15} /> Studia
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
  const m = useChapterMastery()
  const next = suggest(m)
  const [picked, setPicked] = useState<number | null>(null)
  const [hover, setHover] = useState<number | null>(null)
  const cur = hover ?? picked ?? next
  const back = useMemo(() => prereqs(cur), [cur])
  const onPath = (n: number) => n === cur || back.has(n)

  return (
    <div className="paper grid grid-cols-1 overflow-hidden xl:grid-cols-[minmax(0,1fr)_330px]" style={{ ['--shadow' as string]: '#1d1b4b' }}>
      {/* schermi larghi: il grafo */}
      <div className="hidden items-center md:flex xl:border-r-2 xl:border-ink">
      <div className="relative w-full [container-type:inline-size]" onMouseLeave={() => setHover(null)}>
        <svg viewBox={`0 0 ${W} ${H}`} className="block w-full" aria-hidden>
          {MAP_EDGES.map(([a, b]) => {
            const on = onPath(b) && onPath(a)
            return (
              <g key={`${a}-${b}`} style={{ mixBlendMode: 'multiply' }}>
                <path d={edgePath(a, b)} fill="none" stroke={on ? chInk(a) : '#dcd8ee'} strokeWidth={on ? 11 : 7} strokeLinecap="round" className="transition-all duration-300" />
                {on && <path d={edgePath(a, b)} fill="none" stroke={INK.ink} strokeWidth={2.5} strokeDasharray="2 12" strokeLinecap="round" className="map-flow" />}
              </g>
            )
          })}
          {chapters.map((c) => {
            const [x, y] = MAP_POS[c.n]
            const C = 2 * Math.PI * (R + 7)
            return (
              <g key={c.n}>
                <circle cx={x} cy={y} r={R + 11} fill="#fff" />
                <circle cx={x} cy={y} r={R + 7} fill="none" stroke="#dcd8ee" strokeWidth="5" />
                <motion.circle cx={x} cy={y} r={R + 7} fill="none" stroke={INK.ink} strokeWidth="5" transform={`rotate(-90 ${x} ${y})`} strokeDasharray={C} initial={{ strokeDashoffset: C }} animate={{ strokeDashoffset: C * (1 - m[c.n] / 100) }} transition={{ duration: 0.8, delay: 0.1 }} />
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
                  aria-label={`Capitolo ${c.n}, ${c.title}, padronanza ${m[c.n]}%`}
                  className="absolute grid aspect-square w-[5.8cqw] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-2 border-ink font-display text-[2.3cqw] font-black transition duration-200"
                  style={{ background: on ? chInk(c.n) : '#fff', color: on ? chOnInk(c.n) : INK.ink, scale: cur === c.n ? '1.18' : '1', fontStretch: '125%' }}
                >
                  {c.n}
                </button>
                <span className={`pointer-events-none absolute left-0 top-[4.1cqw] w-max -translate-x-1/2 whitespace-nowrap rounded bg-white/85 px-1 leading-tight text-[clamp(11.5px,1.55cqw,14.5px)] font-bold transition-colors ${on ? 'text-ink' : 'text-lead'}`} aria-hidden>
                  {c.short}
                  {p.libretto[c.n] ? `, ${p.libretto[c.n].lode ? '30L' : p.libretto[c.n].v}` : ''}
                </span>
              </li>
            )
          })}
        </ol>
      </div>
      </div>

      {/* telefono: la stessa mappa come percorso verticale */}
      <ol className="relative p-4 md:hidden" aria-label="Capitoli">
        {chapters.map((c, i) => (
          <li key={c.n} className="relative">
            {i < 13 && <span className="absolute left-[21px] top-10 h-full w-[7px] -translate-x-1/2" style={{ background: chInk(c.n) }} aria-hidden />}
            <Link to={`/capitolo/${c.n}`} className="relative flex min-h-[58px] items-center gap-3 rounded-xl active:bg-paper">
              <span className="grid h-[42px] w-[42px] shrink-0 place-items-center rounded-full border-2 border-ink font-display text-lg font-black" style={{ background: chInk(c.n), color: chOnInk(c.n) }}>
                {c.n}
              </span>
              <span className="min-w-0 flex-1 py-1 font-bold leading-tight">
                {c.title}
                {c.n === next && <span className="ml-2 inline-block rounded bg-yellow px-1.5 text-[13px]">riparti da qui</span>}
              </span>
              <span className="text-sm font-bold text-ink-soft">{m[c.n]}%</span>
            </Link>
          </li>
        ))}
      </ol>

      <div className="hidden border-t-2 border-ink md:block xl:min-h-[430px] xl:border-t-0">
        <Detail key={cur} n={cur} m={m[cur]} next={cur === next} onPick={setPicked} />
      </div>
    </div>
  )
}

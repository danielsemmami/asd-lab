import { AnimatePresence, motion } from 'framer-motion'
import { BarChart3, CalendarDays, CircleUser, Dumbbell, Flame, FlaskConical, GraduationCap, Home, Layers, Menu, NotebookPen, Palette, PlayCircle, Search, Smartphone, Puzzle, Sun, Table2, Vibrate, Volume2, VolumeX, X, type LucideIcon } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation, useOutlet } from 'react-router-dom'
import { ErrorBoundary } from './ErrorBoundary'
import { algoById, chapters } from '../content/chapters'
import { DAILY_COUNT, dailyKey } from '../lib/daily'
import { chInk, chOnInk, medio } from '../lib/palette'
import { useAccount } from '../lib/account'
import { dayKey, useProgress } from '../lib/progress'
import { dueCards } from '../lib/ripasso'
import { UpdateToast } from './AppStrips'
import { CommandPalette } from './CommandPalette'
import { Cipresso } from './disegno'
import { FxLayer } from './FxLayer'
import { Prato } from './Prato'

export function Logo({ size = 40 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" className="shrink-0" style={{ borderRadius: size * 0.27 }} aria-hidden>
      <rect width="40" height="40" fill="#bfe6fa" />
      <circle cx="11" cy="12" r="4.6" fill="#ffcb3d" />
      <path d="M0 31 Q20 24 40 30 V40 H0 Z" fill="#86cf66" />
      {[[11, 31, 11], [20, 30.4, 17], [29, 30.6, 23]].map(([x, y, h]) => (
        <g key={x} transform={`translate(${x} ${y})`}>
          <Cipresso h={h} w={0.42} fill="#1a6b4a" />
        </g>
      ))}
    </svg>
  )
}

function Brand() {
  return (
    <NavLink to="/" className="group flex items-center gap-2.5" aria-label="ASD Lab, pagina iniziale">
      <Logo />
      <span className="leading-none">
        <span className="block font-display text-[22px] font-semibold">
          ASD Lab
        </span>
        <span className="mt-1 block text-[12.5px] text-lead">Algoritmi e strutture dati</span>
      </span>
    </NavLink>
  )
}

function LevelCard() {
  const { p, level, streakDays, combo } = useProgress()
  const pct = Math.min(1, (p.xp - level.from) / (level.to - level.from))
  const R = 21
  const C = 2 * Math.PI * R
  return (
    <NavLink to="/progressi" className="paper-flat group flex items-center gap-3 px-3 py-2.5 transition" aria-label={`Livello ${level.n}, ${level.name}, ${p.xp} XP. Apri progressi`}>
      <svg width="54" height="54" viewBox="0 0 54 54" className="shrink-0" aria-hidden>
        <circle cx="27" cy="27" r={R} fill="none" stroke="#dcefe5" strokeWidth="7" />
        <motion.circle cx="27" cy="27" r={R} fill="none" stroke="#57b857" strokeWidth="7" strokeLinecap="round" transform="rotate(-90 27 27)" strokeDasharray={C} initial={false} animate={{ strokeDashoffset: C * (1 - pct) }} transition={{ type: 'spring', stiffness: 80, damping: 16 }} />
        <text x="27" y="27" textAnchor="middle" dy="0.36em" fontSize="18" fontWeight="600" fill="#17362d" style={{ fontFamily: 'Literata Variable' }}>
          {level.n}
        </text>
      </svg>
      <span className="min-w-0 flex-1">
        <span className="block font-display text-[15px] font-semibold leading-tight">{level.name}</span>
        <span className="block text-xs text-lead">
          {p.xp} / {level.to} XP
        </span>
        <span className="mt-1 flex items-center gap-2 text-xs font-semibold">
          <span className="inline-flex items-center gap-0.5 text-orange-deep" title="Giorni di studio consecutivi">
            <Flame size={14} /> {streakDays} {streakDays === 1 ? 'giorno' : 'giorni'}
          </span>
          {combo >= 2 && (
            <motion.span key={combo} initial={{ scale: 1.6 }} animate={{ scale: 1 }} className="rounded-full bg-yellow px-1.5 text-ink" title="Risposte giuste di fila">
              ×{combo}
            </motion.span>
          )}
        </span>
      </span>
    </NavLink>
  )
}

const linkCls = ({ isActive }: { isActive: boolean }) =>
  `group flex items-center gap-2.5 rounded-xl px-2 py-[4.5px] text-[15.5px] font-medium transition ${isActive ? 'bg-white font-semibold text-ink' : 'text-ink-soft hover:bg-white hover:text-ink'}`

/** Icona su un tassello colorato, si inclina quando ci passi sopra. */
function Ico({ i: I, c }: { i: LucideIcon; c: string }) {
  return (
    <span className="grid h-[30px] w-[30px] shrink-0 place-items-center rounded-[10px] text-ink transition-transform duration-200 group-hover:-rotate-6 group-hover:scale-110" style={{ background: c }} aria-hidden>
      <I size={17} />
    </span>
  )
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="mb-1 px-2.5 text-[13px] font-medium text-lead">
        {title}
      </div>
      <div className="flex flex-col gap-0.5">{children}</div>
    </div>
  )
}

/** I 14 capitoli come tasselli: il nome compare sotto quando ci passi sopra. */
function ChapterGrid({ onNavigate }: { onNavigate?: () => void }) {
  const loc = useLocation()
  const [hover, setHover] = useState<number | null>(null)
  const [, sec, id] = loc.pathname.split('/')
  const here = sec === 'capitolo' || sec === 'studia' ? Number(id) : sec === 'algoritmo' ? (algoById[id]?.chapter ?? null) : null
  const shown = hover ?? here
  return (
    <div className="px-1.5" onMouseLeave={() => setHover(null)}>
      <ol className="grid grid-cols-7 gap-1" aria-label="Capitoli">
        {chapters.map((c) => (
          <li key={c.n}>
            <Link
              to={`/capitolo/${c.n}`}
              onClick={onNavigate}
              onMouseEnter={() => setHover(c.n)}
              onFocus={() => setHover(c.n)}
              onBlur={() => setHover(null)}
              aria-label={`Capitolo ${c.n}, ${c.title}`}
              aria-current={here === c.n ? 'page' : undefined}
              className={`grid aspect-square place-items-center rounded-lg text-[14px] transition hover:-translate-y-0.5 ${here === c.n ? 'font-bold' : 'font-semibold'}`}
              style={here === c.n ? { background: chInk(c.n), color: chOnInk(c.n) } : { background: medio(chInk(c.n)) }}
            >
              {c.n}
            </Link>
          </li>
        ))}
      </ol>
      <p className="mt-1.5 h-5 truncate text-[13.5px] font-medium text-ink-soft" aria-hidden>
        {shown ? chapters[shown - 1].title : 'I 14 capitoli'}
      </p>
    </div>
  )
}

const sonoAlgoritmi = (path: string) => /^\/algoritm[io]/.test(path)

function Nav({ onNavigate }: { onNavigate?: () => void }) {
  const { pathname } = useLocation()
  const { p } = useProgress()
  const { conto } = useAccount()
  const due = dueCards(p, dayKey()).length
  const todo = (p.flags[dailyKey()] ?? 0) < DAILY_COUNT
  return (
    <nav aria-label="Navigazione principale" className="flex flex-col gap-5">
      <Link to="/algoritmi" onClick={onNavigate} aria-current={sonoAlgoritmi(pathname) ? 'page' : undefined} className="btn btn-yellow group !justify-start !px-3 text-[17px]">
        <PlayCircle size={22} /> Algoritmi
        <span className="ml-auto text-[14px] font-medium">da giocare</span>
      </Link>
      <Group title="Studia">
        <ChapterGrid onNavigate={onNavigate} />
        <NavLink to="/carte" className={linkCls} onClick={onNavigate}>
          <Ico i={Layers} c="#d6c8fc" /> Carte da ripassare
          {due > 0 && <span className="ml-auto rounded-full bg-yellow px-1.5 text-[12.5px] font-semibold leading-[1.5] text-ink">{due}</span>}
        </NavLink>
        <NavLink to="/piano" className={linkCls} onClick={onNavigate}>
          <Ico i={CalendarDays} c="#8fd3f4" /> Piano di studio
        </NavLink>
        <NavLink to="/costi" className={linkCls} onClick={onNavigate}>
          <Ico i={Table2} c="#9be6da" /> Tabella dei costi
        </NavLink>
        <NavLink to="/laboratorio" className={linkCls} onClick={onNavigate}>
          <Ico i={FlaskConical} c="#ffb8ca" /> Laboratori
        </NavLink>
      </Group>
      <Group title="Prova tu">
        <NavLink to="/sfida" className={linkCls} onClick={onNavigate}>
          <Ico i={Sun} c="#ffdf80" /> Esercizi di oggi
          {todo && (
            <span className="ml-auto h-2.5 w-2.5 rounded-full bg-yellow">
              <span className="sr-only">da fare</span>
            </span>
          )}
        </NavLink>
        <NavLink to="/esercizi" className={linkCls} onClick={onNavigate}>
          <Ico i={Dumbbell} c="#ffc795" /> Esercizi
        </NavLink>
        <NavLink to="/arena" className={linkCls} onClick={onNavigate}>
          <Ico i={Puzzle} c="#ff9fb8" /> Giochi
        </NavLink>
      </Group>
      <Group title="A che punto sei">
        <NavLink to="/libretto" className={linkCls} onClick={onNavigate}>
          <Ico i={NotebookPen} c="#c9b6f7" /> Libretto
        </NavLink>
        <NavLink to="/esame" className={linkCls} onClick={onNavigate}>
          <Ico i={GraduationCap} c="#b3e79c" /> Prova d’esame
        </NavLink>
        <NavLink to="/progressi" className={linkCls} onClick={onNavigate}>
          <Ico i={BarChart3} c="#8fd3f4" /> I tuoi progressi
        </NavLink>
      </Group>
      <Group title="Altro">
        <NavLink to="/account" className={linkCls} onClick={onNavigate}>
          <Ico i={CircleUser} c="#dcefe5" /> <span className="truncate">Account di {conto?.nome}</span>
        </NavLink>
        <NavLink to="/arte" className={linkCls} onClick={onNavigate}>
          <Ico i={Palette} c="#ffb8ca" /> Disegno che cresce
        </NavLink>
        <NavLink to="/telefono" className={linkCls} onClick={onNavigate}>
          <Ico i={Smartphone} c="#bfe6fa" /> App per il telefono
        </NavLink>
      </Group>
    </nav>
  )
}

/** Barra in basso sul telefono: le cinque destinazioni di ogni giorno a portata di pollice. */
function TabBar() {
  const { p } = useProgress()
  const { pathname } = useLocation()
  const due = dueCards(p, dayKey()).length
  const tabs = [
    { to: '/', icon: Home, label: 'Home', c: '#b3e79c' },
    { to: '/algoritmi', icon: PlayCircle, label: 'Algoritmi', c: '#ffdf80' },
    { to: '/esercizi', icon: Dumbbell, label: 'Esercizi', c: '#ffc795' },
    { to: '/carte', icon: Layers, label: 'Carte', n: due, c: '#d6c8fc' },
    { to: '/arena', icon: Puzzle, label: 'Giochi', c: '#ffb8ca' },
  ]
  return (
    <nav aria-label="Sezioni principali" className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white pb-[env(safe-area-inset-bottom)] lg:hidden">
      <ul className="mx-auto grid max-w-lg grid-cols-5">
        {tabs.map((t) => (
          <li key={t.to}>
            <NavLink to={t.to} end={t.to === '/'} className={({ isActive }) => `flex flex-col items-center gap-0.5 py-2 text-[12.5px] font-medium ${isActive ? 'text-ink' : 'text-lead'}`}>
              {({ isActive: qui }) => {
                const isActive = qui || (t.to === '/algoritmi' && sonoAlgoritmi(pathname))
                return (
                <>
                  <span className={`relative grid h-8 w-14 place-items-center rounded-full transition duration-300 ease-[cubic-bezier(0.3,1.8,0.5,1)] ${isActive ? '-translate-y-0.5 scale-110' : 'scale-95'}`} style={{ background: isActive ? t.c : undefined }}>
                    <t.icon size={20} strokeWidth={isActive ? 2.6 : 2} />
                    {!!t.n && (
                      <span className="absolute -right-0.5 -top-1 min-w-5 rounded-full bg-pink px-1 text-center text-[11px] font-bold leading-[1.55] text-ink">
                        {t.n}
                        <span className="sr-only"> da ripassare</span>
                      </span>
                    )}
                  </span>
                  {t.label}
                </>
                )
              }}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}

function SearchButton({ onOpen }: { onOpen: () => void }) {
  return (
    <button onClick={onOpen} className="flex items-center gap-2.5 rounded-xl border-[1.5px] border-ink/25 bg-white px-3 py-2 text-left text-[14.5px] font-medium text-ink-soft transition hover:border-ink">
      <Search size={17} /> Cerca <span className="kbd ml-auto">Ctrl K</span>
    </button>
  )
}

function SoundToggle() {
  const { p, setSound, patch } = useProgress()
  const buzz = typeof navigator !== 'undefined' && 'vibrate' in navigator && navigator.maxTouchPoints > 0
  return (
    <>
    <button onClick={() => setSound(!p.sound)} aria-pressed={p.sound} className="flex items-center gap-2 rounded-xl px-2.5 py-1.5 text-sm font-medium text-lead hover:bg-white hover:text-ink">
      {p.sound ? <Volume2 size={16} /> : <VolumeX size={16} />} Suoni {p.sound ? 'attivi' : 'spenti'}
    </button>
      {buzz && (
        <button onClick={() => patch((q) => ({ vibra: !q.vibra }))} aria-pressed={p.vibra} className="flex items-center gap-2 rounded-xl px-2.5 py-1.5 text-sm font-medium text-lead hover:bg-white hover:text-ink">
          <Vibrate size={16} /> Vibrazione {p.vibra ? 'attiva' : 'spenta'}
        </button>
      )}
    </>
  )
}

function Sidebar({ onNavigate, onSearch }: { onNavigate?: () => void; onSearch: () => void }) {
  return (
    <>
      <LevelCard />
      <SearchButton onOpen={onSearch} />
      <Nav onNavigate={onNavigate} />
      <div className="mt-auto pt-2">
        <SoundToggle />
      </div>
    </>
  )
}

export function Layout() {
  const [open, setOpen] = useState(false)
  const [find, setFind] = useState(false)
  const loc = useLocation()
  const outlet = useOutlet()
  useEffect(() => {
    window.scrollTo({ top: 0 })
    setOpen(false)
  }, [loc.pathname])
  return (
    <div className="mx-auto flex min-h-dvh max-w-[1560px]">
      <a href="#contenuto" className="sr-only-focusable fixed left-3 top-3 z-[120] rounded-lg border-[1.5px] border-line bg-yellow px-3 py-2 font-semibold">
        Vai al contenuto
      </a>
      <aside className="sticky top-0 hidden h-screen w-[268px] shrink-0 flex-col gap-4 overflow-y-auto border-r border-ink/10 px-4 py-5 lg:flex" aria-label="Barra laterale">
        <Brand />
        <Sidebar onSearch={() => setFind(true)} />
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-ink/10 bg-paper/90 px-4 pb-2.5 pt-[max(0.625rem,env(safe-area-inset-top))] backdrop-blur lg:hidden">
          <Brand />
          <span className="flex gap-2">
            <button onClick={() => setFind(true)} aria-label="Cerca" className="btn btn-sm">
              <Search size={18} />
            </button>
            <button onClick={() => setOpen(true)} aria-label="Apri menu" aria-expanded={open} className="btn btn-sm">
              <Menu size={18} />
            </button>
          </span>
        </header>
        <AnimatePresence>
          {open && (
            <>
              <motion.div className="fixed inset-0 z-40 bg-ink/40 lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)} />
              <motion.aside role="dialog" aria-modal="true" aria-label="Menu" className="fixed inset-y-0 left-0 z-50 flex w-[290px] flex-col gap-5 overflow-y-auto border-r border-line bg-paper px-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-[max(1.25rem,env(safe-area-inset-top))] lg:hidden" initial={{ x: -310 }} animate={{ x: 0 }} exit={{ x: -310 }} transition={{ type: 'spring', stiffness: 420, damping: 38 }}>
                <div className="flex items-center justify-between">
                  <Brand />
                  <button onClick={() => setOpen(false)} aria-label="Chiudi menu" className="btn btn-sm">
                    <X size={18} />
                  </button>
                </div>
                <Sidebar
                  onNavigate={() => setOpen(false)}
                  onSearch={() => {
                    setOpen(false)
                    setFind(true)
                  }}
                />
              </motion.aside>
            </>
          )}
        </AnimatePresence>
        <main id="contenuto" tabIndex={-1} className="px-4 pb-10 pt-6 outline-none sm:px-6 lg:px-10 lg:pt-8">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={loc.pathname} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.16 }}>
              <ErrorBoundary resetKey={loc.pathname}>{outlet}</ErrorBoundary>
            </motion.div>
          </AnimatePresence>
        </main>
        <Prato />
      </div>
      <TabBar />
      <CommandPalette open={find} setOpen={setFind} />
      <UpdateToast />
      <FxLayer />
    </div>
  )
}

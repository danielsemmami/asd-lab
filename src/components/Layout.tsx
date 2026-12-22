import { AnimatePresence, motion } from 'framer-motion'
import { BarChart3, CalendarDays, CircleUser, Dumbbell, Flame, FlaskConical, GraduationCap, Home, Layers, Menu, NotebookPen, Palette, Search, Smartphone, Sun, Swords, Table2, Vibrate, Volume2, VolumeX, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation, useOutlet } from 'react-router-dom'
import { ErrorBoundary } from './ErrorBoundary'
import { algoById, chapters } from '../content/chapters'
import { DAILY_COUNT, dailyKey } from '../lib/daily'
import { chInk, chOnInk } from '../lib/palette'
import { useAccount } from '../lib/account'
import { dayKey, useProgress } from '../lib/progress'
import { dueCards } from '../lib/ripasso'
import { UpdateToast } from './AppStrips'
import { CommandPalette } from './CommandPalette'
import { FxLayer } from './FxLayer'

export function Logo({ size = 40 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden>
      <rect x="2" y="2" width="36" height="36" rx="11" fill="#fff" stroke="#1d1b4b" strokeWidth="2.5" />
      <g style={{ mixBlendMode: 'multiply' }}>
        <circle cx="16" cy="17" r="8.5" fill="#ff3d9a" />
        <rect x="16" y="16" width="14" height="14" rx="3.5" fill="#0a6fd6" opacity="0.92" />
        <circle cx="27" cy="13" r="4" fill="#ffd60a" />
      </g>
      <path d="M16 17 L27 13 M16 17 L23 23" stroke="#1d1b4b" strokeWidth="2" strokeLinecap="round" />
      <circle cx="16" cy="17" r="2.6" fill="#1d1b4b" />
    </svg>
  )
}

function Brand() {
  return (
    <NavLink to="/" className="group flex items-center gap-2.5" aria-label="ASD Lab, pagina iniziale">
      <span className="transition group-hover:animate-wiggle">
        <Logo />
      </span>
      <span className="leading-none">
        <span className="block font-display text-[22px] font-black" style={{ fontStretch: '125%' }}>
          ASD Lab
        </span>
        <span className="mt-0.5 block text-[11.5px] font-semibold text-lead">Algoritmi e Strutture Dati</span>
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
    <NavLink to="/progressi" className="paper-flat group flex items-center gap-3 px-3 py-2.5 transition hover:-translate-y-0.5" aria-label={`Livello ${level.n}, ${level.name}, ${p.xp} XP. Apri progressi`}>
      <svg width="54" height="54" viewBox="0 0 54 54" className="shrink-0" aria-hidden>
        <circle cx="27" cy="27" r={R} fill="none" stroke="#e8e4f7" strokeWidth="7" />
        <motion.circle cx="27" cy="27" r={R} fill="none" stroke="#ff3d9a" strokeWidth="7" strokeLinecap="round" transform="rotate(-90 27 27)" strokeDasharray={C} initial={false} animate={{ strokeDashoffset: C * (1 - pct) }} transition={{ type: 'spring', stiffness: 80, damping: 16 }} />
        <text x="27" y="27" textAnchor="middle" dy="0.36em" fontSize="18" fontWeight="900" fill="#1d1b4b" style={{ fontFamily: 'Anybody Variable', fontStretch: '130%' }}>
          {level.n}
        </text>
      </svg>
      <span className="min-w-0 flex-1">
        <span className="block font-display text-[15px] font-extrabold leading-tight">{level.name}</span>
        <span className="block text-xs text-lead">
          {p.xp} / {level.to} XP
        </span>
        <span className="mt-1 flex items-center gap-2 text-xs font-bold">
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
  `group flex items-center gap-2.5 rounded-xl px-2.5 py-[7px] text-[14.5px] font-semibold transition ${isActive ? 'bg-ink text-white shadow-[3px_3px_0_#ff3d9a]' : 'text-ink hover:bg-white hover:shadow-[2px_2px_0_#1d1b4b]'}`

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="mb-1 px-2.5 font-display text-[12px] font-extrabold text-lead" style={{ fontStretch: '125%' }}>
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
              className={`grid aspect-square place-items-center rounded-lg border-2 text-[13px] font-black transition hover:-translate-y-0.5 ${here === c.n ? 'border-ink shadow-[2px_2px_0_#1d1b4b]' : 'border-transparent hover:border-ink'}`}
              style={{ background: chInk(c.n), color: chOnInk(c.n) }}
            >
              {c.n}
            </Link>
          </li>
        ))}
      </ol>
      <p className="mt-1.5 h-5 truncate text-[13.5px] font-semibold text-ink-soft" aria-hidden>
        {shown ? chapters[shown - 1].title : 'I 14 capitoli del corso'}
      </p>
    </div>
  )
}

function Nav({ onNavigate }: { onNavigate?: () => void }) {
  const { p } = useProgress()
  const { conto } = useAccount()
  const due = dueCards(p, dayKey()).length
  const todo = (p.flags[dailyKey()] ?? 0) < DAILY_COUNT
  return (
    <nav aria-label="Navigazione principale" className="flex flex-col gap-5">
      <Group title="Studia">
        <ChapterGrid onNavigate={onNavigate} />
        <NavLink to="/carte" className={linkCls} onClick={onNavigate}>
          <Layers size={17} /> Carte da ripassare
          {due > 0 && <span className="ml-auto rounded-full border-2 border-ink bg-yellow px-1.5 text-[12px] font-black leading-[1.35] text-ink">{due}</span>}
        </NavLink>
        <NavLink to="/piano" className={linkCls} onClick={onNavigate}>
          <CalendarDays size={17} /> Piano d’esame
        </NavLink>
        <NavLink to="/costi" className={linkCls} onClick={onNavigate}>
          <Table2 size={17} /> Tabella dei costi
        </NavLink>
        <NavLink to="/laboratorio" className={linkCls} onClick={onNavigate}>
          <FlaskConical size={17} /> Laboratori
        </NavLink>
      </Group>
      <Group title="Allenati">
        <NavLink to="/sfida" className={linkCls} onClick={onNavigate}>
          <Sun size={17} /> Sfida del giorno
          {todo && (
            <span className="ml-auto h-2.5 w-2.5 rounded-full border-2 border-ink bg-yellow">
              <span className="sr-only">da fare</span>
            </span>
          )}
        </NavLink>
        <NavLink to="/esercizi" className={linkCls} onClick={onNavigate}>
          <Dumbbell size={17} /> Palestra esercizi
        </NavLink>
        <NavLink to="/arena" className={linkCls} onClick={onNavigate}>
          <Swords size={17} /> Arena
        </NavLink>
      </Group>
      <Group title="Mettiti alla prova">
        <NavLink to="/libretto" className={linkCls} onClick={onNavigate}>
          <NotebookPen size={17} /> Libretto
        </NavLink>
        <NavLink to="/esame" className={linkCls} onClick={onNavigate}>
          <GraduationCap size={17} /> Simulazione d'esame
        </NavLink>
        <NavLink to="/progressi" className={linkCls} onClick={onNavigate}>
          <BarChart3 size={17} /> Progressi e traguardi
        </NavLink>
      </Group>
      <Group title="Altro">
        <NavLink to="/account" className={linkCls} onClick={onNavigate}>
          <CircleUser size={17} className="shrink-0" /> <span className="truncate">Account di {conto?.nome}</span>
        </NavLink>
        <NavLink to="/arte" className={linkCls} onClick={onNavigate}>
          <Palette size={17} /> Tavola generativa
        </NavLink>
        <NavLink to="/telefono" className={linkCls} onClick={onNavigate}>
          <Smartphone size={17} /> App per il telefono
        </NavLink>
      </Group>
    </nav>
  )
}

/** Barra in basso sul telefono: le cinque destinazioni di ogni giorno a portata di pollice. */
function TabBar() {
  const { p } = useProgress()
  const due = dueCards(p, dayKey()).length
  const tabs = [
    { to: '/', icon: Home, label: 'Home' },
    { to: '/carte', icon: Layers, label: 'Carte', n: due },
    { to: '/esercizi', icon: Dumbbell, label: 'Esercizi' },
    { to: '/sfida', icon: Sun, label: 'Oggi' },
    { to: '/arena', icon: Swords, label: 'Arena' },
  ]
  return (
    <nav aria-label="Sezioni principali" className="fixed inset-x-0 bottom-0 z-30 border-t-2 border-ink bg-white pb-[env(safe-area-inset-bottom)] lg:hidden">
      <ul className="mx-auto grid max-w-lg grid-cols-5">
        {tabs.map((t) => (
          <li key={t.to}>
            <NavLink to={t.to} end={t.to === '/'} className={({ isActive }) => `flex flex-col items-center gap-0.5 py-2 text-[12px] font-bold ${isActive ? 'text-ink' : 'text-lead'}`}>
              {({ isActive }) => (
                <>
                  <span className={`relative grid h-7 w-12 place-items-center rounded-full transition-colors ${isActive ? 'bg-yellow' : ''}`}>
                    <t.icon size={20} strokeWidth={isActive ? 2.6 : 2} />
                    {!!t.n && (
                      <span className="absolute -right-0.5 -top-1 min-w-5 rounded-full bg-pink px-1 text-center text-[11px] font-black leading-[1.55] text-ink">
                        {t.n}
                        <span className="sr-only"> da ripassare</span>
                      </span>
                    )}
                  </span>
                  {t.label}
                </>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}

function SearchButton({ onOpen }: { onOpen: () => void }) {
  return (
    <button onClick={onOpen} className="flex items-center gap-2.5 rounded-xl border-2 border-ink/25 bg-white px-3 py-2 text-left text-[14.5px] font-semibold text-ink-soft transition hover:border-ink">
      <Search size={17} /> Cerca <span className="kbd ml-auto">Ctrl K</span>
    </button>
  )
}

function SoundToggle() {
  const { p, setSound, patch } = useProgress()
  const buzz = typeof navigator !== 'undefined' && 'vibrate' in navigator && navigator.maxTouchPoints > 0
  return (
    <>
    <button onClick={() => setSound(!p.sound)} aria-pressed={p.sound} className="flex items-center gap-2 rounded-xl px-2.5 py-1.5 text-sm font-semibold text-lead hover:bg-white hover:text-ink">
      {p.sound ? <Volume2 size={16} /> : <VolumeX size={16} />} Suoni {p.sound ? 'attivi' : 'spenti'}
    </button>
      {buzz && (
        <button onClick={() => patch((q) => ({ vibra: !q.vibra }))} aria-pressed={p.vibra} className="flex items-center gap-2 rounded-xl px-2.5 py-1.5 text-sm font-semibold text-lead hover:bg-white hover:text-ink">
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
      <a href="#contenuto" className="sr-only-focusable fixed left-3 top-3 z-[120] rounded-lg border-2 border-ink bg-yellow px-3 py-2 font-bold">
        Vai al contenuto
      </a>
      <aside className="sticky top-0 hidden h-screen w-[268px] shrink-0 flex-col gap-4 overflow-y-auto border-r-2 border-ink/10 px-4 py-5 lg:flex" aria-label="Barra laterale">
        <Brand />
        <Sidebar onSearch={() => setFind(true)} />
      </aside>
      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-30 flex items-center justify-between border-b-2 border-ink/10 bg-paper/90 px-4 pb-2.5 pt-[max(0.625rem,env(safe-area-inset-top))] backdrop-blur lg:hidden">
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
              <motion.aside role="dialog" aria-modal="true" aria-label="Menu" className="fixed inset-y-0 left-0 z-50 flex w-[290px] flex-col gap-5 overflow-y-auto border-r-2 border-ink bg-paper px-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-[max(1.25rem,env(safe-area-inset-top))] lg:hidden" initial={{ x: -310 }} animate={{ x: 0 }} exit={{ x: -310 }} transition={{ type: 'spring', stiffness: 420, damping: 38 }}>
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
        <main id="contenuto" tabIndex={-1} className="px-4 pb-28 pt-6 outline-none lg:pb-16 sm:px-6 lg:px-10 lg:pt-8">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={loc.pathname} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.22, ease: 'easeOut' }}>
              <ErrorBoundary resetKey={loc.pathname}>{outlet}</ErrorBoundary>
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
      <TabBar />
      <CommandPalette open={find} setOpen={setFind} />
      <UpdateToast />
      <FxLayer />
    </div>
  )
}

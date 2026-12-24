import { AnimatePresence, motion, useIsPresent } from 'framer-motion'
import { ArrowLeftRight, CalendarDays, CircleUser, Download, Dumbbell, Flame, GraduationCap, Home, Layers, Menu, NotebookPen, Search, Puzzle, Sun, Swords, Vibrate, Volume2, VolumeX, X, type LucideIcon } from 'lucide-react'
import { useContext, useEffect, useRef, useState } from 'react'
import { Link, NavLink, UNSAFE_LocationContext as Indirizzo, useLocation, useOutlet } from 'react-router-dom'
import { ErrorBoundary } from './ErrorBoundary'
import { algoDi, capitolo, corso } from '../corsi/attivo'
import { DAILY_COUNT, dailyKey } from '../lib/daily'
import { chInk, chOnInk, medio } from '../lib/palette'
import { useAccount } from '../lib/account'
import { dayKey, useProgress } from '../lib/progress'
import { useScorrimento } from '../lib/ritorno'
import { dueCards } from '../lib/ripasso'
import { daGiocare, daVedere, useAggiornaMie, useMie, usePremiVittorie } from '../sfide/stato'
import { Avatar } from './Avatar'
import { UpdateToast } from './AppStrips'
import { CommandPalette } from './CommandPalette'
import { FxLayer } from './FxLayer'
import { Logo } from './Marchio'
import { Ritorna } from './Ritorna'

function Brand({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <div className="flex min-w-0 items-center gap-2.5">
      <NavLink to="/" onClick={onNavigate} aria-label="Mathsterclass, pagina iniziale" className="shrink-0 rounded-[11px]">
        <Logo fondo="var(--nav-logo)" />
      </NavLink>
      <span className="min-w-0 leading-none">
        <NavLink to="/" onClick={onNavigate} tabIndex={-1} className="block font-display text-[21px] font-semibold tracking-tight">
          Mathsterclass
        </NavLink>
        <Link to="/profilo?vista=corsi" onClick={onNavigate} className="tocco-largo mt-1 inline-flex items-center gap-1 text-[13px] text-(--nav-soft) underline-offset-2 hover:underline" aria-label={`Corso aperto, ${corso.scheda.nome}. Cambia corso`}>
          {corso.scheda.breve} <ArrowLeftRight size={12} aria-hidden />
        </Link>
      </span>
    </div>
  )
}

function LevelCard({ onNavigate }: { onNavigate?: () => void }) {
  const { level, xpTotali, streakDays, combo } = useProgress()
  const { conto } = useAccount()
  const pct = Math.min(1, (xpTotali - level.from) / (level.to - level.from))
  const R = 24
  const C = 2 * Math.PI * R
  return (
    <NavLink to="/profilo" onClick={onNavigate} className="group flex items-center gap-3 rounded-(--radius-scheda) border border-(--nav-line) bg-(--nav-card) px-3 py-2.5 transition" aria-label={`Il tuo profilo, livello ${level.n}, ${xpTotali} XP`}>
      <span className="relative grid h-[54px] w-[54px] shrink-0 place-items-center">
        <svg viewBox="0 0 54 54" className="absolute inset-0" aria-hidden>
          <circle cx="27" cy="27" r={R} fill="none" stroke="var(--nav-line)" strokeWidth="4.5" />
          <motion.circle cx="27" cy="27" r={R} fill="none" stroke="var(--color-green)" strokeWidth="4.5" strokeLinecap="round" transform="rotate(-90 27 27)" strokeDasharray={C} initial={false} animate={{ strokeDashoffset: C * (1 - pct) }} transition={{ type: 'spring', stiffness: 80, damping: 16 }} />
        </svg>
        <Avatar nome={conto?.nome ?? ''} size={38} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate font-display text-[16px] font-semibold leading-tight">{conto?.nome}</span>
        <span className="block text-[13px] text-(--nav-soft)">
          Livello {level.n}, {xpTotali} XP
        </span>
        <span className="mt-0.5 flex items-center gap-2 text-[13px] font-semibold">
          <span className="inline-flex items-center gap-0.5" title="Giorni di studio consecutivi">
            <Flame size={14} className="text-orange" /> {streakDays} {streakDays === 1 ? 'giorno' : 'giorni'}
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
  `group flex items-center gap-2.5 rounded-xl px-2 py-[4.5px] text-[15.5px] font-medium transition ${isActive ? 'bg-(--nav-on) font-semibold text-(--nav-on-ink)' : 'text-(--nav-text) hover:bg-(--nav-hover)'}`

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
      <div className="mb-1 px-2.5 text-[13px] font-medium text-(--nav-soft)">
        {title}
      </div>
      <div className="flex flex-col gap-0.5">{children}</div>
    </div>
  )
}

/** I capitoli come tasselli: il nome compare sotto quando ci passi sopra. */
function ChapterGrid({ onNavigate }: { onNavigate?: () => void }) {
  const loc = useLocation()
  const [hover, setHover] = useState<number | null>(null)
  const [, sec, id] = loc.pathname.split('/')
  const qui = sec === 'capitolo' || sec === 'studia' ? Number(id) : sec === 'algoritmo' ? algoDi(id)?.chapter : undefined
  const here = corso.chapters.some((c) => c.n === qui) ? qui! : null
  const shown = hover ?? here
  return (
    <div className="px-1.5" onMouseLeave={() => setHover(null)}>
      <ol className="grid grid-cols-7 gap-1" aria-label="Capitoli">
        {corso.chapters.map((c) => (
          <li key={c.n}>
            <Link
              to={`/capitolo/${c.n}`}
              onClick={onNavigate}
              onMouseEnter={() => setHover(c.n)}
              onFocus={() => setHover(c.n)}
              onBlur={() => setHover(null)}
              aria-label={`Capitolo ${c.n}, ${c.title}`}
              aria-current={here === c.n ? 'page' : undefined}
              className={`grid aspect-square place-items-center rounded-lg text-[14px] text-ink transition hover:-translate-y-0.5 ${here === c.n ? 'font-bold outline-2 outline-offset-1 outline-(--nav-text)' : 'font-semibold'}`}
              style={here === c.n ? { background: chInk(c.n), color: chOnInk(c.n) } : { background: medio(chInk(c.n)) }}
            >
              {c.n}
            </Link>
          </li>
        ))}
      </ol>
      <p className="mt-1.5 h-5 truncate text-[13.5px] font-medium text-(--nav-soft)" aria-hidden>
        {shown ? capitolo(shown).title : `I ${corso.chapters.length} capitoli`}
      </p>
    </div>
  )
}

/** Sfide in cui tocca a chi guarda, più quelle finite mentre era altrove. */
function useSfideAperte() {
  const mie = useMie()
  return daGiocare(mie.dati).length + daVedere(mie).length
}
const sotto = (path: string, to: string) => path === to || path.startsWith(`${to}/`) || (to === corso.principale.to && path.startsWith('/algoritmo/'))

function Nav({ onNavigate }: { onNavigate?: () => void }) {
  const { pathname } = useLocation()
  const { p } = useProgress()
  const due = dueCards(p, dayKey()).length
  const todo = (p.flags[dailyKey()] ?? 0) < DAILY_COUNT
  const sfide = useSfideAperte()
  const P = corso.principale
  return (
    <nav aria-label="Navigazione principale" className="flex flex-col gap-5">
      <Link to={P.to} onClick={onNavigate} aria-current={sotto(pathname, P.to) ? 'page' : undefined} className="btn btn-yellow group !justify-start !px-3 text-[17px]">
        <P.icona size={22} /> {P.nome}
        <span className="ml-auto text-[14px] font-medium">da giocare</span>
      </Link>
      <Group title="Studia">
        <ChapterGrid onNavigate={onNavigate} />
        <NavLink to="/carte" className={linkCls} onClick={onNavigate}>
          <Ico i={Layers} c="var(--t-viola)" /> Carte da ripassare
          {due > 0 && <span className="ml-auto rounded-full bg-yellow px-1.5 text-[12.5px] font-semibold leading-[1.5] text-ink">{due}</span>}
        </NavLink>
        <NavLink to="/piano" className={linkCls} onClick={onNavigate}>
          <Ico i={CalendarDays} c="var(--t-blu)" /> Piano di studio
        </NavLink>
        {corso.menu.map((v) => (
          <NavLink key={v.to} to={v.to} className={linkCls} onClick={onNavigate}>
            <Ico i={v.icona} c={v.tinta} /> {v.nome}
          </NavLink>
        ))}
      </Group>
      <Group title="Prova tu">
        <NavLink to="/sfida" className={linkCls} onClick={onNavigate}>
          <Ico i={Sun} c="var(--t-giallo)" /> Domande di oggi
          {todo && (
            <span className="ml-auto h-2.5 w-2.5 rounded-full bg-yellow">
              <span className="sr-only">da fare</span>
            </span>
          )}
        </NavLink>
        <NavLink to="/esercizi" className={linkCls} onClick={onNavigate}>
          <Ico i={Dumbbell} c="var(--t-arancio)" /> Esercizi
        </NavLink>
        <NavLink to="/arena" className={linkCls} onClick={onNavigate}>
          <Ico i={Puzzle} c="var(--t-rosa)" /> Giochi
        </NavLink>
        <NavLink to="/sfide" className={linkCls} onClick={onNavigate}>
          <Ico i={Swords} c="var(--t-teal)" /> Sfide online
          {sfide > 0 && (
            <span className="ml-auto rounded-full bg-yellow px-1.5 text-[12.5px] font-semibold leading-[1.5] text-ink">
              {sfide}
              <span className="sr-only"> da guardare</span>
            </span>
          )}
        </NavLink>
      </Group>
      <Group title="A che punto sei">
        <NavLink to="/esame" className={linkCls} onClick={onNavigate}>
          <Ico i={GraduationCap} c="var(--t-verde)" /> Prova d’esame
        </NavLink>
        <NavLink to="/libretto" className={linkCls} onClick={onNavigate}>
          <Ico i={NotebookPen} c="var(--t-viola)" /> Libretto
        </NavLink>
        <NavLink to="/profilo" className={linkCls} onClick={onNavigate}>
          <Ico i={CircleUser} c="var(--t-blu)" /> Il tuo profilo
        </NavLink>
        <NavLink to="/telefono" className={linkCls} onClick={onNavigate}>
          <Ico i={Download} c="var(--t-notte)" /> Installa l’app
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
  const sfide = useSfideAperte()
  const tabs = [
    { to: '/', icon: Home, label: 'Home', c: 'var(--t-verde)' },
    { to: corso.principale.to, icon: corso.principale.icona, label: corso.principale.nome, c: 'var(--t-giallo)' },
    { to: '/esercizi', icon: Dumbbell, label: 'Esercizi', c: 'var(--t-arancio)' },
    { to: '/carte', icon: Layers, label: 'Carte', n: due, cosa: 'da ripassare', c: 'var(--t-viola)' },
    { to: '/arena', icon: Puzzle, label: 'Giochi', n: sfide, cosa: 'sfide da guardare', c: 'var(--t-rosa)' },
  ]
  return (
    <nav aria-label="Sezioni principali" className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white pb-[env(safe-area-inset-bottom)] lg:hidden">
      <ul className="mx-auto grid max-w-lg grid-cols-5">
        {tabs.map((t) => {
          const qui = t.to === '/' ? pathname === '/' : sotto(pathname, t.to) || (t.to === '/arena' && sotto(pathname, '/sfide'))
          return (
            <li key={t.to}>
              <Link to={t.to} aria-current={qui ? 'page' : undefined} className={`flex flex-col items-center gap-0.5 py-2 text-[12.5px] font-medium ${qui ? 'text-ink' : 'text-lead'}`}>
                <span className={`relative grid h-8 w-14 place-items-center rounded-full transition duration-300 ease-[cubic-bezier(0.3,1.8,0.5,1)] ${qui ? '-translate-y-0.5 scale-110' : 'scale-95'}`} style={{ background: qui ? t.c : undefined }}>
                  <t.icon size={20} strokeWidth={qui ? 2.6 : 2} />
                  {!!t.n && (
                    <span className="absolute -right-0.5 -top-1 min-w-5 rounded-full bg-pink px-1 text-center text-[11px] font-bold leading-[1.55] text-ink">
                      {t.n}
                      <span className="sr-only"> {t.cosa}</span>
                    </span>
                  )}
                </span>
                {t.label}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}

function SearchButton({ onOpen }: { onOpen: () => void }) {
  return (
    <button onClick={onOpen} className="flex items-center gap-2.5 rounded-xl border-[1.5px] border-edge bg-white px-3 py-2 text-left text-[14.5px] font-medium text-ink-soft transition hover:border-ink">
      <Search size={17} /> Cerca <span className="kbd ml-auto">Ctrl K</span>
    </button>
  )
}

function SoundToggle() {
  const { p, setSound, patch } = useProgress()
  const buzz = typeof navigator !== 'undefined' && 'vibrate' in navigator && navigator.maxTouchPoints > 0
  return (
    <>
    <button onClick={() => setSound(!p.sound)} aria-pressed={p.sound} className="flex items-center gap-2 rounded-xl px-2.5 py-1.5 text-sm font-medium text-(--nav-soft) hover:bg-(--nav-hover)">
      {p.sound ? <Volume2 size={16} /> : <VolumeX size={16} />} Suoni {p.sound ? 'attivi' : 'spenti'}
    </button>
      {buzz && (
        <button onClick={() => patch((q) => ({ vibra: !q.vibra }))} aria-pressed={p.vibra} className="flex items-center gap-2 rounded-xl px-2.5 py-1.5 text-sm font-medium text-(--nav-soft) hover:bg-(--nav-hover)">
          <Vibrate size={16} /> Vibrazione {p.vibra ? 'attiva' : 'spenta'}
        </button>
      )}
    </>
  )
}

function Sidebar({ onNavigate, onSearch }: { onNavigate?: () => void; onSearch: () => void }) {
  return (
    <>
      <LevelCard onNavigate={onNavigate} />
      <SearchButton onOpen={onSearch} />
      <Nav onNavigate={onNavigate} />
      <div className="mt-auto pt-2">
        <SoundToggle />
      </div>
    </>
  )
}

/** Mentre sfuma, la pagina vecchia continua a leggere il suo indirizzo e non quello nuovo. */
function Uscente({ children }: { children: React.ReactNode }) {
  const presente = useIsPresent()
  const ora = useContext(Indirizzo)
  const suo = useRef(ora)
  if (presente) suo.current = ora
  return <Indirizzo.Provider value={suo.current}>{children}</Indirizzo.Provider>
}

export function Layout() {
  const [open, setOpen] = useState(false)
  const [find, setFind] = useState(false)
  const loc = useLocation()
  const outlet = useOutlet()
  useAggiornaMie()
  usePremiVittorie()
  useScorrimento()
  useEffect(() => setOpen(false), [loc.pathname])
  return (
    <div className="mx-auto flex min-h-dvh max-w-[1560px]">
      <a href="#contenuto" className="sr-only-focusable fixed left-3 top-3 z-[120] rounded-lg border-[1.5px] border-line bg-yellow px-3 py-2 font-semibold">
        Vai al contenuto
      </a>
      <aside className="barra sticky top-0 hidden h-screen w-[272px] shrink-0 flex-col gap-4 overflow-y-auto px-4 py-5 lg:flex" aria-label="Barra laterale">
        <Brand />
        <Sidebar onSearch={() => setFind(true)} />
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="testa sticky top-0 z-30 flex items-center justify-between gap-3 px-4 pb-2.5 pt-[max(0.625rem,env(safe-area-inset-top))] backdrop-blur lg:hidden">
          <Brand />
          <span className="flex shrink-0 gap-2">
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
              <motion.aside role="dialog" aria-modal="true" aria-label="Menu" className="barra fixed inset-y-0 left-0 z-50 flex w-[290px] flex-col gap-5 overflow-y-auto px-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-[max(1.25rem,env(safe-area-inset-top))] lg:hidden" initial={{ x: -310 }} animate={{ x: 0 }} exit={{ x: -310 }} transition={{ type: 'spring', stiffness: 420, damping: 38 }}>
                <div className="flex items-center justify-between">
                  <Brand onNavigate={() => setOpen(false)} />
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
        <main id="contenuto" tabIndex={-1} className="px-4 pb-10 pt-6 outline-none [overflow-x:clip] sm:px-6 lg:px-10 lg:pt-8">
          <Ritorna />
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={loc.pathname} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.16 }}>
              <Uscente>
                <ErrorBoundary resetKey={loc.pathname}>{outlet}</ErrorBoundary>
              </Uscente>
            </motion.div>
          </AnimatePresence>
        </main>
        <div className="mt-auto h-[calc(86px+env(safe-area-inset-bottom))] shrink-0 lg:h-14" aria-hidden />
      </div>
      <TabBar />
      <CommandPalette open={find} setOpen={setFind} />
      <UpdateToast />
      <FxLayer />
    </div>
  )
}

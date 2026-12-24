import { AnimatePresence, motion, useIsPresent } from 'framer-motion'
import { ArrowLeftRight, Download, Dumbbell, Flame, Home, Layers, Puzzle, Search, Vibrate, VibrateOff, Volume2, VolumeX, type LucideIcon } from 'lucide-react'
import { useCallback, useContext, useEffect, useRef, useState } from 'react'
import { Link, UNSAFE_LocationContext as Indirizzo, useLocation, useOutlet } from 'react-router-dom'
import { algoDi, capitolo, corso } from '../corsi/attivo'
import { useAccount } from '../lib/account'
import { chInk, chOnInk, medio } from '../lib/palette'
import { useProgress } from '../lib/progress'
import { isApp } from '../lib/pwa'
import { useScorrimento } from '../lib/ritorno'
import { useScorribili } from '../lib/scorribili'
import { useAggiornaMie, usePremiVittorie } from '../sfide/stato'
import { UpdateToast } from './AppStrips'
import { Avatar } from './Avatar'
import { CommandPalette } from './CommandPalette'
import { ErrorBoundary } from './ErrorBoundary'
import { FxLayer } from './FxLayer'
import { Logo } from './Marchio'
import { MenuTelefono, TastoMenu } from './Menu'
import { Ritorna } from './Ritorna'
import { qui, useVoci, type Voce } from './voci'

function Brand() {
  return (
    <div className="flex min-w-0 items-center gap-2.5">
      <Link to="/" aria-label="Mathsterclass, pagina iniziale" className="shrink-0 rounded-[10px]">
        <Logo />
      </Link>
      <span className="min-w-0 leading-none">
        <Link to="/" tabIndex={-1} aria-hidden className="marca block text-[20px] leading-none">
          Mathsterclass
        </Link>
        <Link to="/profilo?vista=corsi" className="tocco-largo mt-1.5 inline-flex items-center gap-1 text-[13.5px] text-(--nav-soft) underline-offset-2 hover:underline" aria-label={`${corso.scheda.nome}. Cambia corso`}>
          {corso.scheda.breve} <ArrowLeftRight size={12} aria-hidden />
        </Link>
      </span>
    </div>
  )
}

function LevelCard() {
  const { level, xpTotali, streakDays, combo } = useProgress()
  const { conto } = useAccount()
  const pct = Math.min(1, (xpTotali - level.from) / (level.to - level.from))
  const R = 22
  const C = 2 * Math.PI * R
  return (
    <Link to="/profilo" className="flex items-center gap-3 rounded-(--radius-scheda) border border-(--nav-line) bg-(--nav-card) px-3 py-2 transition hover:border-(--nav-soft)">
      <span className="sr-only">Il tuo profilo, </span>
      <span className="relative grid h-[50px] w-[50px] shrink-0 place-items-center">
        <svg viewBox="0 0 50 50" className="absolute inset-0" aria-hidden>
          <circle cx="25" cy="25" r={R} fill="none" stroke="var(--nav-line)" strokeWidth="4" />
          <motion.circle cx="25" cy="25" r={R} fill="none" stroke="var(--color-green)" strokeWidth="4" strokeLinecap="round" transform="rotate(-90 25 25)" strokeDasharray={C} initial={false} animate={{ strokeDashoffset: C * (1 - pct) }} transition={{ type: 'spring', stiffness: 80, damping: 16 }} />
        </svg>
        <Avatar nome={conto?.nome ?? ''} size={36} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[16px] font-bold leading-tight">{conto?.nome}</span>
        <span className="mt-0.5 flex items-center gap-2 text-[13.5px] text-(--nav-soft)">
          Livello {level.n}
          {streakDays > 0 && (
            <span className="inline-flex items-center gap-0.5 font-semibold" title="Giorni di fila">
              <Flame size={14} className="text-orange" aria-hidden /> {streakDays}
            </span>
          )}
          {combo >= 2 && (
            <motion.span key={combo} initial={{ scale: 1.6 }} animate={{ scale: 1 }} className="rounded-full bg-yellow px-1.5 font-semibold text-ink" title="Risposte giuste di fila">
              ×{combo}
            </motion.span>
          )}
        </span>
      </span>
    </Link>
  )
}

/** Icona su un tassello colorato, si inclina quando ci passi sopra. */
function Ico({ i: I, c }: { i: LucideIcon; c: string }) {
  return (
    <span className="grid h-[min(28px,var(--nav-riga)-3px)] w-7 shrink-0 place-items-center rounded-[9px] text-ink transition-transform duration-200 group-hover:-rotate-6 group-hover:scale-110" style={{ background: c }} aria-hidden>
      <I size={16} />
    </span>
  )
}

/** I capitoli come tasselli: il nome compare sotto quando ci passi sopra. */
function ChapterGrid() {
  const loc = useLocation()
  const [hover, setHover] = useState<number | null>(null)
  const [, sec, id] = loc.pathname.split('/')
  const aperto = sec === 'capitolo' || sec === 'studia' ? Number(id) : sec === 'algoritmo' ? algoDi(id)?.chapter : undefined
  const here = corso.chapters.some((c) => c.n === aperto) ? aperto! : null
  const shown = hover ?? here
  return (
    <div className="px-1.5" onMouseLeave={() => setHover(null)}>
      <ol className="grid grid-cols-7 gap-1" aria-label="Capitoli">
        {corso.chapters.map((c) => (
          <li key={c.n}>
            <Link
              to={`/capitolo/${c.n}`}
              onMouseEnter={() => setHover(c.n)}
              onFocus={() => setHover(c.n)}
              onBlur={() => setHover(null)}
              aria-label={`Capitolo ${c.n}, ${c.title}`}
              aria-current={here === c.n ? 'page' : undefined}
              className={`grid h-7 place-items-center rounded-lg text-[14px] text-ink transition hover:-translate-y-0.5 ${here === c.n ? 'font-bold outline-2 outline-offset-1 outline-(--nav-text)' : 'font-semibold'}`}
              style={here === c.n ? { background: chInk(c.n), color: chOnInk(c.n) } : { background: medio(chInk(c.n)) }}
            >
              {c.n}
            </Link>
          </li>
        ))}
      </ol>
      <p className="nome-capitolo mt-1 h-5 truncate text-[13.5px] font-medium text-(--nav-soft)" aria-hidden>
        {shown ? capitolo(shown).title : 'Capitoli'}
      </p>
    </div>
  )
}

function Riga({ v }: { v: Voce }) {
  const { pathname } = useLocation()
  const acceso = qui(pathname, v.to)
  return (
    <Link to={v.to} aria-current={acceso ? 'page' : undefined} className={`voce-barra group ${acceso ? 'bg-(--nav-on) font-semibold text-(--nav-on-ink)' : 'text-(--nav-text) hover:bg-(--nav-hover)'}`}>
      <Ico i={v.icona} c={v.tinta} /> {v.nome}
      {!!v.n && (
        <span className="ml-auto rounded-full bg-yellow px-1.5 text-[12.5px] font-bold leading-[1.5] text-ink">
          {v.n}
          <span className="sr-only"> {v.cosa}</span>
        </span>
      )}
    </Link>
  )
}

function Nav() {
  const { pathname, gruppi, principale: P } = useVoci()
  return (
    <nav aria-label="Navigazione principale" className="flex flex-col gap-(--nav-stacco)">
      <Link to={P.to} aria-current={qui(pathname, P.to) ? 'page' : undefined} className="btn btn-yellow !justify-start !px-3 text-[17px]">
        <P.icona size={21} aria-hidden /> {P.nome}
      </Link>
      <ChapterGrid />
      {gruppi.map((g) => (
        <div key={g.titolo}>
          <div className="titolo-gruppo mb-0.5 px-2.5 text-[13px] font-medium text-(--nav-soft)">{g.titolo}</div>
          <div className="flex flex-col">
            {g.voci.map((v) => (
              <Riga key={v.to} v={v} />
            ))}
          </div>
        </div>
      ))}
    </nav>
  )
}

/** Barra in basso sul telefono: le cinque destinazioni di ogni giorno a portata di pollice. */
function TabBar() {
  const { pathname, carte, sfide, principale: P } = useVoci()
  const tabs: Voce[] = [
    { to: '/', nome: 'Home', icona: Home, tinta: 'var(--t-verde)' },
    { ...P, tinta: 'var(--t-giallo)' },
    { to: '/esercizi', nome: 'Esercizi', icona: Dumbbell, tinta: 'var(--t-arancio)' },
    { to: '/carte', nome: 'Carte', icona: Layers, n: carte, cosa: 'da ripassare', tinta: 'var(--t-viola)' },
    { to: '/arena', nome: 'Giochi', icona: Puzzle, n: sfide, cosa: 'sfide da guardare', tinta: 'var(--t-rosa)' },
  ]
  return (
    <nav aria-label="Sezioni principali" className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-white pb-[env(safe-area-inset-bottom)] lg:hidden">
      <ul className="mx-auto grid max-w-lg grid-cols-5">
        {tabs.map((t) => {
          const acceso = t.to === '/' ? pathname === '/' : qui(pathname, t.to) || (t.to === '/arena' && qui(pathname, '/sfide'))
          return (
            <li key={t.to}>
              <Link to={t.to} aria-current={acceso ? 'page' : undefined} className={`flex flex-col items-center gap-0.5 py-2 text-[12.5px] font-medium ${acceso ? 'text-ink' : 'text-lead'}`}>
                <span className={`relative grid h-8 w-14 place-items-center rounded-full transition duration-300 ease-[cubic-bezier(0.3,1.8,0.5,1)] ${acceso ? '-translate-y-0.5 scale-110' : 'scale-95'}`} style={{ background: acceso ? t.tinta : undefined }}>
                  <t.icona size={20} strokeWidth={acceso ? 2.6 : 2} aria-hidden />
                  {!!t.n && (
                    <span className="absolute -right-0.5 -top-1 min-w-5 rounded-full bg-pink px-1 text-center text-[11px] font-bold leading-[1.55] text-ink">
                      {t.n}
                      <span className="sr-only"> {t.cosa}</span>
                    </span>
                  )}
                </span>
                {t.nome}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}

function Sidebar({ onSearch }: { onSearch: () => void }) {
  const { p, setSound, patch } = useProgress()
  const vibra = typeof navigator !== 'undefined' && 'vibrate' in navigator && navigator.maxTouchPoints > 0
  return (
    <>
      <LevelCard />
      <button type="button" onClick={onSearch} className="flex items-center gap-2.5 rounded-xl border-[1.5px] border-edge bg-white px-3 py-1.5 text-left text-[14.5px] font-medium text-ink-soft transition hover:border-ink">
        <Search size={17} aria-hidden /> Cerca <span className="kbd ml-auto">Ctrl K</span>
      </button>
      <Nav />
      <div className="mt-auto flex items-center gap-1 pt-1 text-(--nav-soft)">
        <button type="button" onClick={() => setSound(!p.sound)} aria-pressed={p.sound} aria-label="Suoni" title={p.sound ? 'Suoni attivi' : 'Suoni spenti'} className="tasto-piano">
          {p.sound ? <Volume2 size={18} aria-hidden /> : <VolumeX size={18} aria-hidden />}
        </button>
        {vibra && (
          <button type="button" onClick={() => patch((q) => ({ vibra: !q.vibra }))} aria-pressed={p.vibra} aria-label="Vibrazione" title={p.vibra ? 'Vibrazione attiva' : 'Vibrazione spenta'} className="tasto-piano">
            {p.vibra ? <Vibrate size={18} aria-hidden /> : <VibrateOff size={18} aria-hidden />}
          </button>
        )}
        {!isApp() && (
          <Link to="/telefono" className="ml-auto inline-flex min-h-9 items-center gap-1.5 rounded-lg px-2 text-[14px] font-medium hover:bg-(--nav-hover)">
            <Download size={16} aria-hidden /> Installa l’app
          </Link>
        )}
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
  const righe = useVoci().gruppi.reduce((n, g) => n + g.voci.length, 0)
  useAggiornaMie()
  usePremiVittorie()
  useScorrimento()
  useScorribili()
  const chiudi = useCallback(() => setOpen(false), [])
  useEffect(chiudi, [loc, chiudi])
  return (
    <div className="mx-auto flex min-h-dvh max-w-[1560px]">
      <a href="#contenuto" className="sr-only-focusable fixed left-3 top-3 z-[120] rounded-lg border-[1.5px] border-line bg-yellow px-3 py-2 font-semibold">
        Vai al contenuto
      </a>
      <aside className="barra sticky top-0 hidden h-screen w-[272px] shrink-0 flex-col gap-(--nav-stacco) overflow-y-auto px-4 pb-3 pt-5 lg:flex" style={{ ['--voci' as string]: righe }} aria-label="Barra laterale">
        <Brand />
        <Sidebar onSearch={() => setFind(true)} />
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="testa sticky top-0 z-30 flex items-center justify-between gap-3 px-4 pb-2.5 pt-[max(0.625rem,env(safe-area-inset-top))] backdrop-blur lg:hidden">
          <Brand />
          <span className="flex shrink-0 gap-2">
            <button type="button" onClick={() => setFind(true)} aria-label="Cerca" className="tasto-testa max-[359px]:hidden">
              <Search size={20} aria-hidden />
            </button>
            <TastoMenu aperto={open} apri={() => setOpen(true)} />
          </span>
        </header>
        <MenuTelefono
          aperto={open}
          chiudi={chiudi}
          cerca={() => {
            chiudi()
            setFind(true)
          }}
        />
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

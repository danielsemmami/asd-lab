import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowLeftRight, Download, Flame, Menu as Righe, Search, Vibrate, VibrateOff, Volume2, VolumeX, X } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { corso } from '../corsi/attivo'
import { chInk, chOnInk, medio } from '../lib/palette'
import { isApp } from '../lib/pwa'
import { useAccount } from '../lib/account'
import { useProgress } from '../lib/progress'
import { Avatar } from './Avatar'
import { qui, useVoci, type Voce } from './voci'

/** Il pulsante che apre il menu. Quando è aperto, la ✕ del pannello sta esattamente qui sopra. */
export function TastoMenu({ aperto, apri }: { aperto: boolean; apri: () => void }) {
  return (
    <button type="button" onClick={apri} aria-label="Apri il menu" aria-haspopup="dialog" aria-expanded={aperto} className="tasto-testa">
      <Righe size={21} aria-hidden />
    </button>
  )
}

function Tassello({ v, acceso, largo }: { v: Voce; acceso: boolean; largo?: boolean }) {
  return (
    <motion.li variants={{ via: { opacity: 0, x: 26 }, qui: { opacity: 1, x: 0 } }} transition={{ type: 'spring', stiffness: 460, damping: 34 }} className={largo ? 'col-span-2' : ''}>
      <Link to={v.to} aria-current={acceso ? 'page' : undefined} className="voce-menu">
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-[11px] text-[#15171c]" style={{ background: v.tinta }} aria-hidden>
          <v.icona size={19} />
        </span>
        <span className="min-w-0 flex-1">{v.nome}</span>
        {!!v.n && (
          <span className="shrink-0 rounded-full bg-yellow px-1.5 text-[12.5px] font-bold leading-[1.55] text-[#15171c]">
            {v.n}
            <span className="sr-only"> {v.cosa}</span>
          </span>
        )}
      </Link>
    </motion.li>
  )
}

function Contenuto({ chiudi, cerca }: { chiudi: () => void; cerca: () => void }) {
  const { conto } = useAccount()
  const { level, xpTotali, streakDays, p, setSound, patch } = useProgress()
  const { pathname, gruppi, principale } = useVoci()
  const voci = [principale, ...gruppi.flatMap((g) => g.voci)]
  const cap = Number(/^\/(?:capitolo|studia)\/(\d+)/.exec(pathname)?.[1] ?? 0)
  const vibra = 'vibrate' in navigator && navigator.maxTouchPoints > 0
  const pct = Math.min(1, (xpTotali - level.from) / (level.to - level.from))
  return (
    <>
      <div className="flex items-center gap-3">
        <Link to="/profilo" className="flex min-w-0 flex-1 items-center gap-3 rounded-2xl">
          <span className="sr-only">Il tuo profilo, </span>
          <span className="relative grid h-12 w-12 shrink-0 place-items-center">
            <svg viewBox="0 0 48 48" className="absolute inset-0 -rotate-90" aria-hidden fill="none" strokeWidth="4">
              <circle cx="24" cy="24" r="21.5" stroke="var(--color-paper-deep)" />
              {pct > 0 && <circle cx="24" cy="24" r="21.5" stroke="var(--color-green)" strokeLinecap="round" pathLength="1" strokeDasharray={`${pct} 1`} />}
            </svg>
            <Avatar nome={conto?.nome ?? ''} size={34} />
          </span>
          <span className="min-w-0">
            <span className="block truncate text-[17px] font-bold leading-tight">{conto?.nome}</span>
            <span className="flex items-center gap-2 text-[14px] text-ink-soft">
              Livello {level.n}
              {streakDays > 0 && (
                <span className="inline-flex items-center gap-0.5 font-semibold text-ink">
                  <Flame size={14} className="text-orange-deep" aria-hidden /> {streakDays}
                  <span className="sr-only"> {streakDays === 1 ? 'giorno' : 'giorni'} di fila</span>
                </span>
              )}
            </span>
          </span>
        </Link>
        <button type="button" onClick={chiudi} aria-label="Chiudi il menu" className="tasto-testa">
          <motion.span initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} className="grid">
            <X size={21} aria-hidden />
          </motion.span>
        </button>
      </div>

      <button type="button" onClick={cerca} className="flex min-h-12 items-center gap-3 rounded-2xl border border-line bg-white px-4 text-left text-[16px] text-ink-soft">
        <Search size={18} aria-hidden /> Cerca
      </button>

      <motion.ul initial="via" animate="qui" transition={{ staggerChildren: 0.02, delayChildren: 0.06 }} className="grid grid-cols-2 gap-2" aria-label="Sezioni">
        {voci.map((v, i) => (
          <Tassello key={v.to} v={v} acceso={qui(pathname, v.to)} largo={i === 0 && voci.length % 2 === 1} />
        ))}
      </motion.ul>

      <nav aria-label="Capitoli">
        <ol className="grid grid-cols-7 gap-1.5">
          {corso.chapters.map((c) => (
            <li key={c.n}>
              <Link to={`/capitolo/${c.n}`} aria-label={`Capitolo ${c.n}, ${c.title}`} aria-current={cap === c.n ? 'page' : undefined} className={`grid aspect-square place-items-center rounded-xl text-[15px] font-semibold ${cap === c.n ? 'outline-2 outline-offset-2 outline-ink' : ''}`} style={cap === c.n ? { background: chInk(c.n), color: chOnInk(c.n) } : { background: medio(chInk(c.n)) }}>
                {c.n}
              </Link>
            </li>
          ))}
        </ol>
      </nav>

      <div className="mt-auto flex items-center gap-2 border-t border-line pt-3">
        <Link to="/profilo?vista=corsi" className="flex min-h-11 flex-1 items-center gap-2 text-[15.5px] font-semibold">
          <ArrowLeftRight size={17} aria-hidden /> Cambia corso
        </Link>
        <button type="button" onClick={() => setSound(!p.sound)} aria-pressed={p.sound} aria-label="Suoni" className="tasto-piano">
          {p.sound ? <Volume2 size={20} aria-hidden /> : <VolumeX size={20} aria-hidden />}
        </button>
        {vibra && (
          <button type="button" onClick={() => patch((q) => ({ vibra: !q.vibra }))} aria-pressed={p.vibra} aria-label="Vibrazione" className="tasto-piano">
            {p.vibra ? <Vibrate size={20} aria-hidden /> : <VibrateOff size={20} aria-hidden />}
          </button>
        )}
        {!isApp() && (
          <Link to="/telefono" aria-label="Installa l’app" className="tasto-piano">
            <Download size={20} aria-hidden />
          </Link>
        )}
      </div>
    </>
  )
}

/**
 * Il menu del telefono. Esce dal lato del suo pulsante e si chiude con la ✕, toccando fuori, trascinandolo via,
 * con Esc o con il tasto indietro. `dialog` è quello del browser: tiene il fuoco dentro e lo ridà al pulsante.
 */
export function MenuTelefono({ aperto, chiudi, cerca }: { aperto: boolean; chiudi: () => void; cerca: () => void }) {
  const finestra = useRef<HTMLDialogElement>(null)
  const fermo = useReducedMotion()
  useEffect(() => {
    if (!aperto) return
    if (!finestra.current?.open) finestra.current?.showModal()
    const pagina = document.documentElement
    pagina.style.overflow = 'hidden'
    // allargando la finestra compare la barra fissa e questo pannello non serve più
    const largo = window.matchMedia('(min-width: 1024px)')
    const via = () => largo.matches && chiudi()
    largo.addEventListener('change', via)
    return () => {
      pagina.style.overflow = ''
      largo.removeEventListener('change', via)
    }
  }, [aperto, chiudi])
  return (
    <dialog
      ref={finestra}
      aria-label="Menu"
      onCancel={(e) => {
        e.preventDefault()
        chiudi()
      }}
      onClose={chiudi}
      className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none overflow-hidden bg-transparent p-0 text-ink backdrop:bg-transparent"
    >
      <AnimatePresence onExitComplete={() => finestra.current?.close()}>
        {aperto && (
          <motion.div key="velo" aria-hidden onClick={chiudi} className="absolute inset-0 bg-black/45" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} />
        )}
        {aperto && (
          <motion.div
            key="pannello"
            drag={fermo ? false : 'x'}
            dragDirectionLock
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={{ left: 0, right: 0.9 }}
            onDragEnd={(_, g) => (g.offset.x > 90 || g.velocity.x > 500) && chiudi()}
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={fermo ? { duration: 0 } : { type: 'spring', stiffness: 430, damping: 40 }}
            className="absolute inset-y-0 right-0 flex w-[min(376px,calc(100vw-36px))] touch-pan-y flex-col gap-4 overflow-y-auto overscroll-contain rounded-l-[28px] bg-paper pb-[max(0.9rem,env(safe-area-inset-bottom))] pl-4 pr-4 pt-[calc(max(0.625rem,env(safe-area-inset-top))-2px)]"
          >
            <Contenuto
              chiudi={chiudi}
              cerca={() => {
                // il menu si toglie subito: chiudendosi dopo si riprenderebbe il fuoco, e la tastiera del telefono con lui
                finestra.current?.close()
                cerca()
              }}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </dialog>
  )
}

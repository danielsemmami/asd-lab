import { AnimatePresence, motion } from 'framer-motion'
import { Check, Hourglass, WifiOff, X } from 'lucide-react'
import { useEffect, useMemo, useRef } from 'react'
import { Md, inline } from '../components/Md'
import { bus } from '../lib/bus'
import { domande } from './banca'
import { Caselle, PIENO, Ritratto, somma } from './pezzi'
import type { Stato } from './rete'
import { ordine, useOra, type Partita } from './stato'

/** L'anello del tempo, con i secondi scritti dentro. */
function Anello({ resta, totale }: { resta: number; totale: number }) {
  const R = 27
  const C = 2 * Math.PI * R
  const poco = resta <= 10
  return (
    <span className="relative grid h-[66px] w-[66px] place-items-center sm:h-[78px] sm:w-[78px]" role="timer" aria-label={`${Math.ceil(resta)} secondi`}>
      <svg viewBox="0 0 64 64" className="absolute inset-0 -rotate-90" aria-hidden>
        <circle cx="32" cy="32" r={R} fill="#fff" stroke="var(--color-paper-deep)" strokeWidth="7" />
        <circle cx="32" cy="32" r={R} fill="none" stroke={poco ? 'var(--color-red)' : 'var(--color-pine)'} strokeWidth="7" strokeDasharray={C} strokeDashoffset={C * (1 - resta / totale)} />
      </svg>
      <span className={`relative font-display text-[22px] font-semibold tabular-nums sm:text-[26px] ${poco ? 'text-red' : ''}`}>{Math.ceil(resta)}</span>
    </span>
  )
}

function Lato({ s, chi, destra }: { s: Stato; chi: 'io' | 'altro'; destra?: boolean }) {
  const g = s[chi]
  const punti = somma(g.mosse)
  const nome = g.nome ?? (chi === 'altro' && s.altro.c_e ? 'account eliminato' : 'chi arriva')
  return (
    <div className={`min-w-0 ${destra ? 'text-right' : ''}`}>
      <div className={`flex items-center gap-2 sm:gap-3.5 ${destra ? 'flex-row-reverse' : ''}`}>
        <Ritratto nome={g.nome} quota={punti / (s.quante * PIENO)} className="h-10 w-10 sm:h-16 sm:w-16" />
        <span className="min-w-0">
          <span className="block truncate text-[14.5px] font-semibold sm:text-[16px]">{chi === 'io' ? 'Tu' : nome}</span>
          <motion.span key={punti} initial={{ scale: 1.25 }} animate={{ scale: 1 }} className="block font-display text-[22px] font-semibold leading-none tabular-nums sm:text-[28px]">{punti}</motion.span>
        </span>
      </div>
      <div className="mt-2.5"><Caselle quante={s.quante} mosse={g.mosse} fatte={chi === 'altro' ? s.altro.fatte : undefined} nome={chi === 'io' ? 'Tu' : nome} /></div>
    </div>
  )
}

/** Come sta andando all'altro, detto in poche parole. */
function Altro({ s }: { s: Stato }) {
  const { altro } = s
  const nome = altro.nome ?? 'L’altro'
  const t = altro.finito ? `${nome} ha già finito. A ogni risposta scopri quanto ha preso su quella domanda.` : altro.iniziato ? `${nome} sta giocando adesso, è alla domanda ${Math.min(altro.fatte + 1, s.quante)}.` : altro.c_e ? `${nome} giocherà dopo di te.` : 'Il tuo avversario deve ancora arrivare.'
  return <p className="mt-3 text-center text-[15px] text-ink-soft">{t}</p>
}

export function Gioco({ p, invio, lenta, rispondi }: { p: Partita; invio: { n: number; scelta: number } | null; lenta: boolean; rispondi: (n: number, scelta: number) => void }) {
  const { s, t0 } = p
  const ora = useOra(true)
  const passati = Math.max(ora, performance.now()) - t0
  const fatte = s.io.mosse.length
  const inviata = !!invio && invio.n === fatte
  const finita = fatte >= s.quante
  // dopo ogni risposta si resta a guardarla finché il database non apre la domanda dopo
  const rivedo = finita || inviata || (fatte > 0 && passati < 0)
  const k = finita ? s.quante - 1 : inviata ? fatte : rivedo ? fatte - 1 : fatte
  const conto = fatte === 0 && !inviata && passati < 0
  const d = domande().get(s.domande![k])
  const giro = useMemo(() => (d ? ordine(d, s.id + s.io.nome) : []), [d, s.id, s.io.nome])
  const scelta = rivedo ? (inviata ? invio.scelta : s.io.mosse[k][0]) : null
  const resta = Math.max(0, s.secondi - Math.max(0, passati) / 1000)
  const testo = useRef<HTMLDivElement>(null)

  const da = useRef(rispondi)
  da.current = rispondi
  const tocca = (i: number) => {
    if (rivedo || conto || !d) return
    bus.emit({ type: 'sound', kind: i === d.ok ? 'ok' : 'ko' })
    da.current(k, i)
  }
  const tasto = useRef(tocca)
  tasto.current = tocca
  const ordineOra = useRef(giro)
  ordineOra.current = giro
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      const i = Number(e.key) - 1
      if (i >= 0 && i < ordineOra.current.length && !e.repeat && !e.ctrlKey && !e.metaKey && !e.altKey) tasto.current(ordineOra.current[i])
    }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [])
  // tempo scaduto, oppure domanda che questa versione dell'app non conosce
  const scaduta = !rivedo && !conto && (resta <= 0 || !d)
  useEffect(() => {
    if (scaduta) da.current(k, -1)
  }, [scaduta, k])
  useEffect(() => {
    if (!conto && !rivedo) testo.current?.focus({ preventScroll: true })
  }, [k, conto, rivedo])
  const presi = rivedo && !inviata ? s.io.mosse[k][1] : null

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="sr-only">Sfida con {s.altro.nome ?? 'un avversario'}</h1>
      <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-3 sm:gap-6">
        <Lato s={s} chi="io" />
        <Anello resta={rivedo || conto ? s.secondi : resta} totale={s.secondi} />
        <Lato s={s} chi="altro" destra />
      </div>
      <Altro s={s} />
      <div className="paper relative mt-4 min-h-[330px] overflow-hidden p-4 sm:p-7">
        {conto ? (
          <div className="absolute inset-0 grid place-items-center bg-(--t-notte)">
            <AnimatePresence mode="wait">
              <motion.p key={Math.ceil(-passati / 1000)} initial={{ scale: 1.7, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.6, opacity: 0 }} transition={{ duration: 0.2 }} className="font-display text-[120px] font-semibold leading-none" aria-live="assertive">
                {Math.max(1, Math.ceil(-passati / 1000))}
              </motion.p>
            </AnimatePresence>
          </div>
        ) : (
          <motion.div key={k} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.2 }}>
            <p className="text-[15px] text-ink-soft">Domanda {k + 1} di {s.quante}</p>
            <div ref={testo} tabIndex={-1} className="mt-1.5 text-[clamp(18px,4.8vw,22px)] font-medium leading-snug outline-none">
              {d ? <Md text={d.q} className="[&_p]:m-0" /> : <p>Questa domanda è cambiata da quando la sfida è stata creata. Passiamo alla prossima.</p>}
            </div>
            {d && (
              <div className="mt-5 grid gap-2.5">
                {giro.map((i, posto) => {
                  const giusta = rivedo && i === d.ok
                  const no = rivedo && i === scelta && i !== d.ok
                  return (
                    <button key={i} type="button" onClick={() => tocca(i)} aria-disabled={rivedo} className={`btn min-h-14 !justify-start !whitespace-normal !px-3.5 !py-2.5 text-left text-[17px] font-medium sm:!px-4 sm:text-[18px] ${giusta ? '!bg-green-soft' : no ? '!bg-red-soft' : rivedo ? 'opacity-55' : ''}`}>
                      <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full border-[1.5px] border-edge bg-white text-[14px] font-semibold" aria-hidden>
                        {giusta ? <Check size={16} strokeWidth={3.4} /> : no ? <X size={16} strokeWidth={3.4} /> : posto + 1}
                      </span>
                      <span className="min-w-0">{inline(d.o[i])}</span>
                    </button>
                  )
                })}
              </div>
            )}
            <div className="mt-4 min-h-7 text-[16.5px] font-semibold" role="status">
              {lenta ? (
                <span className="flex items-center gap-2"><WifiOff size={18} aria-hidden /> La rete è lenta, riprovo a mandare la risposta.</span>
              ) : rivedo && d ? (
                scelta === d.ok ? `Giusta${presi ? `, ${presi} punti` : ''}` : scelta === -1 ? <span className="flex items-center gap-2"><Hourglass size={18} aria-hidden /> Tempo finito</span> : 'Non era questa'
              ) : null}
            </div>
          </motion.div>
        )}
      </div>
    </div>
  )
}

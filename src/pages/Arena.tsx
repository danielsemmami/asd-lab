import { Testata } from '../components/Testata'
import { motion } from 'framer-motion'
import { Dices, GraduationCap } from 'lucide-react'
import { useState, type ComponentType } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { BugHunt } from '../arena/BugHunt'
import { Duel } from '../arena/Duel'
import { GhostRace } from '../arena/Ghost'
import { MysteryGame } from '../arena/MysteryGame'
import { Pieces } from '../arena/Pieces'
import { Proofs } from '../arena/Proofs'
import { StackGame } from '../arena/Stack'
import { VeroFalso } from '../arena/VeroFalso'
import { Weekly } from '../arena/Weekly'
import { FormatArt } from '../components/DalCorso'
import { BackLink } from '../components/GameKit'
import { Poster } from '../components/Poster'
import { WEEK_COUNT, daysLeftInWeek, librettoStats, weekKey, weekTheme } from '../lib/arena'
import { corso } from '../corsi/attivo'
import { medio } from '../lib/palette'
import { useProgress } from '../lib/progress'
import { makeRng } from '../lib/rng'
import { Richiamo } from '../sfide/Richiamo'

/** Giochi che funzionano con i contenuti di qualunque corso. */
const PAGES: Record<string, { el: ComponentType; wide?: boolean }> = {
  bug: { el: BugHunt },
  pezzi: { el: Pieces, wide: true },
  pila: { el: StackGame, wide: true },
  fantasma: { el: GhostRace },
  mistero: { el: MysteryGame, wide: true },
  settimana: { el: Weekly },
  duello: { el: Duel, wide: true },
  verofalso: { el: VeroFalso },
  dimostra: { el: Proofs, wide: true },
}

export default function Arena() {
  const { id } = useParams()
  if (!id) return <ArenaIndex />
  const page = corso.giochi[id] ?? (id === 'settimana' || corso.formati.some((f) => f.id === id) ? PAGES[id] : undefined)
  if (!page) return <Navigate to="/arena" replace />
  return (
    <div className={`mx-auto ${page.wide ? 'max-w-6xl' : 'max-w-4xl'}`}>
      <BackLink />
      <page.el />
    </div>
  )
}

const TIMES = [
  { m: 0, label: 'Tutti' },
  { m: 2, label: '2 minuti' },
  { m: 5, label: '5 minuti' },
  { m: 15, label: 'Un quarto d’ora' },
]

function ArenaIndex() {
  const { p } = useProgress()
  const nav = useNavigate()
  const [time, setTime] = useState(0)
  const key = weekKey()
  const w = weekTheme(key)
  const wBest = p.best[`settimana:${key}`]
  const lib = librettoStats(p)
  const list = corso.formati.filter((f) => !time || f.minutes === time)
  const days = daysLeftInWeek()
  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
        <div className="min-w-0 flex-1 basis-full lg:basis-[480px]">
          <Testata titolo="Giochi" oggetto="dadi" frasi={['Se non sai scegliere, premi Scegli per me.', 'Testa a testa si gioca in due sullo stesso telefono. Trova qualcuno da sfidare.', 'Perdere qui non toglie niente, quindi prova quello che non conosci.']}>
        Un modo leggero per ripassare. Ogni gioco prende una cosa che hai studiato e te la fa ritrovare in un altro modo.
      </Testata>
        </div>
      </div>

      <Richiamo className="mt-7" />

      {/* i due appuntamenti: settimana e libretto */}
      <div className="mt-7 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <motion.div initial="rest" animate="rest" whileHover="hover">
          <Link to="/arena/settimana" className="poster group grid h-full grid-cols-1 overflow-hidden rounded-2xl border-[1.5px] border-line sm:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]" style={{ background: medio(w.ink) }}>
            <span className="relative block min-h-44 max-sm:order-first sm:order-last">
              <FormatArt id="settimana" />
            </span>
            <span className="flex flex-col justify-between gap-6 p-6">
              <span>
                <span className="block font-display text-[clamp(28px,3.4vw,42px)] font-semibold leading-[1.12]">
                  {w.name}
                </span>
                <span className="mt-3 block text-[16px] font-semibold leading-snug">
                  {w.desc} Sono {WEEK_COUNT} esercizi e hai {w.minutes} minuti.
                </span>
              </span>
              <span className="flex flex-wrap items-center gap-3">
                <span className="btn">{wBest === undefined ? 'Provala' : p.flags[`settimana:${key}`] ? 'Superata, rifalla se vuoi' : `Riprova, eri a ${wBest} su ${WEEK_COUNT}`}</span>
                <span className="text-[15px] font-semibold">{days === 1 ? 'Oggi è l’ultimo giorno' : `Resta qui altri ${days} giorni`}</span>
              </span>
            </span>
          </Link>
        </motion.div>
        <Link to="/libretto" className="poster flex flex-col justify-between gap-6 overflow-hidden rounded-2xl border-[1.5px] border-line bg-white p-6">
          <span>
            <span className="flex items-center gap-2.5 font-display text-[30px] font-semibold leading-none">
              <GraduationCap size={32} /> Il libretto
            </span>
            <span className="mt-3 block text-[16px] text-ink-soft">Quando ti va di capire a che punto sei, scegli un capitolo e fai una piccola prova. Se il voto non ti convince puoi rifiutarlo e riprovare.</span>
          </span>
          <span className="flex items-end justify-between gap-4">
            <span className="grid grid-cols-7 gap-1.5" role="img" aria-label={`${lib.n} prove registrate su ${corso.chapters.length}`}>
              {Array.from({ length: corso.chapters.length }, (_, i) => {
                const v = p.libretto[i + 1]
                return (
                  <span key={i} className={`grid h-7 w-7 place-items-center rounded-md border-[1.5px] border-line text-[12px] font-bold ${v ? 'bg-yellow' : 'text-lead'}`}>
                    {v ? v.v : i + 1}
                  </span>
                )
              })}
            </span>
            <span className="text-right">
              <span className="block font-display text-4xl font-semibold leading-none">{lib.n ? lib.avg.toFixed(1).replace('.', ',') : `0/${corso.chapters.length}`}</span>
              <span className="text-sm font-semibold text-ink-soft">{lib.n ? 'media' : 'prove'}</span>
            </span>
          </span>
        </Link>
      </div>

      <div className="mt-12 flex flex-wrap items-center gap-3">
        <h2 className="mr-2 font-display text-3xl font-semibold">Quanto tempo hai?</h2>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filtra per durata">
          {TIMES.map((t) => (
            <button key={t.m} aria-pressed={time === t.m} onClick={() => setTime(t.m)} className="chip !px-3.5 !py-1.5 text-[15px]">
              {t.label}
            </button>
          ))}
        </div>
        <button onClick={() => nav(makeRng().pick(list).to)} className="btn btn-yellow btn-sm ml-auto">
          <Dices size={16} /> Scegli per me
        </button>
      </div>
      <ul className="mt-5 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-6">
        {list.map((f, i) => (
          <motion.li key={f.id} layout transition={{ type: 'spring', stiffness: 400, damping: 36 }} className={`flex ${time ? 'lg:col-span-2' : i % 5 < 2 ? 'lg:col-span-3' : 'lg:col-span-2'}`}>
            <Poster f={f} best={p.best[f.id]} big={!time && i % 5 < 2} className="w-full" />
          </motion.li>
        ))}
      </ul>
    </div>
  )
}

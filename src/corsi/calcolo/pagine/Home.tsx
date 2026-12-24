import { Check, Swords, X } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { InstallStrip } from '../../../components/AppStrips'
import { Md } from '../../../components/Md'
import { Missions } from '../../../components/Missions'
import { PlanBand } from '../../../components/PlanToday'
import { Poster } from '../../../components/Poster'
import { UnaAlVolo } from '../../../components/UnaAlVolo'
import { dailyMystery, mysteryKey } from '../../../lib/arena'
import { DAILY_COUNT, dailyResults, dailySet, dailyStreak, hashStr } from '../../../lib/daily'
import { chInk, chOnInk } from '../../../lib/palette'
import { dayKey, readKey, useProgress } from '../../../lib/progress'
import { makeRng } from '../../../lib/rng'
import { algoDi } from '../../attivo'
import { algorithms } from '../algorithms'
import { Copertina } from '../componenti/Copertina'
import { DomandaDelGiorno } from '../componenti/DomandaDelGiorno'
import { MappaProgramma } from '../componenti/MappaProgramma'
import { RottaViva } from '../componenti/RottaViva'
import { SchedaMetodo } from '../componenti/SchedaMetodo'
import { chapters } from '../content/capitoli'
import { FORMATI } from '../content/formati'
import { LEZIONI } from '../content/lezioni'
import { QUESITI } from '../content/quesiti'
import { LABORATORI } from '../laboratori/elenco'

const h2 = 'font-display text-[clamp(28px,4vw,40px)] font-semibold leading-[1.1]'

function Apertura() {
  const { p } = useProgress()
  const letta = (n: number) => LEZIONI[n - 1].sections.filter((_, i) => p.lette[readKey(n, i)]).length
  const prossima = chapters.find((c) => letta(c.n) < LEZIONI[c.n - 1].sections.length)
  const iniziato = Object.keys(p.lette).length > 0
  return (
    <RottaViva>
      <h1 className="font-display text-[clamp(30px,4vw,40px)] font-semibold leading-[1.06]">Calcolo numerico, un passo alla volta</h1>
      <p className="mt-2.5 text-[17px] leading-relaxed">Questa carta è una funzione vera, e dove il colore è scuro vale meno. Tocca un punto e guarda la discesa cercare il fondo.</p>
      <div className="mt-4 flex flex-wrap gap-2.5">
        <Link to={prossima ? `/studia/${prossima.n}` : '/esame'} className="btn btn-pink text-[17px]">
          {!prossima ? 'Fai una prova d’esame' : iniziato ? `Continua il capitolo ${prossima.n}` : 'Comincia dal primo capitolo'}
        </Link>
        {!p.esame && <Link to="/piano" className="btn text-[17px]">Prepara il piano</Link>}
      </div>
    </RottaViva>
  )
}

/* ------------------------------------------------------------------ oggi */
function SeiEsercizi({ day }: { day: string }) {
  const { p } = useProgress()
  const [set] = useState(() => dailySet(day))
  const res = dailyResults(p, day)
  const fatti = res.length >= DAILY_COUNT
  const fila = dailyStreak(p)
  return (
    <div>
      <div className="flex flex-wrap items-baseline justify-between gap-x-4">
        <h3 className="font-display text-[1.45rem] font-semibold leading-tight">Sei esercizi per oggi</h3>
        {fila > 1 && <span className="text-[15px] text-ink-soft">{fila} giorni di fila</span>}
      </div>
      <Link to="/sfida" className="group mt-3 block rounded-(--radius-scheda) outline-offset-4">
        <span className="grid grid-cols-6 gap-1.5" aria-hidden>
          {set.map((q, i) => (
            <span key={i} className="grid h-14 place-items-center rounded-md font-display text-[22px] font-semibold transition-transform group-hover:-translate-y-0.5" style={res[i] === undefined ? { background: chInk(q.gen.chapter), color: chOnInk(q.gen.chapter) } : { background: '#fff', boxShadow: 'inset 0 0 0 1.5px var(--color-line)' }}>
              {res[i] === 1 ? <Check size={24} strokeWidth={3.4} className="text-pine" /> : res[i] === 0 ? <X size={24} strokeWidth={3.4} className="text-red" /> : i + 1}
            </span>
          ))}
        </span>
        <span className="mt-2.5 block text-[16.5px] underline decoration-rule decoration-2 underline-offset-4 group-hover:decoration-pink">
          {fatti ? `Finiti, ${res.filter(Boolean).length} giusti su ${DAILY_COUNT}. Rivedi le risposte` : res.length ? `Ne restano ${DAILY_COUNT - res.length}, continua` : 'Uno per argomento, comincia da qui'}
        </span>
      </Link>
    </div>
  )
}
function Indovinello({ day }: { day: string }) {
  const { p } = useProgress()
  const m = dailyMystery(day)
  const preso = p.flags[mysteryKey(day)] ?? 0
  return (
    <div className="rounded-(--radius-scheda) bg-(--t-blu) p-5">
      <h3 className="font-display text-[1.45rem] font-semibold leading-tight">Quale metodo sono?</h3>
      {preso ? <p className="mt-2 text-[16.5px]">Era {algoDi(m.algo)!.name}. Domani ne arriva un altro.</p> : <Md text={`“${m.clues[0]}”`} className="mt-2 text-[17px] leading-snug [&_p]:!m-0" />}
      <Link to="/arena/mistero" className="btn btn-sm mt-3.5">{preso ? 'Provane un altro' : 'Chiedi un altro indizio'}</Link>
    </div>
  )
}
function Oggi() {
  const [day] = useState(dayKey)
  const data = new Date().toLocaleDateString('it-IT', { weekday: 'long', day: 'numeric', month: 'long' })
  return (
    <section className="mt-12" aria-labelledby="oggi">
      <h2 id="oggi" className={`${h2} first-letter:uppercase`}>{data}</h2>
      <div className="mt-5 grid grid-cols-1 gap-x-10 gap-y-9 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)]">
        <DomandaDelGiorno />
        <div className="flex flex-col gap-8">
          <SeiEsercizi day={day} />
          <div>
            <h3 className="font-display text-[1.45rem] font-semibold leading-tight">Tre obiettivi</h3>
            <Missions className="mt-1" />
          </div>
          <Indovinello day={day} />
        </div>
      </div>
    </section>
  )
}

/* ---------------------------------------------------------------- metodi */
const VETRINA = ['newton', 'gradiente', 'lu', 'bisezione', 'convoluzione', 'eulero', 'regressione', 'centroide']
function Vetrina() {
  return (
    <section className="mt-20" aria-labelledby="vetrina">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 id="vetrina" className={h2}>Guarda i metodi lavorare</h2>
          <p className="mt-1.5 max-w-[60ch] text-[17px] text-ink-soft">Ogni disegno si muove davvero. Aprine uno, cambia i numeri e poi rifai i conti tu.</p>
        </div>
        <Link to="/metodi" className="btn btn-ink">Tutti e {algorithms.length}</Link>
      </div>
      <ul className="mt-5 grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-4">
        {VETRINA.map((id) => <li key={id}><SchedaMetodo a={algoDi(id)!} breve /></li>)}
      </ul>
    </section>
  )
}

/* ------------------------------------------------------------ laboratori */
function Banchi() {
  return (
    <section className="mt-20" aria-labelledby="banchi">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 id="banchi" className={h2}>Decidi tu i numeri</h2>
          <p className="mt-1.5 max-w-[60ch] text-[17px] text-ink-soft">Nei laboratori scrivi una tua funzione o carichi una tua foto, poi vedi che cosa ne fa il metodo.</p>
        </div>
        <Link to="/laboratorio" className="btn">Tutti i laboratori</Link>
      </div>
      <ul className="mt-5 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
        {['zeri', 'comprimi', 'discesa', 'filtri'].map((id) => {
          const l = LABORATORI.find((x) => x.id === id)!
          return (
            <li key={id}>
              <Link to={`/laboratorio/${id}`} className="salta block h-full overflow-hidden rounded-(--radius-scheda) border border-line bg-white">
                <span className="block aspect-[16/10] overflow-hidden"><Copertina n={l.cap} className="h-full w-full" /></span>
                <span className="block px-3 py-3 font-display text-[16px] font-semibold leading-tight sm:px-4 sm:text-[19px]">{l.nome}</span>
              </Link>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

/* ---------------------------------------------------------------- giochi */
function Giochi() {
  const { p } = useProgress()
  const [tre] = useState(() => makeRng(hashStr(`calcolo-formati-${dayKey()}`)).sample(FORMATI.filter((f) => f.id !== 'mistero' && f.id !== 'duello'), 3))
  return (
    <section className="mt-20" aria-labelledby="giochi">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h2 id="giochi" className={h2}>Ripassa giocando</h2>
        <Link to="/arena" className="btn">Tutti i {FORMATI.length} giochi</Link>
      </div>
      <Link to="/sfide" className="salta mt-5 flex flex-wrap items-center gap-x-6 gap-y-3 rounded-(--radius-scheda) bg-ink p-5 text-white sm:p-6">
        <Swords size={40} strokeWidth={1.7} className="shrink-0 text-yellow" aria-hidden />
        <span className="min-w-0 flex-1 basis-64">
          <span className="block font-display text-[1.5rem] font-semibold leading-tight">Sfida qualcuno online</span>
          <span className="mt-1 block text-[16.5px]">Stesse domande per tutti e due, conta chi risponde bene e chi lo fa prima.</span>
        </span>
        <span className="btn btn-yellow">Trova un avversario</span>
      </Link>
      <ul className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
        {tre.map((f) => <li key={f.id} className="flex"><Poster f={f} best={p.best[f.id]} className="w-full" /></li>)}
      </ul>
    </section>
  )
}

export default function Home() {
  return (
    <div>
      <InstallStrip />
      <Apertura />
      <Oggi />
      <PlanBand />
      <section className="mt-20" aria-labelledby="mappa">
        <h2 id="mappa" className={h2}>La strada fino all’esame</h2>
        <p className="mb-5 mt-1.5 max-w-[62ch] text-[17px] text-ink-soft">Tredici tappe lungo una valle, con l’esame nel punto più basso. L’anello intorno a un numero si chiude man mano che lo impari.</p>
        <MappaProgramma />
      </section>
      <Vetrina />
      <div className="mt-20"><UnaAlVolo /></div>
      <Banchi />
      <Giochi />
      <footer className="mt-20 flex flex-wrap items-center justify-between gap-3 text-[15.5px] text-ink-soft">
        <span>13 capitoli, {algorithms.length} metodi e {QUESITI.length} domande d’esame.</span>
        <Link to="/arte" className="link !text-ink">Disegna con il metodo di Newton</Link>
      </footer>
    </div>
  )
}

import { Check } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { InstallStrip } from '../components/AppStrips'
import { Colline } from '../components/Colline'
import { Md } from '../components/Md'
import { Missions } from '../components/Missions'
import { PlanBand } from '../components/PlanToday'
import { Poster } from '../components/Poster'
import { ProgramMap } from '../components/ProgramMap'
import { algoById, algorithms, chapters } from '../content/chapters'
import { FORMATS, dailyMystery, formatById, mysteryKey, type FormatId } from '../lib/arena'
import { DAILY_COUNT, dailyResults, hashStr, dailySet, dailyStreak } from '../lib/daily'
import { chInk, chOnInk } from '../lib/palette'
import { dayKey, useProgress } from '../lib/progress'
import { makeRng } from '../lib/rng'

function Hero() {
  const { p } = useProgress()
  const lastId = Object.keys(p.seen).at(-1)
  const last = lastId ? algoById[lastId] : undefined
  return (
    <section className="overflow-hidden rounded-[26px] border border-line bg-sky">
      <div className="px-6 pt-8 sm:px-10 sm:pt-11">
        <h1 className="font-display text-[clamp(36px,5.4vw,58px)] font-semibold leading-[1.08]">Gli algoritmi, con calma</h1>
        <p className="mt-3 max-w-[54ch] text-[18px] leading-relaxed">
          Un algoritmo è un po’ come una ricetta, cioè una fila di passi da seguire in ordine. Qui lo guardi lavorare piano, ti fermi quando vuoi e poi provi tu a fare il passo dopo. Non serve sapere già qualcosa, si parte dalle basi.
        </p>
        <div className="relative z-10 mt-6 flex flex-wrap gap-3">
          {last ? (
            <Link to={`/algoritmo/${last.id}?vista=prova`} className="btn btn-pink !whitespace-normal text-[17px]">
              Riprendi da {last.name}
            </Link>
          ) : (
            <Link to="/studia/1" className="btn btn-pink text-[17px]">
              Comincia dal primo capitolo
            </Link>
          )}
          <Link to="/sfida" className="btn text-[17px]">
            Esercizi di oggi
          </Link>
        </div>
      </div>
      <Colline />
    </section>
  )
}

/* ------------------------------------------------------------------ oggi */
function Today() {
  const { p } = useProgress()
  const [day] = useState(dayKey)
  const [set] = useState(() => dailySet(day))
  const res = dailyResults(p, day)
  const done = res.length >= DAILY_COUNT
  const streak = dailyStreak(p)
  const mystery = dailyMystery(day)
  const solved = p.flags[mysteryKey(day)] ?? 0
  const date = new Date().toLocaleDateString('it-IT', { weekday: 'long', day: 'numeric', month: 'long' })
  return (
    <section className="mt-14" aria-labelledby="oggi">
      <h2 id="oggi" className="font-display text-[clamp(28px,4vw,40px)] font-semibold first-letter:uppercase">
        {date}
      </h2>
      <div className="mt-5 grid grid-cols-1 gap-x-10 gap-y-9 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
        <div className="paper self-start p-5 sm:p-7">
          <h3 className="font-display text-2xl font-semibold leading-tight">Sei esercizi per oggi</h3>
          <p className="mt-1 text-[16.5px] text-ink-soft">
            {done ? `Li hai finiti tutti, e ${res.filter(Boolean).length} su ${DAILY_COUNT} erano giusti.` : res.length ? `Ne hai fatti ${res.length}, te ne restano ${DAILY_COUNT - res.length}.` : 'Ognuno viene da un argomento diverso. Domani ne trovi altri sei.'}
          </p>
          <ul className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-3" aria-hidden>
            {set.map((q, i) => (
              <li key={i} className="flex items-center gap-2 text-[15px] leading-tight">
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full" style={res[i] === 0 ? { border: '1.5px solid #83968b' } : { background: chInk(q.gen.chapter), color: chOnInk(q.gen.chapter) }}>
                  {res[i] === 1 && <Check size={16} strokeWidth={3} />}
                </span>
                {chapters[q.gen.chapter - 1].short}
              </li>
            ))}
          </ul>
          <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2">
            <Link to="/sfida" className="btn btn-pink">
              {done ? 'Rivedi le risposte' : res.length ? 'Continua' : 'Comincia'}
            </Link>
            {streak > 1 && <span className="text-[15px] text-ink-soft">Sei a {streak} giorni di fila</span>}
          </div>
        </div>
        <div className="flex flex-col gap-8">
          <div>
            <h3 className="font-display text-2xl font-semibold leading-tight">Piccoli obiettivi</h3>
            <Missions className="mt-2" />
          </div>
          <div className="border-t border-line pt-6">
            <h3 className="font-display text-2xl font-semibold leading-tight">Chi sono?</h3>
            {solved ? (
              <p className="mt-2 text-[17px]">{solved > 1 ? `Era ${algoById[mystery.algo].name}, e lo hai capito con ${7 - solved} ${7 - solved === 1 ? 'indizio' : 'indizi'}.` : `Era ${algoById[mystery.algo].name}. Domani ne arriva un altro.`}</p>
            ) : (
              <div className="mt-2 text-[18px] [font-family:var(--font-read)] leading-relaxed">
                <Md text={`«${mystery.clues[0]}»`} className="[&_p]:!m-0" />
              </div>
            )}
            <Link to="/arena/mistero" className="link mt-3 inline-block">
              {solved ? 'Provane un altro' : 'Indovina di quale algoritmo si parla'}
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ---------------------------------------------------------------- formati */
function Formats() {
  const { p } = useProgress()
  // ogni giorno tre formati diversi
  const [pick] = useState<FormatId[]>(() => makeRng(hashStr(`formati-${dayKey()}`)).sample(FORMATS.filter((f) => f.id !== 'mistero'), 3).map((f) => f.id))
  return (
    <section className="mt-20" aria-labelledby="formati">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h2 id="formati" className="font-display text-[clamp(28px,4vw,40px)] font-semibold">
          Per imparare giocando
        </h2>
        <Link to="/arena" className="btn">
          Vedi tutti i giochi
        </Link>
      </div>
      <ul className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
        {pick.map((id) => (
          <li key={id} className="flex">
            <Poster f={formatById[id]} best={p.best[id]} className="w-full" />
          </li>
        ))}
      </ul>
    </section>
  )
}

/* ---------------------------------------------------------------- ripasso */
function Important() {
  const { p } = useProgress()
  const list = algorithms.filter((a) => a.important)
  const seen = list.filter((a) => (p.topics[`algo:${a.id}`]?.correct ?? 0) > 0).length
  return (
    <section className="mt-20" aria-labelledby="esame-top">
      <h2 id="esame-top" className="font-display text-[clamp(28px,4vw,40px)] font-semibold">
        Quelli che conviene conoscere bene
      </h2>
      <p className="mt-2 text-[17px] text-ink-soft">
        {seen ? `Finora ne hai provati ${seen} su ${list.length}.` : 'Li ritrovi in tantissimi programmi che usi ogni giorno.'} Scegline uno e ti guidiamo passo dopo passo.
      </p>
      <ul className="mt-5 flex flex-wrap gap-2.5">
        {list.map((a) => {
          const ok = (p.topics[`algo:${a.id}`]?.correct ?? 0) > 0
          return (
            <li key={a.id}>
              <Link
                to={`/algoritmo/${a.id}?vista=prova`}
                className="exam-chip inline-flex items-center gap-2 rounded-xl border-[1.5px] border-line bg-white px-3 py-1.5 text-[16px] font-medium"
                style={{ ['--c' as string]: chInk(a.chapter), ['--on' as string]: chOnInk(a.chapter), ...(ok ? { background: chInk(a.chapter), color: chOnInk(a.chapter) } : {}) }}
              >
                {ok ? <Check size={16} strokeWidth={3} aria-label="provato" /> : <span className="h-3 w-3 rounded-full" style={{ background: chInk(a.chapter) }} aria-hidden />}
                {a.name}
              </Link>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

export default function Home() {
  return (
    <div>
      <InstallStrip />
      <Hero />
      <PlanBand />
      <Today />
      <section className="mt-20" aria-labelledby="mappa">
        <h2 id="mappa" className="font-display text-[clamp(28px,4vw,40px)] font-semibold">
          Da dove si passa
        </h2>
        <p className="mb-6 mt-2 max-w-[62ch] text-[17px] text-ink-soft">Ogni strada porta da un argomento a quelli che si capiscono meglio dopo. Tocca un numero per vedere di cosa parla. L’anello intorno cresce man mano che lo impari.</p>
        <ProgramMap />
      </section>
      <Formats />
      <Important />
      <footer className="mt-24 flex flex-wrap items-center justify-between gap-3 border-t border-ink/15 pt-5 text-sm text-lead">
        <span>ASD Lab è un posto tranquillo per imparare come ragionano i programmi.</span>
        <Link to="/arte" className="link">
          Disegna con un algoritmo
        </Link>
      </footer>
    </div>
  )
}

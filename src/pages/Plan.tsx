import { Testata } from '../components/Testata'
import { Trash2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import { ProvaPiano } from '../components/ProvaPiano'
import { ExamDate, TaskList, leftText, useTodayPlan } from '../components/PlanToday'
import { buildPlan, minutiAlGiorno, type Task } from '../lib/piano'
import { chInk, chOnInk, medio } from '../lib/palette'
import { useProgress } from '../lib/progress'

const dt = (day: string, o: Intl.DateTimeFormatOptions) => new Date(`${day}T12:00:00`).toLocaleDateString('it-IT', o)
const hours = (m: number) => (m < 60 ? `${m} minuti` : `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ''}`)

function Tag({ t }: { t: Task }) {
  const verb = { lezione: 'Lezione', esercizi: 'Esercizi', domande: 'Domande', prova: 'Prova', scritto: 'Esame', carte: 'Carte', simulazione: 'Simulazione' }[t.kind]
  return (
    <span className="inline-flex items-center overflow-hidden rounded-lg text-[14px] font-semibold" style={{ background: t.kind === 'simulazione' ? 'var(--color-yellow)' : t.ch ? medio(chInk(t.ch)) : 'var(--color-violet-soft)' }}>
      {t.ch && (
        <span className="px-1.5 py-0.5" style={{ background: chInk(t.ch), color: chOnInk(t.ch) }}>
          {t.ch}
        </span>
      )}
      <span className="px-2 py-0.5">{verb}</span>
    </span>
  )
}

const GIORNI = [
  [1, 'lunedì'],
  [2, 'martedì'],
  [3, 'mercoledì'],
  [4, 'giovedì'],
  [5, 'venerdì'],
  [6, 'sabato'],
  [0, 'domenica'],
] as const
/** I giorni della settimana in cui non si studia. Il piano li lascia vuoti e sposta il carico sugli altri. */
function GiorniLiberi() {
  const { p, patch } = useProgress()
  const { g } = p.riposo
  const cambia = (n: number) => {
    const nuovi = g.includes(n) ? g.filter((x) => x !== n) : [...g, n].sort()
    if (nuovi.length < 7) patch(() => ({ riposo: { g: nuovi, t: Date.now() }, piano: { day: '', esame: '', ids: [] } }))
  }
  return (
    <fieldset className="mt-7">
      <legend className="text-[16px] font-semibold">Giorni in cui non studi</legend>
      <div className="mt-2 grid grid-cols-7 gap-1.5 sm:flex sm:flex-wrap sm:gap-2">
        {GIORNI.map(([n, nome]) => (
          <button key={n} type="button" aria-pressed={g.includes(n)} aria-label={nome} onClick={() => cambia(n)} className={`min-h-11 rounded-(--radius-tasto) border-[1.5px] text-[15.5px] font-semibold sm:px-3 ${g.includes(n) ? 'border-ink bg-ink text-white' : 'border-line bg-white hover:border-edge'}`}>
            <span className="sm:hidden">{nome.slice(0, 3)}</span>
            <span className="max-sm:hidden">{nome}</span>
          </button>
        ))}
      </div>
    </fieldset>
  )
}

export default function Plan() {
  const { p, patch } = useProgress()
  const { left, tasks, day } = useTodayPlan()
  const [all, setAll] = useState(false)
  const plan = useMemo(() => buildPlan(p, p.esame, day), [p, day])
  const rest = plan.slice(1)
  const shown = all ? rest : rest.slice(0, 10)
  const avg = minutiAlGiorno(plan)
  const liberi = plan.some((d) => !d.min)
  const active = left !== null && left >= 0

  return (
    <div className="mx-auto max-w-5xl">
      <header className="grid grid-cols-1 items-end gap-x-10 gap-y-6 lg:grid-cols-[minmax(0,1fr)_auto]">
        <div>
          <Testata titolo={active ? leftText(left) : 'Piano di studio'} oggetto="calendario" frasi={['Poco ogni giorno è più facile di tanto tutto insieme.', 'Se salti un giorno, il piano si sistema da solo.', 'Lascia l’ultimo giorno per dormire.']}>
        {active
              ? `L’esame è ${dt(p.esame, { weekday: 'long', day: 'numeric', month: 'long' })}. ${left > 0 ? `Ti bastano circa ${hours(avg)} ${liberi ? 'nei giorni in cui studi' : 'al giorno'}.` : ''}`
              : 'Scegli il giorno dell’esame e troverai poche cose da fare ogni giorno. Prima le lezioni e gli esercizi, poi il ripasso, e verso la fine qualche prova completa.'}{' '}
            {active && left > 0 && 'Se salti un giorno non succede niente, il piano si riorganizza da solo.'}
      </Testata>
          {active && avg > 180 && <p className="mt-3 max-w-[56ch] font-semibold">È parecchio. Se non ci sta tutto, parti dagli esercizi e dalle prove d’esame.</p>}
        </div>
        <div className="flex flex-wrap items-end gap-3">
          <ExamDate key={p.esame} />
          {p.esame && (
            <button onClick={() => patch(() => ({ esame: '' }))} className="btn">
              <Trash2 size={17} aria-hidden /> <span className="sm:sr-only">Togli la data</span>
            </button>
          )}
        </div>
      </header>

      <GiorniLiberi />

      {!active && <ProvaPiano />}

      {active && left > 0 && (
        <>
          <section className="mt-9" aria-labelledby="oggi-p">
            <h2 id="oggi-p" className="mb-4 font-display text-3xl font-semibold">
              Oggi
            </h2>
            {tasks.length ? <TaskList tasks={tasks} /> : <p className="text-[17px]">Oggi è un giorno libero. Il piano riprende domani.</p>}
          </section>
          {rest.length > 0 && (
            <section className="mt-12" aria-labelledby="poi">
              <h2 id="poi" className="font-display text-3xl font-semibold">
                Nei prossimi giorni
              </h2>
              <ol className="mt-4 border-t border-line">
                {shown.map((d) => (
                  <li key={d.day} className="grid grid-cols-[62px_minmax(0,1fr)] items-start gap-4 border-b border-rule py-3 sm:grid-cols-[150px_minmax(0,1fr)_90px]">
                    <span className="leading-tight">
                      <span className="block font-display text-2xl font-semibold sm:inline">{dt(d.day, { day: 'numeric' })}</span>{' '}
                      <span className="text-[14.5px] font-semibold text-ink-soft sm:hidden">{dt(d.day, { weekday: 'short' })}</span>
                      <span className="hidden text-[15px] font-semibold text-ink-soft sm:inline">{dt(d.day, { weekday: 'long' })}</span>
                    </span>
                    <span className="flex flex-wrap gap-2 pt-0.5">
                      {d.tasks.map((t) => (
                        <Tag key={t.id} t={t} />
                      ))}
                      {!d.tasks.length && <span className="text-[15.5px] text-ink-soft">giorno libero</span>}
                    </span>
                    <span className="hidden pt-1 text-right text-[15px] font-semibold text-ink-soft sm:block">{d.min > 0 && hours(d.min)}</span>
                  </li>
                ))}
                {rest.length > 10 && (
                  <li className="border-b border-rule py-3">
                    <button onClick={() => setAll(!all)} aria-expanded={all} className="btn btn-sm">
                      {all ? 'Mostra solo i prossimi dieci' : `Mostra gli altri ${rest.length - 10} giorni`}
                    </button>
                  </li>
                )}
                <li className="grid grid-cols-[62px_minmax(0,1fr)] items-center gap-4 bg-green-soft px-0 py-4 sm:grid-cols-[150px_minmax(0,1fr)]">
                  <span className="pl-3 font-display text-2xl font-semibold">{dt(p.esame, { day: 'numeric' })}</span>
                  <span className="font-display text-xl font-semibold">Esame</span>
                </li>
              </ol>
            </section>
          )}
        </>
      )}
    </div>
  )
}

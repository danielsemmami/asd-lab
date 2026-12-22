import { Trash2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import { ExamDate, TaskList, leftText, useTodayPlan } from '../components/PlanToday'
import { buildPlan, type Task } from '../lib/piano'
import { chInk, chOnInk } from '../lib/palette'
import { useProgress } from '../lib/progress'

const dt = (day: string, o: Intl.DateTimeFormatOptions) => new Date(`${day}T12:00:00`).toLocaleDateString('it-IT', o)
const hours = (m: number) => (m < 60 ? `${m} minuti` : `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ''}`)

function Tag({ t }: { t: Task }) {
  const verb = { lezione: 'Lezione', esercizi: 'Esercizi', prova: 'Prova', carte: 'Carte', simulazione: 'Simulazione' }[t.kind]
  return (
    <span className="inline-flex items-center overflow-hidden rounded-lg border-2 border-ink text-[14px] font-bold" style={{ background: t.kind === 'simulazione' ? '#ffd60a' : '#fff' }}>
      {t.ch && (
        <span className="border-r-2 border-ink px-1.5 py-0.5" style={{ background: chInk(t.ch), color: chOnInk(t.ch) }}>
          {t.ch}
        </span>
      )}
      <span className="px-2 py-0.5">{verb}</span>
    </span>
  )
}

export default function Plan() {
  const { p, patch } = useProgress()
  const { left, tasks, day } = useTodayPlan()
  const [all, setAll] = useState(false)
  const plan = useMemo(() => buildPlan(p, p.esame, day), [p, day])
  const rest = plan.slice(1)
  const shown = all ? rest : rest.slice(0, 10)
  const avg = plan.length ? Math.round(plan.reduce((s, d) => s + d.min, 0) / plan.length) : 0
  const active = left !== null && left >= 0

  return (
    <div className="mx-auto max-w-5xl">
      <header className="grid grid-cols-1 items-end gap-x-10 gap-y-6 border-b-[3px] border-ink pb-8 lg:grid-cols-[minmax(0,1fr)_auto]">
        <div>
          <h1 className="font-display text-[clamp(36px,6.6vw,72px)] font-black leading-[0.92]" style={{ fontStretch: '118%' }}>
            {active ? leftText(left) : 'Piano d’esame'}
          </h1>
          <p className="mt-4 max-w-[56ch] text-[17.5px] text-ink-soft">
            {active
              ? `L’esame è ${dt(p.esame, { weekday: 'long', day: 'numeric', month: 'long' })}. ${left > 0 ? `Con questo ritmo sono circa ${hours(avg)} al giorno.` : ''}`
              : 'Scegli la data dell’esame. Lezioni, esercizi, prove e carte vengono divisi tra i giorni che restano, con le simulazioni verso la fine.'}{' '}
            {active && left > 0 && 'Se salti un giorno, quello che manca viene spostato sui giorni dopo.'}
          </p>
          {active && avg > 180 && <p className="mt-3 max-w-[56ch] font-semibold">È tanto. Se non ci sta tutto, parti dagli algoritmi segnati come importanti e dalle simulazioni.</p>}
        </div>
        <div className="flex flex-wrap items-end gap-3">
          <ExamDate key={p.esame} />
          {p.esame && (
            <button onClick={() => patch(() => ({ esame: '' }))} className="btn" aria-label="Togli la data">
              <Trash2 size={17} />
            </button>
          )}
        </div>
      </header>

      {active && left > 0 && (
        <>
          <section className="mt-9" aria-labelledby="oggi-p">
            <h2 id="oggi-p" className="mb-4 font-display text-3xl font-black">
              Oggi
            </h2>
            <TaskList tasks={tasks} />
          </section>
          {rest.length > 0 && (
            <section className="mt-12" aria-labelledby="poi">
              <h2 id="poi" className="font-display text-3xl font-black">
                Nei prossimi giorni
              </h2>
              <ol className="mt-4 border-t-2 border-ink">
                {shown.map((d) => (
                  <li key={d.day} className="grid grid-cols-[62px_minmax(0,1fr)] items-start gap-4 border-b border-rule py-3 sm:grid-cols-[150px_minmax(0,1fr)_90px]">
                    <span className="leading-tight">
                      <span className="block font-display text-2xl font-black sm:inline">{dt(d.day, { day: 'numeric' })}</span>{' '}
                      <span className="text-[14.5px] font-semibold text-ink-soft sm:hidden">{dt(d.day, { weekday: 'short' })}</span>
                      <span className="hidden text-[15px] font-semibold text-ink-soft sm:inline">{dt(d.day, { weekday: 'long' })}</span>
                    </span>
                    <span className="flex flex-wrap gap-2 pt-0.5">
                      {d.tasks.map((t) => (
                        <Tag key={t.id} t={t} />
                      ))}
                    </span>
                    <span className="hidden pt-1 text-right text-[15px] font-semibold text-ink-soft sm:block">{hours(d.min)}</span>
                  </li>
                ))}
                {rest.length > 10 && (
                  <li className="border-b border-rule py-3">
                    <button onClick={() => setAll(!all)} aria-expanded={all} className="btn btn-sm">
                      {all ? 'Mostra solo i prossimi dieci' : `Mostra gli altri ${rest.length - 10} giorni`}
                    </button>
                  </li>
                )}
                <li className="grid grid-cols-[62px_minmax(0,1fr)] items-center gap-4 bg-ink px-0 py-4 text-white sm:grid-cols-[150px_minmax(0,1fr)]">
                  <span className="pl-3 font-display text-2xl font-black">{dt(p.esame, { day: 'numeric' })}</span>
                  <span className="font-display text-xl font-black">Esame</span>
                </li>
              </ol>
            </section>
          )}
        </>
      )}
    </div>
  )
}

import { motion } from 'framer-motion'
import { CalendarDays, Check } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { buildPlan, taskById, taskDone } from '../lib/piano'
import { chInk, chOnInk } from '../lib/palette'
import { dayKey, useProgress } from '../lib/progress'
import { addDays, daysBetween } from '../lib/ripasso'

/** Fissa l'elenco di oggi alla prima apertura, così le cose fatte restano spuntate. */
export function useTodayPlan() {
  const { p, patch } = useProgress()
  const day = dayKey()
  const left = p.esame ? daysBetween(day, p.esame) : null
  const stale = !!p.esame && left !== null && left > 0 && (p.piano.day !== day || p.piano.esame !== p.esame)
  useEffect(() => {
    if (!stale) return
    patch((q) => ({ piano: { day, esame: q.esame, ids: buildPlan(q, q.esame, day)[0]?.tasks.map((t) => t.id) ?? [] } }))
  }, [stale, day, patch])
  const tasks = useMemo(() => (p.piano.day === day ? p.piano.ids.map((id) => ({ ...taskById(p, id, day), done: taskDone(p, id, day) })) : []), [p, day])
  return { left, tasks, day }
}

export const leftText = (n: number) => (n === 0 ? 'L’esame è oggi' : n === 1 ? 'L’esame è domani' : `Mancano ${n} giorni`)

export function ExamDate({ className = '' }: { className?: string }) {
  const { p, patch } = useProgress()
  const [v, setV] = useState(p.esame)
  const min = addDays(dayKey(), 1)
  const ok = /^\d{4}-\d{2}-\d{2}$/.test(v) && v >= min
  return (
    <form
      className={`flex flex-wrap items-end gap-3 ${className}`}
      onSubmit={(e) => {
        e.preventDefault()
        if (ok) patch(() => ({ esame: v }))
      }}
    >
      <label className="text-[15px] font-bold">
        Data dell’esame
        <input type="date" value={v} min={min} onChange={(e) => setV(e.target.value)} className="field mt-1 block !text-[17px]" required />
      </label>
      <button className="btn btn-ink" disabled={!ok || v === p.esame}>
        {p.esame ? 'Cambia data' : 'Prepara il piano'}
      </button>
    </form>
  )
}

export function TaskList({ tasks }: { tasks: ReturnType<typeof useTodayPlan>['tasks'] }) {
  return (
    <ul className="border-t-2 border-ink">
      {tasks.map((t) => (
        <li key={t.id} className="border-b border-rule">
          <Link to={t.to} className="group flex items-center gap-3.5 py-3 transition hover:bg-white">
            <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg border-2 border-ink" style={{ background: t.done ? '#1d1b4b' : '#fff', color: '#fff' }}>
              {t.done && (
                <motion.span initial={{ scale: 2 }} animate={{ scale: 1 }}>
                  <Check size={17} strokeWidth={3.5} aria-label="fatto" />
                </motion.span>
              )}
            </span>
            <span className={`min-w-0 flex-1 text-[17px] font-semibold leading-snug ${t.done ? 'text-lead line-through decoration-2' : ''}`}>
              {t.kind === 'lezione' ? `Studia ${t.text}` : t.text}
            </span>
            {t.ch && (
              <span className="hidden shrink-0 rounded-md border-2 border-ink px-1.5 text-[13.5px] font-bold sm:block" style={{ background: chInk(t.ch), color: chOnInk(t.ch) }}>
                cap. {t.ch}
              </span>
            )}
            <span className="w-14 shrink-0 text-right text-[14.5px] font-semibold text-ink-soft">{t.min} min</span>
          </Link>
        </li>
      ))}
    </ul>
  )
}

/** Fascia della pagina iniziale. */
export function PlanBand() {
  const { p } = useProgress()
  const { left, tasks } = useTodayPlan()
  if (!p.esame || left === null || left < 0)
    return (
      <section className="mt-12 grid grid-cols-1 items-center gap-6 rounded-2xl border-2 border-dashed border-ink px-5 py-6 sm:px-8 lg:grid-cols-[minmax(0,1fr)_auto]">
        <div>
          <h2 className="flex items-center gap-3 font-display text-2xl font-black sm:text-3xl">
            <CalendarDays size={28} className="shrink-0" /> Quando hai l’esame?
          </h2>
          <p className="mt-2 max-w-[56ch] text-[16.5px] text-ink-soft">Metti la data e il programma si divide nei giorni che restano: lezioni, esercizi, carte e simulazioni.</p>
        </div>
        <ExamDate />
      </section>
    )
  const ok = tasks.filter((t) => t.done).length
  return (
    <section className="mt-12 grid grid-cols-1 gap-x-12 gap-y-5 lg:grid-cols-[minmax(240px,0.8fr)_minmax(0,2fr)]" aria-labelledby="piano-oggi">
      <div>
        <h2 id="piano-oggi" className="font-display text-[clamp(28px,4vw,44px)] font-black leading-[0.98]" style={{ fontStretch: '118%' }}>
          {leftText(left)}
        </h2>
        <p className="mt-2 text-[16.5px] text-ink-soft">{left === 0 ? 'Un’occhiata alle carte e basta. In bocca al lupo.' : tasks.length && ok === tasks.length ? 'Per oggi hai finito.' : `Oggi ${ok} cose fatte su ${tasks.length}.`}</p>
        <Link to="/piano" className="btn mt-4">
          <CalendarDays size={17} /> Tutto il piano
        </Link>
      </div>
      {left > 0 && <TaskList tasks={tasks} />}
    </section>
  )
}

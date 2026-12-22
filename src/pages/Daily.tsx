import { AnimatePresence, motion } from 'framer-motion'
import { Check, ChevronLeft, ChevronRight, X } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ExerciseCard } from '../components/ExerciseCard'
import { Missions } from '../components/Missions'
import { ShareButton } from '../components/ShareButton'
import { chapters } from '../content/chapters'
import { mysteryKey } from '../lib/arena'
import { bus, celebrate } from '../lib/bus'
import { ARCHIVE_DAYS, DAILY_COUNT, dailyKey, dailyResults, dailySet, dailyStreak, dayDate } from '../lib/daily'
import { chInk, chOnInk } from '../lib/palette'
import { dayKey, useProgress } from '../lib/progress'

const fmtDay = (d: Date, o: Intl.DateTimeFormatOptions) => d.toLocaleDateString('it-IT', o)
const cap = (s: string) => s[0].toUpperCase() + s.slice(1)

/* ----------------------------------------------------------- calendario */
function Month({ day, onPick }: { day: string; onPick: (d: string) => void }) {
  const { p } = useProgress()
  const today = dayKey()
  const [shift, setShift] = useState(0)
  const base = dayDate(today)
  const first = new Date(base.getFullYear(), base.getMonth() + shift, 1, 12)
  const oldest = dayDate(today)
  oldest.setDate(oldest.getDate() - ARCHIVE_DAYS)
  const count = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate()
  const lead = (first.getDay() + 6) % 7
  const canBack = new Date(first.getFullYear(), first.getMonth(), 0, 12) >= oldest
  return (
    <section aria-label="Calendario delle sfide">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-xl font-black">{cap(fmtDay(first, { month: 'long', year: 'numeric' }))}</h2>
        <div className="flex gap-1">
          <button onClick={() => setShift(shift - 1)} disabled={!canBack} className="grid h-9 w-9 place-items-center rounded-lg hover:bg-paper-deep disabled:opacity-30" aria-label="Mese precedente">
            <ChevronLeft size={20} />
          </button>
          <button onClick={() => setShift(shift + 1)} disabled={shift >= 0} className="grid h-9 w-9 place-items-center rounded-lg hover:bg-paper-deep disabled:opacity-30" aria-label="Mese successivo">
            <ChevronRight size={20} />
          </button>
        </div>
      </div>
      <div className="mt-2 grid grid-cols-7 gap-1 text-center text-[12px] font-bold text-lead" aria-hidden>
        {['lu', 'ma', 'me', 'gi', 've', 'sa', 'do'].map((d) => (
          <span key={d}>{d}</span>
        ))}
      </div>
      <div className="mt-1 grid grid-cols-7 gap-1">
        {Array.from({ length: lead }, (_, i) => (
          <span key={`v${i}`} />
        ))}
        {Array.from({ length: count }, (_, i) => {
          const d = new Date(first.getFullYear(), first.getMonth(), i + 1, 12)
          const k = dayKey(d)
          const r = dailyResults(p, k)
          const done = r.length >= DAILY_COUNT
          const ok = r.filter(Boolean).length
          const off = k > today || d < oldest
          const onTime = (p.flags[dailyKey(k)] ?? 0) >= DAILY_COUNT
          return (
            <button
              key={k}
              disabled={off}
              onClick={() => onPick(k)}
              aria-current={k === day ? 'date' : undefined}
              aria-label={`${fmtDay(d, { day: 'numeric', month: 'long' })}${done ? `, completata con ${ok} su ${DAILY_COUNT}` : r.length ? `, ${r.length} esercizi fatti` : off ? '' : ', da fare'}`}
              className={`relative grid aspect-square place-items-center rounded-lg border-2 text-[14px] font-bold transition ${done ? (onTime ? 'border-ink bg-yellow' : 'border-ink bg-yellow-soft') : off ? 'border-transparent text-lead/50' : 'border-rule bg-white hover:border-ink'} ${k === day ? 'outline-3 outline-offset-1 outline-pink' : ''} ${k === today ? '!font-black underline decoration-2 underline-offset-2' : ''}`}
            >
              {i + 1}
              {r.length > 0 && (
                <span className="absolute inset-x-1 bottom-0.5 flex justify-center gap-[2px]" aria-hidden>
                  {r.map((x, j) => (
                    <span key={j} className={`h-1 w-1 rounded-full ${x ? 'bg-ink' : 'border border-ink'}`} />
                  ))}
                </span>
              )}
            </button>
          )
        })}
      </div>
      <p className="mt-3 text-[13px] leading-snug text-lead">Giallo pieno: fatta quel giorno. Giallo chiaro: recuperata dopo, non conta per la serie.</p>
    </section>
  )
}

/* ---------------------------------------------------------------- sfida */
function Challenge({ day, isToday }: { day: string; isToday: boolean }) {
  const { p, record, flag, patch } = useProgress()
  const set = useMemo(() => dailySet(day), [day])
  const results = dailyResults(p, day)
  const done = results.length
  const [idx, setIdx] = useState(done) // esercizio mostrato: resta sulla correzione finché non si va avanti
  const answered = done > idx
  const finished = idx >= DAILY_COUNT
  const ok = results.filter(Boolean).length

  const onResult = (good: boolean) => {
    if (answered) return
    const q = set[idx]
    // i recuperi valgono come un esercizio normale
    record(q.gen.id, good, (isToday ? 15 : 8) + q.gen.level * 5, q.gen.chapter)
    patch((s) => ({ daily: { ...s.daily, [day]: [...dailyResults(s, day), good ? 1 : 0] } }))
    if (isToday) flag(dailyKey(day))
    if (idx + 1 >= DAILY_COUNT && isToday) flag('dailyDone')
  }
  const next = () => {
    setIdx(idx + 1)
    if (idx + 1 >= DAILY_COUNT)
      window.setTimeout(() => {
        celebrate(null, 2)
        bus.emit({ type: 'sound', kind: 'win' })
      }, 250)
  }
  const streak = dailyStreak(p)
  const share = `ASD Lab, sfida del ${fmtDay(dayDate(day), { day: 'numeric', month: 'long' })}\n${results.map((x) => (x ? '■' : '□')).join('')}  ${ok}/${DAILY_COUNT}${isToday && streak > 1 ? `, ${streak} giorni di fila` : ''}`

  return (
    <div>
      <ol className="mb-5 grid grid-cols-6 gap-1.5 sm:gap-2" aria-label={`${done} esercizi su ${DAILY_COUNT}`}>
        {set.map((q, i) => {
          const r = results[i]
          const cur = i === idx
          return (
            <li key={i} className={`relative flex h-14 flex-col items-center justify-center overflow-hidden rounded-xl border-2 border-ink text-center transition-transform ${cur ? '-translate-y-1 shadow-[3px_4px_0_#1d1b4b]' : ''}`} style={r !== undefined || cur ? { background: r === 0 ? '#fff' : chInk(q.gen.chapter), color: r === 0 ? undefined : chOnInk(q.gen.chapter) } : { background: '#fff' }}>
              <span className="text-[12.5px] font-bold leading-tight max-sm:hidden">{chapters[q.gen.chapter - 1].short}</span>
              <span className="font-display text-lg font-black leading-none sm:hidden">{i + 1}</span>
              {r !== undefined && (
                <motion.span initial={{ scale: 2 }} animate={{ scale: 1 }}>
                  {r ? <Check size={16} strokeWidth={3.5} aria-label="giusto" /> : <X size={16} strokeWidth={3.5} className="text-red" aria-label="sbagliato" />}
                </motion.span>
              )}
            </li>
          )
        })}
      </ol>
      <AnimatePresence mode="wait">
        {!finished ? (
          <motion.div key={idx} initial={{ opacity: 0, x: 60 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -60 }} transition={{ type: 'spring', stiffness: 280, damping: 28 }}>
            <ExerciseCard ex={set[idx].ex} gen={set[idx].gen} index={idx + 1} onResult={onResult} onNext={answered ? next : undefined} />
          </motion.div>
        ) : (
          <motion.div key="end" initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="paper overflow-hidden" style={{ ['--shadow' as string]: '#ffd60a' }}>
            <div className="p-6 sm:p-8">
              <h2 className="font-display text-[clamp(30px,5vw,46px)] font-black leading-none">{ok === DAILY_COUNT ? 'Sei su sei' : `${ok} giuste su ${DAILY_COUNT}`}</h2>
              <p className="mt-3 max-w-[50ch] text-[17px] text-ink-soft">
                {isToday ? `${streak === 1 ? 'Primo giorno della serie.' : `Sono ${streak} giorni di fila.`} La prossima sfida arriva a mezzanotte.` : 'Sfida recuperata.'}
              </p>
              {ok < DAILY_COUNT && (
                <ul className="mt-4 flex flex-wrap gap-2">
                  {set.map((q, i) =>
                    results[i] === 0 ? (
                      <li key={i}>
                        <Link to={`/esercizi?tipo=${q.gen.id}`} className="btn btn-sm !whitespace-normal text-left">
                          Ripassa: {q.gen.name}
                        </Link>
                      </li>
                    ) : null,
                  )}
                </ul>
              )}
              <div className="mt-6 flex flex-wrap gap-3">
                {isToday && !p.flags[mysteryKey(day)] && (
                  <Link to="/arena/mistero" className="btn btn-ink">
                    Algoritmo misterioso di oggi
                  </Link>
                )}
                <ShareButton text={share} />
                <Link to="/arena" className="btn">
                  Vai all’arena
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default function Daily() {
  const [sp, setSp] = useSearchParams()
  const { p } = useProgress()
  const today = dayKey()
  const q = sp.get('giorno') ?? today
  const min = dayDate(today)
  min.setDate(min.getDate() - ARCHIVE_DAYS)
  const valid = /^\d{4}-\d{2}-\d{2}$/.test(q) && !Number.isNaN(dayDate(q).getTime()) && q <= today && dayDate(q) >= min
  const day = valid ? q : today
  const isToday = day === today
  const d = dayDate(day)
  const streak = dailyStreak(p)
  // se la pagina resta aperta oltre la mezzanotte, si passa alla sfida nuova al ritorno
  const [, tick] = useState(0)
  useEffect(() => {
    const h = () => tick((x) => x + 1)
    document.addEventListener('visibilitychange', h)
    return () => document.removeEventListener('visibilitychange', h)
  }, [])

  return (
    <div>
      <header className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
        <div>
          <h1 className="font-display text-[clamp(36px,6.4vw,70px)] font-black leading-[0.9]" style={{ fontStretch: '120%' }}>
            {isToday ? 'Sfida del giorno' : cap(fmtDay(d, { day: 'numeric', month: 'long' }))}
          </h1>
          <p className="mt-3 max-w-[54ch] text-[17px] text-ink-soft">
            {isToday ? `${cap(fmtDay(d, { weekday: 'long', day: 'numeric', month: 'long' }))}. Sei esercizi da sei capitoli diversi, gli stessi per tutti.` : 'Una sfida dell’archivio. '}
            {!isToday && (
              <button onClick={() => setSp({})} className="font-bold text-ink underline decoration-pink decoration-2 underline-offset-4">
                Torna a quella di oggi
              </button>
            )}
          </p>
        </div>
        <p className="font-display text-[22px] font-black">
          <motion.span key={streak} initial={{ scale: 1.5 }} animate={{ scale: 1 }} className="mr-2 inline-block text-[56px] leading-none" style={{ fontStretch: '130%' }}>
            {streak}
          </motion.span>
          {streak === 1 ? 'giorno di fila' : 'giorni di fila'}
        </p>
      </header>
      <div className="mt-7 grid grid-cols-1 gap-8 xl:grid-cols-[minmax(0,1fr)_330px]">
        <Challenge key={day} day={day} isToday={isToday} />
        <aside className="flex flex-col gap-7 max-xl:grid max-xl:gap-8 md:max-xl:grid-cols-2">
          <Month day={day} onPick={(k) => setSp(k === today ? {} : { giorno: k })} />
          <section aria-labelledby="missioni">
            <h2 id="missioni" className="font-display text-xl font-black">
              Missioni di oggi
            </h2>
            <Missions className="mt-1" />
          </section>
        </aside>
      </div>
    </div>
  )
}

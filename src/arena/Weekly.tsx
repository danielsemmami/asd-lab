import { AnimatePresence, motion } from 'framer-motion'
import { Clock, Heart, ListChecks, Play, RotateCcw } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ExerciseCard } from '../components/ExerciseCard'
import { FormatArt } from '../components/FormatArt'
import { Lives, TimeBar, mmss } from '../components/GameKit'
import { ShareButton } from '../components/ShareButton'
import { WEEK_COUNT, daysLeftInWeek, weekKey, weekSet, weekTheme } from '../lib/arena'
import { bus, celebrate } from '../lib/bus'
import { chInk } from '../lib/palette'
import { useProgress } from '../lib/progress'
import { useClock } from '../lib/useClock'

export function Weekly() {
  const { p, record, setBest, flag, played, addXp } = useProgress()
  const [key] = useState(() => weekKey())
  const theme = weekTheme(key)
  const set = useMemo(() => weekSet(key), [key])
  const [phase, setPhase] = useState<'intro' | 'play' | 'over'>('intro')
  const [run, setRun] = useState(0)
  const [i, setI] = useState(0)
  const [res, setRes] = useState<boolean[]>([])
  const [answered, setAnswered] = useState(false)
  const [first, setFirst] = useState(false)
  const end = useRef<HTMLDivElement>(null)
  const clock = useClock(phase === 'play' && !answered, run)
  const total = theme.minutes * 60
  const left = Math.max(0, total - clock.t)
  const lives = theme.lives - res.filter((x) => !x).length
  const ok = res.filter(Boolean).length
  const bestKey = `settimana:${key}`
  const passed = (p.flags[bestKey] ?? 0) > 0
  const days = daysLeftInWeek()

  const start = () => {
    setI(0)
    setRes([])
    setAnswered(false)
    setRun((r) => r + 1)
    setPhase('play')
  }
  const onResult = (good: boolean) => {
    if (answered) return
    setAnswered(true)
    record(set[i].gen.id, good, 12 + set[i].gen.level * 6, set[i].gen.chapter)
    setRes((r) => [...r, good])
  }
  const finish = () => {
    setPhase('over')
    setBest(bestKey, ok)
    played('settimana')
    if (lives > 0 && res.length === WEEK_COUNT) {
      setFirst(!passed)
      if (!passed) {
        flag(bestKey)
        flag('settimane')
        addXp(120)
      }
      window.setTimeout(() => {
        celebrate(end.current, 2)
        bus.emit({ type: 'sound', kind: 'win' })
      }, 200)
    }
  }
  const next = () => {
    if (lives <= 0 || i + 1 >= WEEK_COUNT) finish()
    else {
      setI(i + 1)
      setAnswered(false)
    }
  }
  useEffect(() => {
    if (phase === 'play' && !answered && left <= 0) finish()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [left, phase, answered])

  if (phase === 'intro')
    return (
      <div className="paper grid grid-cols-1 overflow-hidden lg:grid-cols-2" style={{ ['--shadow' as string]: '#1d1b4b' }}>
        <div className="relative aspect-[9/5] overflow-hidden border-ink max-lg:border-b-2 lg:order-last lg:aspect-auto lg:min-h-[400px] lg:border-l-2" style={{ background: theme.ink }} aria-hidden>
          <FormatArt id="settimana" play />
        </div>
        <div className="p-6 sm:p-8">
          <h1 className="font-display text-[clamp(30px,6vw,50px)] font-black leading-[0.95]" style={{ fontStretch: '118%' }}>
            {theme.name}
          </h1>
          <p className="mt-3 max-w-[56ch] text-[17px] text-ink-soft">
            {theme.desc} Dieci esercizi, gli stessi per tutti fino a domenica. Puoi riprovare quante volte vuoi.
          </p>
          <ul className="mt-5 flex flex-wrap gap-x-7 gap-y-2 text-[16px] font-bold">
            <li className="flex items-center gap-2">
              <ListChecks size={19} /> {WEEK_COUNT} esercizi
            </li>
            <li className="flex items-center gap-2">
              <Clock size={19} /> {theme.minutes} minuti, che si fermano mentre leggi le spiegazioni
            </li>
            <li className="flex items-center gap-2">
              <Heart size={19} /> {theme.lives - 1 === 1 ? 'un errore ammesso' : `${theme.lives - 1} errori ammessi`}
            </li>
          </ul>
          <div className="mt-6 flex flex-wrap items-center gap-4">
            <button autoFocus onClick={start} className="btn btn-ink !px-7 !py-3 text-lg">
              <Play size={18} /> {p.best[bestKey] !== undefined ? 'Riprova' : 'Accetta la sfida'}
            </button>
            <span className="font-semibold text-ink-soft">
              {passed ? 'Già superata.' : p.best[bestKey] !== undefined ? `Finora ${p.best[bestKey]} su ${WEEK_COUNT}.` : ''} {days === 1 ? 'Ultimo giorno.' : `Restano ${days} giorni.`}
            </span>
          </div>
        </div>
      </div>
    )

  const cells = (
    <ol className="flex gap-1.5" aria-label={`${ok} giuste su ${WEEK_COUNT}`}>
      {set.map((q, k) => (
        <li key={k} className={`h-6 flex-1 rounded-md border-2 border-ink ${res[k] === false ? 'hatch text-red' : ''}`} style={{ backgroundColor: res[k] ? chInk(q.gen.chapter) : phase === 'play' && k === i ? '#ffd60a' : '#fff' }}>
          <span className="sr-only">{res[k] === undefined ? 'da fare' : res[k] ? 'giusto' : 'sbagliato'}</span>
        </li>
      ))}
    </ol>
  )

  if (phase === 'over') {
    const win = lives > 0 && res.length === WEEK_COUNT
    const share = `ASD Lab, ${theme.name}\n${res.map((x) => (x ? '■' : '□')).join('').padEnd(WEEK_COUNT, '□')}  ${ok}/${WEEK_COUNT} in ${mmss(clock.t)}`
    return (
      <div ref={end} className="paper p-6 sm:p-8" style={{ ['--shadow' as string]: theme.ink }}>
        <h1 className="font-display text-[clamp(32px,7vw,54px)] font-black leading-none" style={{ fontStretch: '118%' }}>
          {win ? 'Settimana superata' : left <= 0 ? 'Tempo scaduto' : 'Errori finiti'}
        </h1>
        <p className="mt-3 text-lg text-ink-soft">
          {ok} giuste su {WEEK_COUNT} in {mmss(clock.t)}. {win ? (first ? 'Hai preso 120 XP in più.' : '') : 'Gli esercizi restano questi fino a domenica: ripassa quelli sbagliati e riprova.'}
        </p>
        <div className="mt-5">{cells}</div>
        {res.some((x) => !x) && (
          <ul className="mt-5 flex flex-wrap gap-2">
            {set.map((q, k) =>
              res[k] === false ? (
                <li key={k}>
                  <Link to={`/esercizi?tipo=${q.gen.id}`} className="btn btn-sm">
                    Ripassa: {q.gen.name}
                  </Link>
                </li>
              ) : null,
            )}
          </ul>
        )}
        <div className="mt-6 flex flex-wrap gap-3">
          <button autoFocus onClick={start} className="btn btn-ink">
            <RotateCcw size={16} /> Riprova
          </button>
          <ShareButton text={share} />
          <Link to="/arena" className="btn">
            Torna all’arena
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div>
      <div className="mb-5">
        <div className="mb-3 flex flex-wrap items-center gap-4">
          <h1 className="font-display text-2xl font-black">{theme.name}</h1>
          <TimeBar left={left} total={total} ink={theme.ink} />
          <Lives left={Math.max(0, lives)} total={theme.lives} />
        </div>
        {cells}
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={`${run}-${i}`} initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -50 }} transition={{ duration: 0.2 }}>
          <ExerciseCard ex={set[i].ex} gen={set[i].gen} index={i + 1} onResult={onResult} onNext={answered ? next : undefined} />
        </motion.div>
      </AnimatePresence>
    </div>
  )
}

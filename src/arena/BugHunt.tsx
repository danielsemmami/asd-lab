import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Bug as BugIcon, Check, Search, X } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { FormatArt } from '../components/FormatArt'
import { GameOver, Intro, Lives } from '../components/GameKit'
import { Md } from '../components/Md'
import { BUGS, type Bug } from '../content/bugs'
import { algoById } from '../content/chapters'
import { codeOf } from '../content/puzzles'
import { bus, celebrate } from '../lib/bus'
import { chInk, chVars } from '../lib/palette'
import { useProgress } from '../lib/progress'
import { makeRng } from '../lib/rng'

const ROUNDS = 8
const LIVES = 3
const RED = '#dc2434'
const AREAS: { id: string; name: string; ch: number[] }[] = [
  { id: 'tutto', name: 'Tutto il programma', ch: [] },
  { id: 'ordine', name: 'Ricerca e ordinamento', ch: [2, 3] },
  { id: 'strutture', name: 'Alberi, hash, heap', ch: [5, 6, 7, 8, 9] },
  { id: 'tecniche', name: 'Tecniche', ch: [10] },
  { id: 'grafi', name: 'Grafi', ch: [12, 13, 14] },
]
interface Round {
  bug: Bug
  lines: string[]
  at: number // riga sbagliata
  options: string[] // correzioni, solo il frammento
}

function buildRounds(area: string): Round[] {
  const r = makeRng()
  const chs = AREAS.find((a) => a.id === area)!.ch
  const pool = BUGS.filter((b) => !chs.length || chs.includes(algoById[b.algo].chapter))
  // prima algoritmi tutti diversi, poi si ripete
  const seen = new Set<string>()
  const first: Bug[] = []
  const rest: Bug[] = []
  for (const b of r.shuffle(pool)) (seen.has(b.algo) ? rest : first).push(b) && seen.add(b.algo)
  return [...first, ...rest].slice(0, ROUNDS).map((bug) => {
    const lines = codeOf(bug.algo)
    const at = lines.findIndex((l) => l.includes(bug.ok))
    return { bug, at, lines: lines.map((l, i) => (i === at ? l.replace(bug.ok, bug.ko) : l)), options: r.shuffle([bug.ok, ...bug.alt]) }
  })
}

export function BugHunt() {
  const { record, flag } = useProgress()
  const [area, setArea] = useState('tutto')
  const [phase, setPhase] = useState<'intro' | 'play' | 'over'>('intro')
  const [rounds, setRounds] = useState<Round[]>([])
  const [i, setI] = useState(0)
  const [step, setStep] = useState<'find' | 'fix' | 'done'>('find')
  const [wrongLines, setWrongLines] = useState<number[]>([])
  const [wrongFix, setWrongFix] = useState<string[]>([])
  const [lives, setLives] = useState(LIVES)
  const [score, setScore] = useState(0)
  const [solved, setSolved] = useState(0)
  const [shake, setShake] = useState(0)

  const start = useCallback(() => {
    setRounds(buildRounds(area))
    setI(0)
    setStep('find')
    setWrongLines([])
    setWrongFix([])
    setLives(LIVES)
    setScore(0)
    setSolved(0)
    setPhase('play')
  }, [area])

  const round = rounds[i]
  const algo = round ? algoById[round.bug.algo] : null
  const clean = wrongLines.length === 0 && wrongFix.length === 0

  const miss = () => {
    setLives((l) => l - 1)
    setShake((s) => s + 1)
    bus.emit({ type: 'sound', kind: 'ko' })
  }
  const pickLine = (k: number) => {
    if (step !== 'find' || lives <= 0 || wrongLines.includes(k)) return
    if (k === round.at) {
      setStep('fix')
      setScore((s) => s + (wrongLines.length ? 5 : 10))
      bus.emit({ type: 'sound', kind: 'pop' })
    } else {
      setWrongLines((w) => [...w, k])
      miss()
    }
  }
  const pickFix = (o: string, el: Element) => {
    if (step !== 'fix' || lives <= 0 || wrongFix.includes(o)) return
    if (o === round.bug.ok) {
      setStep('done')
      setScore((s) => s + (wrongFix.length ? 5 : 10) + (clean ? 5 : 0))
      setSolved((s) => s + 1)
      record(`bug:${round.bug.algo}`, clean, 12, algo!.chapter)
      celebrate(el, 0.7)
    } else {
      setWrongFix((w) => [...w, o])
      miss()
    }
  }
  const dead = lives <= 0
  useEffect(() => {
    if (phase === 'over' && lives === LIVES && solved === ROUNDS) flag('bugPerfect')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase])
  const next = () => {
    if (dead || i + 1 >= rounds.length) {
      setPhase('over')
      return
    }
    setI(i + 1)
    setStep('find')
    setWrongLines([])
    setWrongFix([])
  }

  if (phase === 'intro')
    return (
      <Intro title="Caccia al bug" ink={RED} art={<FormatArt id="bug" play />} onStart={start} cta="Inizia la caccia">
        <p>Otto pseudocodici del corso, ognuno con una riga sbagliata. Tocca la riga, poi scegli come correggerla. Hai tre vite: ogni riga sbagliata ne costa una.</p>
        <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Argomento">
          {AREAS.map((a) => (
            <button key={a.id} className="chip" aria-pressed={area === a.id} onClick={() => setArea(a.id)}>
              {a.name}
            </button>
          ))}
        </div>
      </Intro>
    )
  if (phase === 'over')
    return <GameOver game="bug" score={score} unit="punti" ink={RED} onAgain={() => setPhase('intro')} detail={`${solved} bug corretti su ${rounds.length}, ${Math.max(0, lives)} vite rimaste.`} again="Nuova caccia" xp={0} />

  const reveal = step !== 'find' || dead
  return (
    <div style={chVars(algo!.chapter)}>
      <div className="mb-4 flex flex-wrap items-center gap-x-5 gap-y-2">
        <ol className="flex flex-1 gap-1.5" aria-label={`Bug ${i + 1} di ${rounds.length}`}>
          {rounds.map((r, k) => (
            <li key={k} className="h-4 min-w-4 flex-1 rounded-full border-2 border-ink transition-colors" style={{ background: k < i || (k === i && step === 'done') ? chInk(algoById[r.bug.algo].chapter) : k === i ? '#ffd60a' : '#fff' }} />
          ))}
        </ol>
        <Lives left={Math.max(0, lives)} total={LIVES} />
        <motion.span key={score} initial={{ scale: 1.35 }} animate={{ scale: 1 }} className="font-display text-2xl font-black" aria-label={`Punti ${score}`}>
          {score}
        </motion.span>
      </div>

      <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-1">
        <h1 className="font-display text-3xl font-black">{algo!.name}</h1>
        <p className="flex items-center gap-1.5 font-bold" aria-live="polite">
          {dead ? (
            <>
              <BugIcon size={18} /> Vite finite: ecco dov’era
            </>
          ) : step === 'find' ? (
            <>
              <Search size={18} /> Quale riga è sbagliata?
            </>
          ) : step === 'fix' ? (
            'Trovata. Come dovrebbe essere?'
          ) : (
            <>
              <Check size={18} /> Corretto
            </>
          )}
        </p>
      </div>

      <motion.div key={`s${shake}`} className={shake ? 'shake' : ''}>
        <ol key={i} className="mt-3 overflow-x-auto rounded-2xl border-2 border-ink bg-ink py-3 text-white shadow-[5px_5px_0_var(--accent)]" aria-label="Pseudocodice con un errore">
          {round.lines.map((l, k) => {
            const isBug = reveal && k === round.at
            const isWrong = wrongLines.includes(k)
            const fixed = isBug && step === 'done'
            const ind = l.length - l.trimStart().length
            return (
              <li key={k} className="min-w-fit">
                <button
                  disabled={step !== 'find' || dead || isWrong}
                  onClick={() => pickLine(k)}
                  className={`group/l flex w-full items-baseline gap-3 px-3 py-[5px] text-left font-mono text-[14px] leading-snug whitespace-pre transition-colors sm:text-[15px] ${step === 'find' && !dead && !isWrong ? 'hover:bg-white/15 focus-visible:bg-white/15' : ''} ${isWrong ? 'text-white/40' : ''}`}
                >
                  <span className={`w-6 shrink-0 select-none text-right text-[12px] ${isBug ? 'text-yellow' : 'text-white/45'}`} aria-hidden>
                    {isWrong ? '×' : k + 1}
                  </span>
                  <span>
                    {' '.repeat(ind)}
                    {isBug ? (
                      <motion.span initial={{ backgroundColor: '#ffd60a' }} animate={{ backgroundColor: fixed ? '#c8f1dc' : '#ffd3d6' }} className="rounded-md px-1.5 py-0.5 font-bold text-ink">
                        {(fixed || dead ? l.replace(round.bug.ko, round.bug.ok) : l).trimStart()}
                      </motion.span>
                    ) : (
                      l.trimStart()
                    )}
                    {isWrong && <span className="ml-3 rounded bg-white/15 px-1.5 text-[12px] font-bold text-white">questa va bene</span>}
                  </span>
                </button>
              </li>
            )
          })}
        </ol>
      </motion.div>

      <AnimatePresence mode="wait">
        {step === 'fix' && !dead && (
          <motion.div key="fix" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-5 grid grid-cols-1 gap-2.5" role="group" aria-label="Correzioni possibili">
            {round.options.map((o) => {
              const bad = wrongFix.includes(o)
              return (
                <button key={o} disabled={bad} onClick={(e) => pickFix(o, e.currentTarget)} className={`btn !justify-start !whitespace-normal text-left font-mono text-[15px] ${bad ? '!bg-red-soft line-through' : ''}`}>
                  {bad && <X size={16} className="shrink-0" />} {o}
                </button>
              )
            })}
          </motion.div>
        )}
        {(step === 'done' || dead) && (
          <motion.div key="why" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className={`mt-5 rounded-2xl border-2 border-ink p-5 ${dead ? 'bg-yellow-soft' : 'bg-green-soft'}`}>
            <p className="font-mono text-[14px] font-semibold">
              <del className="decoration-red decoration-2">{round.bug.ko}</del>
            </p>
            <p className="font-mono text-[15px] font-black">{round.bug.ok}</p>
            <Md text={round.bug.why} className="mt-2 text-[16px]" />
            <div className="mt-4 flex flex-wrap gap-2">
              <button autoFocus onClick={next} className="btn btn-ink">
                {dead ? 'Vedi il risultato' : i + 1 >= rounds.length ? 'Chiudi la caccia' : 'Prossimo bug'} <ArrowRight size={17} />
              </button>
              <Link to={`/algoritmo/${round.bug.algo}?vista=guarda`} className="btn">
                Guardalo funzionare
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

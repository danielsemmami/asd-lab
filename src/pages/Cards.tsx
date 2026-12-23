import { Testata } from '../components/Testata'
import { AnimatePresence, motion, useMotionValue, useTransform, type PanInfo } from 'framer-motion'
import { ArrowLeft, BookOpen, Layers, RotateCcw } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Md } from '../components/Md'
import { corso } from '../corsi/attivo'
import { bus, celebrate } from '../lib/bus'
import { chInk, chOnInk, chSoft, chVars } from '../lib/palette'
import { dayKey, useProgress } from '../lib/progress'
import { carteDelCorso, KNOWN, addDays, dueCards, grade, known, newCards, session, type Card, type Grade } from '../lib/ripasso'

export default function Cards() {
  const [sp, setSp] = useSearchParams()
  const cap = Number(sp.get('cap')) || undefined
  const today = sp.get('oggi') !== null
  const [run, setRun] = useState(0)
  if (cap || today) return <Session key={`${cap ?? 'oggi'}-${run}`} ch={cap} onAgain={() => setRun((r) => r + 1)} onClose={() => setSp({})} />
  return <Decks />
}

/* --------------------------------------------------------------- i mazzi */
function Decks() {
  const { p } = useProgress()
  const day = dayKey()
  const due = dueCards(p, day).length
  const k = known(p)
  return (
    <div>
      <header className="grid grid-cols-1 items-end gap-6 md:grid-cols-[minmax(0,1fr)_auto]">
        <div>
          <Testata titolo="Carte" oggetto="carte" frasi={['Rispondi ad alta voce prima di girare la carta. Vale il doppio.', 'Cinque carte al giorno battono cinquanta la sera prima.', 'Se una carta torna spesso, riscrivila con parole tue.']}>
        Ci sono {carteDelCorso().length} domande brevi da ripassare quando hai cinque minuti. Quelle che sai tornano dopo qualche giorno e poi dopo qualche settimana, mentre quelle che non ricordi tornano subito.{k > 0 && ` Ne sai già ${k}.`}
      </Testata>
        </div>
        <Link to="/carte?oggi=1" className="btn btn-ink !px-6 !py-3 text-[17px]">
          <Layers size={19} /> {due ? `Ripassa oggi, ${due} da rivedere` : 'Ripasso di oggi'}
        </Link>
      </header>
      <ul className="mt-10 grid grid-cols-2 gap-x-5 gap-y-9 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
        {corso.chapters.map((c) => {
          const all = carteDelCorso().filter((x) => x.ch === c.n)
          const ok = known(p, c.n)
          const d = dueCards(p, day, c.n).length
          const fresh = newCards(p, c.n).length
          return (
            <li key={c.n}>
              <Link to={`/carte?cap=${c.n}`} className="group block" aria-label={`Mazzo ${c.title}, ${ok} carte imparate su ${all.length}`}>
                <span className="relative block aspect-[5/6] [container-type:inline-size]">
                  {[2, 1].map((i) => (
                    <span key={i} className="absolute inset-0 rounded-2xl border-[1.5px] border-line bg-white transition-transform duration-200 group-hover:[transform:var(--open)]" style={{ transform: `translate(${i * 4}px, ${i * 4}px)`, ['--open' as string]: `translate(${i * 9}px, ${i * 5}px) rotate(${i * 4}deg)` }} />
                  ))}
                  <span className="absolute inset-0 flex flex-col justify-between overflow-hidden rounded-2xl border-[1.5px] border-line p-3.5 transition-transform duration-200 group-hover:-translate-x-1 group-hover:-rotate-2 sm:p-4" style={{ background: chInk(c.n), color: chOnInk(c.n) }}>
                    <span className="font-display text-[clamp(14px,10.6cqw,23px)] font-semibold leading-[1.12]">{c.short}</span>
                    <span>
                      <span className="flex gap-[3px]" aria-hidden>
                        {all.map((x) => (
                          <span key={x.id} className="h-3.5 flex-1 rounded-[3px] border-[1.5px] border-line" style={{ background: (p.carte[x.id]?.b ?? 0) >= KNOWN ? 'var(--color-ink)' : p.carte[x.id] ? 'var(--color-yellow)' : '#fff' }} />
                        ))}
                      </span>
                      <span className="mt-1.5 block text-[14px] font-semibold leading-snug">{d ? `${d} da ripassare` : fresh === all.length ? `${all.length} carte nuove` : ok === all.length ? 'Tutte imparate' : `${ok} su ${all.length} imparate`}</span>
                    </span>
                  </span>
                </span>
              </Link>
            </li>
          )
        })}
      </ul>
      <p className="mt-10 flex flex-wrap gap-x-6 gap-y-2 text-[15px] text-ink-soft">
        {[
          ['var(--color-ink)', 'imparata'],
          ['var(--color-yellow)', 'in ripasso'],
          ['#fff', 'mai vista'],
        ].map(([c, t]) => (
          <span key={t} className="inline-flex items-center gap-2">
            <span className="h-3.5 w-5 rounded-[3px] border-[1.5px] border-line" style={{ background: c }} /> {t}
          </span>
        ))}
      </p>
    </div>
  )
}

/* -------------------------------------------------------------- la seduta */
const GRADES: { g: Grade; label: string; key: string; bg: string; fg: string }[] = [
  { g: 0, label: 'Non la sapevo', key: '1', bg: 'var(--color-red)', fg: '#fff' },
  { g: 1, label: 'Così così', key: '2', bg: 'var(--color-yellow)', fg: 'var(--color-ink)' },
  { g: 2, label: 'La sapevo', key: '3', bg: 'var(--color-green)', fg: 'var(--color-ink)' },
]

function Session({ ch, onAgain, onClose }: { ch?: number; onAgain: () => void; onClose: () => void }) {
  const { p, patch, addXp, played } = useProgress()
  const [day] = useState(dayKey)
  const [first] = useState(() => session(p, day, ch))
  const [queue, setQueue] = useState<Card[]>(first)
  const [done, setDone] = useState<Record<string, Grade>>({}) // primo voto di ogni carta
  const [flip, setFlip] = useState(false)
  const [out, setOut] = useState<Grade>(2) // verso di uscita
  const [turn, setTurn] = useState(0)
  const cur = queue[0]
  const end = useRef<HTMLDivElement>(null)

  const vote = useCallback(
    (g: Grade) => {
      if (!cur || !flip) return
      setOut(g)
      setFlip(false)
      setTurn((t) => t + 1)
      if (done[cur.id] === undefined) {
        // conta il primo voto; una carta sbagliata si rivede finché non riesce, ma resta da ripassare domani
        setDone({ ...done, [cur.id]: g })
        patch((q) => {
          const c = grade(q.carte[cur.id], g, day, q.esame)
          return { carte: { ...q.carte, [cur.id]: g === 0 ? { ...c, due: addDays(day, 1) } : c } }
        })
        addXp(g === 2 ? 4 : 2)
        played('carta')
      }
      const rest = queue.slice(1)
      setQueue(g === 0 ? [...rest, cur] : rest)
      bus.emit({ type: 'sound', kind: g ? 'ok' : 'pop' })
      if (g !== 0 && rest.length === 0) window.setTimeout(() => celebrate(end.current, 1.2), 250)
    },
    [cur, flip, done, queue, patch, addXp, played, day],
  )

  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest('input,textarea')) return
      if (e.key === ' ' || e.key === 'Enter') {
        if ((e.target as HTMLElement).closest('a,button:not([data-carta])')) return
        e.preventDefault()
        setFlip((f) => !f)
      }
      const g = GRADES.find((x) => x.key === e.key)
      if (g) vote(g.g)
    }
    window.addEventListener('keydown', on)
    return () => window.removeEventListener('keydown', on)
  }, [vote])

  const seen = Object.keys(done).length
  const title = ch ? corso.chapters[ch - 1].short : 'Ripasso di oggi'

  if (!cur) {
    const good = Object.values(done).filter((g) => g === 2).length
    const back = Object.keys(done).filter((id) => p.carte[id]?.due === addDays(day, 1)).length
    return (
      <div ref={end} className="paper mx-auto max-w-2xl p-6 text-center sm:p-10" style={ch ? chVars(ch) : { }}>
        <h1 className="font-display text-[clamp(30px,6vw,46px)] font-semibold leading-tight">Mazzo finito</h1>
        <p className="mt-3 text-[18px]">
          {good} {good === 1 ? 'carta saputa' : 'carte sapute'} al primo colpo su {seen}. {back === 0 ? 'Domani non ne torna nessuna.' : back === 1 ? 'Una torna domani.' : `${back} tornano domani.`}
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <button autoFocus onClick={onAgain} className="btn btn-ink">
            <RotateCcw size={17} /> Un altro giro
          </button>
          <button onClick={onClose} className="btn">
            <Layers size={17} /> Tutti i mazzi
          </button>
          {ch && (
            <Link to={`/studia/${ch}`} className="btn">
              <BookOpen size={17} /> Lezione
            </Link>
          )}
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto flex max-w-2xl flex-col" style={chVars(cur.ch)}>
      <div className="flex items-center gap-3">
        <button onClick={onClose} aria-label="Torna ai mazzi" className="btn btn-sm">
          <ArrowLeft size={18} />
        </button>
        <h1 className="min-w-0 truncate font-display text-xl font-semibold">{title}</h1>
        <span className="ml-auto shrink-0 text-[15px] font-semibold tabular-nums text-ink-soft">
          {Math.min(seen + 1, first.length)} di {first.length}
        </span>
      </div>
      <div className="mt-3 h-3 overflow-hidden rounded-full border-[1.5px] border-line bg-white" role="progressbar" aria-label="Avanzamento" aria-valuenow={first.length - queue.length} aria-valuemin={0} aria-valuemax={first.length}>
        <motion.div className="h-full" style={{ background: 'var(--accent)' }} initial={false} animate={{ width: `${((first.length - queue.length) / first.length) * 100}%` }} />
      </div>
      <div className="relative mt-6 h-[min(54dvh,460px)] min-h-[330px]">
        {/* le prossime, sotto */}
        {[2, 1].map((i) => queue.length > i && <span key={i} aria-hidden className="absolute inset-0 rounded-3xl border-[1.5px] border-line" style={{ background: chSoft(queue[i].ch), transform: `translateY(${i * 9}px) scale(${1 - i * 0.03})` }} />)}
        <AnimatePresence initial={false} custom={out}>
          <FlipCard key={`${cur.id}-${turn}`} c={cur} flip={flip} onFlip={() => setFlip((f) => !f)} onSwipe={vote} />
        </AnimatePresence>
      </div>
      <div className="mt-9 grid min-h-[58px] grid-cols-3 gap-2.5 sm:gap-4">
        {flip ? (
          GRADES.map((x) => (
            <button key={x.g} onClick={() => vote(x.g)} className="btn !whitespace-normal !px-2 text-[15px] leading-tight sm:text-[16px]" style={{ ['--btn-bg' as string]: x.bg, ['--btn-fg' as string]: x.fg }}>
              {x.label} <span className="kbd !text-ink max-lg:hidden">{x.key}</span>
            </button>
          ))
        ) : (
          <button onClick={() => setFlip(true)} className="btn btn-ink col-span-3 text-[17px]">
            Gira la carta
          </button>
        )}
      </div>
      <p className="mt-4 text-center text-[15px] text-ink-soft">{flip ? 'Puoi anche trascinarla, a destra se la sapevi e a sinistra se no.' : 'Prova prima a rispondere da te, anche a voce.'}</p>
    </div>
  )
}

function FlipCard({ c, flip, onFlip, onSwipe }: { c: Card; flip: boolean; onFlip: () => void; onSwipe: (g: Grade) => void }) {
  const x = useMotionValue(0)
  const rotate = useTransform(x, [-220, 220], [-12, 12])
  const yes = useTransform(x, [30, 120], [0, 1])
  const no = useTransform(x, [-120, -30], [1, 0])
  const moved = useRef(false)
  const end = (_: unknown, i: PanInfo) => {
    if (i.offset.x > 100 || i.velocity.x > 600) onSwipe(2)
    else if (i.offset.x < -100 || i.velocity.x < -600) onSwipe(0)
    window.setTimeout(() => (moved.current = false), 60)
  }
  return (
    <motion.div
      className="absolute inset-0 [perspective:1400px]"
      style={{ x, rotate }}
      drag={flip ? 'x' : false}
      dragSnapToOrigin
      dragElastic={0.7}
      onDragStart={() => (moved.current = true)}
      onDragEnd={end}
      variants={{ exit: (g: Grade) => ({ x: g === 2 ? 520 : g === 0 ? -520 : 0, y: g === 1 ? -360 : 0, opacity: 0, transition: { duration: 0.28 } }) }}
      initial={{ scale: 0.96, y: 9 }}
      animate={{ scale: 1, y: 0 }}
      exit="exit"
    >
      <motion.button data-carta type="button" onClick={() => !moved.current && onFlip()} aria-label={flip ? 'Risposta. Tocca per rivedere la domanda' : 'Domanda. Tocca per girare la carta'} className="relative block h-full w-full text-left [transform-style:preserve-3d]" initial={false} animate={{ rotateY: flip ? 180 : 0 }} transition={{ type: 'spring', stiffness: 260, damping: 26 }}>
        <span className="absolute inset-0 flex flex-col justify-between overflow-y-auto rounded-3xl border-[1.5px] border-line bg-white p-6 [backface-visibility:hidden] sm:p-9" aria-hidden={flip}>
          <span className="block h-3 w-16 rounded-full border-[1.5px] border-line" style={{ background: 'var(--accent)' }} />
          <span className="my-auto block">
            <Md text={c.front} auto={false} className="lettura !text-[clamp(21px,3.4vw,29px)] !leading-[1.4] !font-medium" />
          </span>
          <span className="block text-[15px] font-medium text-ink-soft">{corso.chapters[c.ch - 1].short}</span>
        </span>
        <span className="absolute inset-0 flex flex-col justify-center overflow-y-auto rounded-3xl border-[1.5px] border-line p-6 [backface-visibility:hidden] [transform:rotateY(180deg)] sm:p-9" style={{ background: 'var(--accent-soft)' }} aria-hidden={!flip}>
          <Md text={c.back} auto={false} className="lettura !text-[clamp(19px,2.8vw,25px)] !leading-[1.5]" />
        </span>
      </motion.button>
      <motion.span style={{ opacity: yes }} className="pointer-events-none absolute left-6 top-6 -rotate-12 rounded-lg border-[3px] border-green-deep bg-white px-3 py-1 font-display text-xl font-semibold text-green-deep" aria-hidden>
        La sapevo
      </motion.span>
      <motion.span style={{ opacity: no }} className="pointer-events-none absolute right-6 top-6 rotate-12 rounded-lg border-[3px] border-red bg-white px-3 py-1 font-display text-xl font-semibold text-red" aria-hidden>
        Non la sapevo
      </motion.span>
    </motion.div>
  )
}

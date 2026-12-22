import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Eye, HelpCircle, Search } from 'lucide-react'
import { useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Md } from '../components/Md'
import { ShareButton } from '../components/ShareButton'
import { algoById } from '../content/chapters'
import { MYSTERIES, type Mystery } from '../content/mystery'
import { dailyMystery, mysteryKey } from '../lib/arena'
import { bus, celebrate } from '../lib/bus'
import { chInk, chOnInk } from '../lib/palette'
import { dayKey, useProgress } from '../lib/progress'
import { makeRng } from '../lib/rng'

const N = 5

export function MysteryGame() {
  const { p, record, flag, setBest, played } = useProgress()
  const [day] = useState(dayKey)
  const daily = useMemo(() => dailyMystery(day), [day])
  const stored = p.flags[mysteryKey(day)] ?? 0
  const [practice, setPractice] = useState<Mystery | null>(null)
  const [shown, setShown] = useState(1)
  const [wrong, setWrong] = useState<string[]>([])
  const [result, setResult] = useState<number | null>(null) // punti, 0 = non indovinato
  const [find, setFind] = useState('')
  const seen = useRef<string[]>([])
  const card = useRef<HTMLDivElement>(null)

  const m = practice ?? daily
  const isDaily = !practice
  // la sfida di oggi già chiusa si riapre sul risultato
  const res = result ?? (isDaily && stored > 0 ? stored - 1 : null)
  const over = res !== null
  const clues = over ? N : shown
  const algo = algoById[m.algo]

  const candidates = useMemo(
    () =>
      MYSTERIES.map((x) => algoById[x.algo])
        .sort((a, b) => a.chapter - b.chapter)
        .filter((a) => a.name.toLowerCase().includes(find.trim().toLowerCase())),
    [find],
  )

  const end = (points: number) => {
    setResult(points)
    record(`mistero:${m.algo}`, points > 0, 8 + points * 4, algo.chapter)
    if (isDaily) flag(mysteryKey(day), points + 1)
    setBest('mistero', points)
    played('mistero')
    if (points > 0) {
      celebrate(card.current, 0.8 + points * 0.2)
      if (points >= 4) bus.emit({ type: 'sound', kind: 'win' })
    }
  }
  const guess = (id: string) => {
    if (over || wrong.includes(id)) return
    if (id === m.algo) end(N + 1 - shown)
    else {
      setWrong((w) => [...w, id])
      if (shown >= N) end(0)
      else {
        setShown((s) => s + 1)
        bus.emit({ type: 'sound', kind: 'ko' })
      }
    }
  }
  const another = () => {
    seen.current = [...seen.current, m.algo]
    const pool = MYSTERIES.filter((x) => !seen.current.includes(x.algo) && x.algo !== daily.algo)
    if (!pool.length) seen.current = []
    setPractice(makeRng().pick(pool.length ? pool : MYSTERIES))
    setShown(1)
    setWrong([])
    setResult(null)
    setFind('')
  }
  const used = over && res! > 0 ? N + 1 - res! : N
  const share = `ASD Lab, algoritmo misterioso del ${new Date().toLocaleDateString('it-IT')}\n${res ? `Indovinato con ${used} ${used === 1 ? 'indizio' : 'indizi'}` : 'Non indovinato'}  ${Array.from({ length: N }, (_, i) => (res && i === used - 1 ? '★' : i < used ? '■' : '□')).join('')}`

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h1 className="font-display text-[clamp(30px,6vw,52px)] font-black leading-[0.95]" style={{ fontStretch: '118%' }}>
          Algoritmo misterioso
        </h1>
        <p className="font-semibold text-ink-soft">{isDaily ? 'Quello di oggi, uguale per tutti' : 'Allenamento'}</p>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-7 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        <div ref={card} className="overflow-hidden rounded-2xl border-2 border-ink bg-ink text-white shadow-[5px_5px_0_#ff3d9a]">
          <ol className="flex h-full flex-col">
            {m.clues.map((c, i) => {
              const open = i < clues
              return (
                <li key={`${m.algo}-${i}`} className="relative flex flex-1 flex-col justify-center border-b-2 border-white/15 last:border-0">
                  <div className="flex min-h-[74px] items-center gap-4 px-5 py-3">
                    <span className={`font-display text-2xl font-black ${open ? 'text-yellow' : 'text-white/50'}`} title={`Vale ${N - i} punti`}>
                      {N - i}
                    </span>
                    {open ? (
                      <motion.div initial={i > 0 && !over ? { clipPath: 'inset(0 100% 0 0)' } : false} animate={{ clipPath: 'inset(0 0% 0 0)' }} transition={{ duration: 0.5, ease: 'easeOut' }} className="text-[17px] font-medium leading-snug">
                        <Md text={c} className="[&_code]:!bg-white/15 [&_code]:!text-white [&_p]:!m-0" />
                      </motion.div>
                    ) : (
                      <span className="flex-1" aria-label="Indizio coperto">
                        <span className="block h-3.5 rounded bg-white/20" style={{ width: `${62 + ((i * 37) % 30)}%` }} />
                        <span className="mt-2 block h-3.5 rounded bg-white/12" style={{ width: `${30 + ((i * 23) % 40)}%` }} />
                      </span>
                    )}
                  </div>
                </li>
              )
            })}
          </ol>
        </div>

        <div className="min-w-0">
          <AnimatePresence mode="wait">
            {over ? (
              <motion.div key="res" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="paper p-6" style={{ ['--shadow' as string]: chInk(algo.chapter) }}>
                <p className="font-bold text-ink-soft">{res! > 0 ? `Giusto con ${used} ${used === 1 ? 'indizio' : 'indizi'}: ${res} ${res === 1 ? 'punto' : 'punti'}` : 'Indizi finiti. Era lui:'}</p>
                <p className="mt-1 font-display text-[clamp(28px,5vw,42px)] font-black leading-none">{algo.name}</p>
                <p className="mt-3 text-ink-soft">{algo.blurb}</p>
                <div className="mt-5 flex flex-wrap gap-2">
                  <button autoFocus onClick={another} className="btn btn-ink">
                    Un altro mistero <ArrowRight size={16} />
                  </button>
                  <Link to={`/algoritmo/${algo.id}?vista=guarda`} className="btn" style={{ ['--btn-bg' as string]: chInk(algo.chapter), ['--btn-fg' as string]: chOnInk(algo.chapter) }}>
                    <Eye size={16} /> Guardalo
                  </Link>
                  {isDaily && <ShareButton text={share} />}
                </div>
                {isDaily && <p className="mt-4 text-sm text-lead">Domani ce n’è uno nuovo. Gli altri servono per allenarsi.</p>}
              </motion.div>
            ) : (
              <motion.div key="pick" exit={{ opacity: 0 }}>
                <p className="flex items-center gap-1.5 font-bold" aria-live="polite">
                  <HelpCircle size={18} /> {wrong.length ? `Non è ${algoById[wrong[wrong.length - 1]].name}. Nuovo indizio.` : 'Chi parla?'} Ora vale {N + 1 - shown}.
                </p>
                <div className="relative mt-3">
                  <Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-lead" aria-hidden />
                  <input value={find} onChange={(e) => setFind(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && candidates.length === 1 && guess(candidates[0].id)} placeholder="Filtra per nome" aria-label="Filtra gli algoritmi" className="field w-full !pl-9" />
                </div>
                <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Scegli l’algoritmo">
                  {candidates.map((a) => {
                    const no = wrong.includes(a.id)
                    return (
                      <button key={a.id} disabled={no} onClick={() => guess(a.id)} className={`chip !px-3 !py-1.5 text-[15px] ${no ? 'line-through opacity-45' : 'hover:!bg-yellow'}`}>
                        {a.name}
                      </button>
                    )
                  })}
                  {!candidates.length && <p className="text-ink-soft">Nessun nome corrisponde. Prova con meno lettere.</p>}
                </div>
                <button onClick={() => setShown((s) => Math.min(N, s + 1))} disabled={shown >= N} className="btn mt-5">
                  Scopri un altro indizio
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}

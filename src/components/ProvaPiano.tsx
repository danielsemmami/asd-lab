import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { BookOpen, Dumbbell, FileText, GraduationCap, Layers, ListChecks, NotebookPen, type LucideIcon } from 'lucide-react'
import { useMemo, useState } from 'react'
import { buildPlan, minutiAlGiorno, type Task, type TaskKind } from '../lib/piano'
import { chInk, chOnInk, medio } from '../lib/palette'
import { dayKey, useProgress } from '../lib/progress'
import { addDays } from '../lib/ripasso'

const ICONE: Record<TaskKind, LucideIcon> = { lezione: BookOpen, esercizi: Dumbbell, domande: ListChecks, prova: NotebookPen, scritto: FileText, carte: Layers, simulazione: GraduationCap }
const colore = (t?: Task) => (!t ? ['var(--color-paper-deep)', 'var(--color-ink)'] : t.kind === 'simulazione' ? ['var(--color-yellow)', 'var(--color-ink)'] : t.ch ? [chInk(t.ch), chOnInk(t.ch)] : ['var(--t-viola)', 'var(--color-ink)'])
const titolo = (t: Task) => (t.kind === 'lezione' ? `Lezione, ${t.text}` : t.text)
const durata = (m: number) => (m < 60 ? `${m} minuti` : `${Math.floor(m / 60)} h${m % 60 ? ` e ${m % 60} min` : ''}`)

/** Prima di scegliere la data si può spostare l'esame col cursore e vedere come cambia il piano. */
export function ProvaPiano() {
  const { p, patch } = useProgress()
  const fermo = useReducedMotion()
  const oggi = dayKey()
  const [giorni, setGiorni] = useState(21)
  const [scelto, setScelto] = useState(0)
  const esame = addDays(oggi, giorni)
  const piano = useMemo(() => buildPlan(p, esame, oggi), [p, esame, oggi])
  const media = minutiAlGiorno(piano)
  const quando = piano.some((d) => !d.min) ? 'nei giorni in cui studi' : 'al giorno'
  const i = Math.min(scelto, piano.length - 1)
  const nome = (day: string) => new Date(`${day}T12:00:00`).toLocaleDateString('it-IT', { weekday: 'long', day: 'numeric', month: 'long' })
  // il compito che dà il colore alla giornata è il primo che non sia il ripasso
  const guida = (ts: Task[]) => ts.find((t) => t.kind !== 'carte') ?? ts[0]
  return (
    <section className="mt-10 rounded-(--radius-scheda) bg-(--t-notte) p-5 sm:p-8" aria-labelledby="prova-piano">
      <h2 id="prova-piano" className="font-display text-[clamp(26px,3.6vw,38px)] font-semibold leading-tight">
        E se l’esame fosse tra {giorni} giorni?
      </h2>
      <p className="mt-2 max-w-[58ch] text-[17px]">Sposta il cursore e guarda come si riempiono le giornate. Verrebbero circa {durata(media)} {quando}.</p>
      <input type="range" min={5} max={60} value={giorni} onChange={(e) => setGiorni(Number(e.target.value))} aria-label="Giorni che mancano all’esame" aria-valuetext={`${giorni} giorni, circa ${durata(media)} ${quando}`} className="mt-5 w-full" />
      <ol className="mt-5 grid grid-cols-[repeat(auto-fill,minmax(44px,1fr))] gap-2">
        {piano.map((d, k) => {
          const t = guida(d.tasks)
          const [bg, fg] = colore(t)
          const I = t ? ICONE[t.kind] : null
          return (
            <motion.li key={d.day} initial={fermo ? false : { scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', stiffness: 420, damping: 24 }}>
              <button onClick={() => setScelto(k)} aria-pressed={k === i} aria-label={`${nome(d.day)}, ${d.tasks.map(titolo).join(', ') || 'riposo'}`} className={`grid aspect-square w-full place-items-center rounded-xl transition hover:-translate-y-1 ${k === i ? '-translate-y-1 outline-3 outline-offset-2 outline-ink' : ''}`} style={{ background: bg, color: fg }}>
                <span className="font-display text-[18px] font-semibold leading-none">{Number(d.day.slice(8))}</span>
                {I && <I size={14} aria-hidden />}
              </button>
            </motion.li>
          )
        })}
        <li className="grid aspect-square place-items-center rounded-xl bg-ink text-center text-[12px] font-semibold text-white">esame</li>
      </ol>
      <AnimatePresence mode="wait">
        {piano[i] && (
          <motion.div key={piano[i].day} initial={fermo ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }} className="mt-5 rounded-2xl bg-white p-5" aria-live="polite">
            <p className="font-display text-xl font-semibold first-letter:uppercase">{nome(piano[i].day)}</p>
            <ul className="mt-3 flex flex-wrap gap-2">
              {piano[i].tasks.map((t) => {
                const I = ICONE[t.kind]
                return (
                  <li key={t.id} className="inline-flex items-center gap-2 rounded-xl px-3 py-2 text-[15.5px] font-medium" style={{ background: t.kind === 'simulazione' ? 'var(--t-giallo)' : t.ch ? medio(chInk(t.ch)) : 'var(--color-violet-soft)' }}>
                    <I size={16} className="shrink-0" aria-hidden /> {titolo(t)}
                  </li>
                )
              })}
              {!piano[i].tasks.length && <li className="text-[16px]">Niente, è un giorno di riposo.</li>}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
      <button onClick={() => patch(() => ({ esame }))} className="btn btn-ink mt-5 !whitespace-normal">
        Usa {new Date(`${esame}T12:00:00`).toLocaleDateString('it-IT', { day: 'numeric', month: 'long' })} come data
      </button>
    </section>
  )
}

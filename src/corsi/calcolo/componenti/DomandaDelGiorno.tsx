import { ArrowRight, Check, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { bus } from '../../../lib/bus'
import { hashStr } from '../../../lib/daily'
import { chInk, chOnInk, chVars } from '../../../lib/palette'
import { dayKey, useProgress, type Progress } from '../../../lib/progress'
import { addDays, segnaQuesiti } from '../../../lib/ripasso'
import { makeRng } from '../../../lib/rng'
import { chapters } from '../content/capitoli'
import { QUESITI } from '../content/quesiti'
import { Perche, SchedaQuesito, useOrdine } from './SchedaQuesito'

const GIRO = makeRng(hashStr('calcolo-domanda-del-giorno')).shuffle([...QUESITI].sort((a, b) => (a.id < b.id ? -1 : 1)))
const chiave = (day: string) => `domanda:${day}`
/** La stessa per tutti. Le domande si ripetono solo dopo averle finite, più di un anno dopo. */
export const domandaDi = (day: string) => {
  const n = Math.round(Date.parse(`${day}T12:00:00Z`) / 86400000)
  return GIRO[((n % GIRO.length) + GIRO.length) % GIRO.length]
}
export function domandeDiFila(p: Progress, oggi = dayKey()): number {
  let d = p.flags[chiave(oggi)] ? oggi : addDays(oggi, -1)
  let n = 0
  while (p.flags[chiave(d)]) {
    n++
    d = addDays(d, -1)
  }
  return n
}

export function DomandaDelGiorno() {
  const { p, record, flag, patch } = useProgress()
  const [day] = useState(dayKey)
  const q = useMemo(() => domandaDi(day), [day])
  const ordine = useOrdine(q, day)
  const giusta = ordine.indexOf(q.ok)
  const esito = p.flags[chiave(day)] ?? 0 // 1 sbagliata, 2 giusta
  const [scelta, setScelta] = useState<number | null>(null)
  const fatta = scelta !== null || esito > 0
  const ok = scelta !== null ? scelta === giusta : esito === 2
  const scegli = (i: number) => {
    if (fatta) return
    setScelta(i)
    const bene = i === giusta
    flag(chiave(day), bene ? 2 : 1)
    flag('domande-del-giorno')
    record(`c-quiz-${q.ch}`, bene, 20, q.ch)
    patch(segnaQuesiti([[q.id, bene]]))
    bus.emit({ type: 'sound', kind: bene ? 'ok' : 'ko' })
  }
  const fila = domandeDiFila(p, day)
  const settimana = Array.from({ length: 7 }, (_, i) => addDays(day, i - 6))
  return (
    <section aria-labelledby="domanda" className="self-start overflow-hidden rounded-(--radius-scheda) border-[1.5px] border-line bg-white" style={chVars(q.ch)}>
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 px-5 py-4 sm:px-7" style={{ background: chInk(q.ch), color: chOnInk(q.ch) }}>
        <div>
          <h2 id="domanda" className="font-display text-[clamp(23px,2.4vw,28px)] font-semibold leading-tight">La domanda di oggi</h2>
          <p className="text-[15.5px]">{chapters[q.ch - 1].title}</p>
        </div>
        <ul className="flex items-end gap-1.5" aria-label={fila ? `${fila} ${fila === 1 ? 'giorno' : 'giorni'} di fila` : 'Ultimi sette giorni'}>
          {settimana.map((d) => {
            const e = p.flags[chiave(d)] ?? 0
            return (
              <li key={d} className="flex flex-col items-center gap-1 text-[13px] leading-none">
                <span className={`grid h-6 w-6 place-items-center rounded-full border-2 border-current ${d === day ? 'outline outline-2 outline-offset-2 outline-current' : ''}`} style={e ? { background: '#fff', color: 'var(--color-ink)', borderColor: '#fff' } : undefined}>
                  {e === 0 ? null : e === 1 ? <X size={14} strokeWidth={3.6} aria-label="sbagliata" /> : <Check size={14} strokeWidth={3.6} aria-label="giusta" />}
                </span>
                <span aria-hidden className="mt-1">{'DLMMGVS'[new Date(`${d}T12:00:00`).getDay()]}</span>
              </li>
            )
          })}
        </ul>
      </div>
      <div className="p-5 sm:p-7">
        <SchedaQuesito
          testo={q.q}
          opzioni={ordine.map((i) => q.o[i])}
          scelta={scelta}
          giusta={fatta ? giusta : null}
          scegli={scegli}
          ferma={fatta}
          tasti={false}
          sotto={fatta && <Perche q={q} ok={ok} />}
        />
        {fatta && (
          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
            <Link to={`/domande?cap=${q.ch}&via=1`} className="btn btn-ink">
              Altre su {chapters[q.ch - 1].short} <ArrowRight size={18} aria-hidden />
            </Link>
            <span className="text-[15.5px] text-ink-soft">{fila > 1 ? `${fila} giorni di fila. Domani ce n’è un’altra.` : 'Domani ce n’è un’altra.'}</span>
          </div>
        )}
      </div>
    </section>
  )
}

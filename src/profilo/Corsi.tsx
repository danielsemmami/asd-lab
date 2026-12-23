import { ArrowRight, Check } from 'lucide-react'
import { useMemo } from 'react'
import { dayKey, useProgress } from '../lib/progress'
import { copieLocali } from '../lib/documento'
import { daysBetween } from '../lib/ripasso'
import { useAccount } from '../lib/account'
import { corso } from '../corsi/attivo'
import { CORSI } from '../corsi/indice'

/** I corsi, con quello che hai fatto in ciascuno. Il collegamento cambia corso e l'app si riveste. */
export function Corsi() {
  const { conto } = useAccount()
  const { p } = useProgress()
  const tutti = useMemo(() => ({ ...copieLocali(conto?.id ?? ''), [corso.scheda.id]: p }), [conto, p])
  return (
    <div>
      <p className="max-w-[60ch] text-[17px]">Passa da un corso all’altro quando ti serve. Ognuno riparte da dove l’avevi lasciato, e i punti di tutti fanno crescere lo stesso livello.</p>
      <ul className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
        {CORSI.map((c) => {
          const q = tutti[c.id]
          const qui = c.id === corso.scheda.id
          const giuste = Object.values(q.topics).reduce((s, t) => s + t.correct, 0)
          const mancano = q.esame ? daysBetween(dayKey(), q.esame) : -1
          const lette = new Set(Object.keys(q.lette).map((k) => k.split(/[:.-]/)[0])).size
          return (
            <li key={c.id} className="paper flex flex-col overflow-hidden">
              <c.figura className="h-40 w-full" />
              <div className="flex flex-1 flex-col p-5 sm:p-6">
                <h2 className="font-display text-[25px] font-semibold leading-tight">{c.nome}</h2>
                <p className="mt-1.5 flex-1 text-[16px] leading-snug text-ink-soft">{c.descrizione}</p>
                <p className="mt-4 text-[16px]">
                  {q.xp > 0 ? (
                    <>
                      <b>{q.xp} XP</b>, {giuste} risposte giuste{lette > 0 && ` e lezioni aperte in ${lette} ${lette === 1 ? 'capitolo' : 'capitoli'} su ${c.capitoli}`}.
                    </>
                  ) : (
                    `${c.capitoli} capitoli da cominciare.`
                  )}{' '}
                  {mancano >= 0 && (mancano === 0 ? 'L’esame è oggi.' : `L’esame è tra ${mancano} ${mancano === 1 ? 'giorno' : 'giorni'}.`)}
                </p>
                {qui ? (
                  <span className="mt-4 inline-flex min-h-11 items-center gap-2 font-semibold text-green-deep">
                    <Check size={19} strokeWidth={3} /> È il corso aperto adesso
                  </span>
                ) : (
                  <a href={`#/${c.id}/`} className="btn btn-ink mt-4 self-start text-[16.5px]">
                    {q.xp > 0 ? 'Torna a questo corso' : 'Comincia questo corso'} <ArrowRight size={18} />
                  </a>
                )}
              </div>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

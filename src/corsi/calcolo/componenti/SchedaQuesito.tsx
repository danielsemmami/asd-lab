import { Check, X } from 'lucide-react'
import { useEffect, useMemo, type ReactNode } from 'react'
import { Md } from '../../../components/Md'
import { makeRng } from '../../../lib/rng'
import { hashStr } from '../../../lib/daily'
import { mescola } from '../generatori/base'
import type { Quesito } from '../../tipi'

/** Le tre risposte nell'ordine in cui si mostrano: ogni voce è l'indice originale. */
export function useOrdine(q: Quesito, seme: string | number) {
  return useMemo(() => {
    const m = mescola(makeRng(hashStr(`${seme}-${q.id}`)), q.o)
    return m.map((s) => q.o.indexOf(s))
  }, [q, seme])
}

/** Una domanda con tre risposte. `giusta` si passa solo quando si può dire. */
export function SchedaQuesito({ testo, opzioni, scelta, giusta, scegli, ferma, tasti = true, sopra, sotto }: { testo: string; opzioni: string[]; scelta: number | null; giusta?: number | null; scegli: (i: number) => void; ferma?: boolean; tasti?: boolean; sopra?: ReactNode; sotto?: ReactNode }) {
  const chiusa = ferma || scelta !== null
  useEffect(() => {
    if (chiusa || !tasti) return
    const h = (e: KeyboardEvent) => {
      if (/^(INPUT|TEXTAREA)$/.test((e.target as HTMLElement).tagName) || e.ctrlKey || e.metaKey || e.altKey) return
      const k = Number(e.key) - 1
      if (k >= 0 && k < opzioni.length) scegli(k)
    }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  })
  const detta = giusta !== undefined && giusta !== null
  return (
    <div>
      {sopra}
      <Md text={testo} className="text-[18px] leading-relaxed [&_p:first-child]:mt-0" />
      <div className="mt-4 grid gap-2.5" role="group" aria-label="Risposte">
        {opzioni.map((o, i) => {
          const bene = detta && i === giusta
          const male = detta && scelta === i && i !== giusta
          return (
            <button
              key={i}
              type="button"
              disabled={chiusa}
              aria-pressed={scelta === i}
              onClick={() => scegli(i)}
              className={`flex min-h-[54px] w-full items-center gap-3 rounded-(--radius-scheda) border-[1.5px] px-3.5 py-2.5 text-left text-[17px] transition-colors ${bene ? 'border-pine bg-green-soft' : male ? 'border-red bg-red-soft' : scelta === i ? 'border-ink bg-yellow-soft' : 'border-line bg-white enabled:hover:border-edge enabled:hover:bg-paper'} ${detta && !bene && !male ? 'opacity-65' : ''}`}
            >
              <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-full border-[1.5px] text-[14px] font-bold ${bene ? 'border-pine bg-pine text-white' : male ? 'border-red bg-red text-white' : 'border-edge'}`}>
                {bene ? <Check size={16} strokeWidth={3.4} aria-label="risposta giusta" /> : male ? <X size={16} strokeWidth={3.4} aria-label="risposta sbagliata" /> : i + 1}
              </span>
              <Md text={o} className="min-w-0 flex-1 overflow-x-auto [&_p]:m-0" />
            </button>
          )
        })}
      </div>
      {sotto}
    </div>
  )
}

/** Perché è giusta quella, con la nota se la domanda è discussa. */
export function Perche({ q, ok }: { q: Quesito; ok: boolean }) {
  return (
    <div role="status" className={`mt-4 rounded-(--radius-scheda) px-4 py-3.5 text-[16.5px] leading-relaxed ${ok ? 'bg-green-soft' : 'bg-orange-soft'}`}>
      <p className="font-semibold">{ok ? 'Giusto.' : 'Non è questa.'}</p>
      <Md text={q.why} className="[&_p]:mb-0 [&_p]:mt-1" />
      {q.nota && <Md text={`**Da sapere.** ${q.nota}`} className="mt-2 border-t border-ink/15 pt-2 [&_p]:my-0" />}
    </div>
  )
}

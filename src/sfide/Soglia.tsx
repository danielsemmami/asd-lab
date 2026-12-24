import { Play, X } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { corso } from '../corsi/attivo'
import { Invito, Ritratto } from './pezzi'
import type { Stato } from './rete'
import { argomento, resta } from './stato'

/** Prima di partire: chi gioca, su che cosa e con quali regole. Il tempo parte solo dal tasto. */
export function Soglia({ s, comincia, rinuncia, occupato }: { s: Stato; comincia: () => void; rinuncia: () => void; occupato: boolean }) {
  const { altro } = s
  const solo = !altro.c_e
  const titolo = s.modo === 'caso' && !solo ? `Contro ${altro.nome ?? 'qualcuno'}` : s.mia ? (solo ? (s.modo === 'caso' ? 'Cerchiamo qualcuno' : 'La sfida è pronta') : `Hai sfidato ${altro.nome}`) : `${altro.nome ?? 'Qualcuno'} ti sfida`
  const nota = solo
    ? s.modo === 'caso' ? 'Non serve aspettare. Gioca adesso, e chi arriva troverà le stesse domande e i tuoi punti da battere.' : 'Puoi cominciare subito, l’altro giocherà quando apre il link.'
    : altro.finito ? `${altro.nome} ha già giocato. Il suo punteggio lo scopri una domanda alla volta.` : altro.iniziato ? `${altro.nome} ha appena cominciato, se parti adesso giocate insieme.` : s.mia ? `${altro.nome} ha ${resta(s.scade)} per giocare. Tu puoi farlo anche subito.` : `Hai ancora ${resta(s.scade)} per giocare.`
  const tasto = useRef<HTMLButtonElement>(null)
  useEffect(() => tasto.current?.focus({ preventScroll: true }), [])
  return (
    <div className="mx-auto max-w-3xl">
      <div className="overflow-hidden rounded-(--radius-scheda) bg-(--t-notte) px-4 py-7 text-center sm:px-8 sm:py-10">
        <h1 className="font-display text-[clamp(26px,7.4vw,46px)] font-semibold leading-[1.12] [overflow-wrap:anywhere]">{titolo}</h1>
        <div className="mx-auto mt-6 flex max-w-lg items-center justify-center gap-[6vw] sm:gap-14">
          <span className="min-w-0 flex-1">
            <Ritratto nome={s.io.nome} className="mx-auto h-[clamp(104px,30vw,176px)] w-[clamp(104px,30vw,176px)]" />
            <span className="mt-3 block truncate text-[17px] font-semibold">Tu</span>
          </span>
          <span className="min-w-0 flex-1">
            <Ritratto nome={altro.nome} className={`mx-auto h-[clamp(104px,30vw,176px)] w-[clamp(104px,30vw,176px)] ${solo && s.modo === 'caso' ? 'animate-pulse' : ''}`} />
            <span className="mt-3 block truncate text-[17px] font-semibold">{altro.nome ?? (solo ? 'Chi arriva' : 'account eliminato')}</span>
          </span>
        </div>
        <p className="mx-auto mt-5 max-w-[52ch] text-[17px] leading-relaxed" aria-live="polite">{nota}</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button ref={tasto} type="button" onClick={comincia} disabled={occupato} className="btn btn-ink !px-8 !py-3.5 text-[19px]">
            <Play size={20} aria-hidden /> Comincia
          </button>
          {!altro.iniziato && s.stato !== 'invito' && (
            <button type="button" onClick={rinuncia} disabled={occupato} className="btn !py-3.5">
              <X size={18} aria-hidden /> {s.modo === 'caso' && !solo ? 'Rinuncia' : s.mia ? 'Annulla la sfida' : 'Rifiuta'}
            </button>
          )}
        </div>
      </div>
      {s.mia && solo && s.modo === 'link' && <div className="mt-5"><Invito corso={s.corso} id={s.id} /></div>}
      <dl className="mt-5 grid gap-x-8 gap-y-4 sm:grid-cols-3">
        {[
          ['Argomento', `${argomento(s.capitoli)}, corso di ${corso.scheda.breve}.`],
          ['Punti', 'Cento per ogni risposta giusta, più un premio fino a cinquanta se rispondi in fretta.'],
          ['Tempo', `${s.quante} domande da ${s.secondi} secondi. Una volta partito non si ferma, nemmeno se chiudi l’app.`],
        ].map(([t, d]) => (
          <div key={t} className="border-t-2 border-ink pt-2.5">
            <dt className="font-display text-[18px] font-semibold">{t}</dt>
            <dd className="mt-0.5 text-[16px] leading-relaxed text-ink-soft">{d}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}

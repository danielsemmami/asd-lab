import { motion, useReducedMotion } from 'framer-motion'
import { useState } from 'react'
import { Avatar } from '../components/Avatar'
import { Logo } from '../components/Marchio'
import { CORSI } from '../corsi/indice'
import { vaiAlCorso } from '../corsi/scelta'
import { useAccount } from '../lib/account'
import { copieLocali, scriviLocale } from '../lib/documento'
import { dayKey } from '../lib/progress'
import { addDays } from '../lib/ripasso'

/** La prima volta: che cosa vuoi studiare, e per quando. */
export default function Scelta() {
  const { conto } = useAccount()
  const fermo = useReducedMotion()
  const [id, setId] = useState<string | null>(null)
  const [data, setData] = useState('')
  const min = addDays(dayKey(), 1)
  const dataOk = !data || (/^\d{4}-\d{2}-\d{2}$/.test(data) && data >= min)
  const scelto = CORSI.find((c) => c.id === id)
  const via = () => {
    if (!conto || !id || !dataOk) return
    if (data) scriviLocale(conto.id, id, { ...copieLocali(conto.id)[id], esame: data, esameT: Date.now() })
    vaiAlCorso(id)
  }
  return (
    <div className="mx-auto min-h-dvh max-w-6xl px-5 pb-12 pt-[max(1.25rem,env(safe-area-inset-top))] sm:px-8">
      <header className="flex items-center gap-3">
        <Logo size={40} />
        <span className="marca text-[24px]">Mathsterclass</span>
        <span className="ml-auto flex min-w-0 items-center gap-2.5 font-semibold">
          <span className="truncate">{conto?.nome}</span>
          <Avatar nome={conto?.nome ?? ''} size={40} />
        </span>
      </header>
      <h1 className="mt-12 font-display text-[clamp(34px,6vw,64px)] font-semibold leading-[1.05]">Cosa studi adesso?</h1>
      <p className="mt-3 max-w-[56ch] text-[18px] text-ink-soft">Ogni corso tiene i suoi progressi per conto proprio, e i punti si sommano nel tuo profilo. Puoi cambiare quando vuoi.</p>
      <div role="radiogroup" aria-label="Corsi" className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2">
        {CORSI.map((c) => {
          const on = id === c.id
          return (
            <motion.button key={c.id} role="radio" aria-checked={on} onClick={() => setId(c.id)} whileHover={fermo ? undefined : { y: -4 }} className={`group flex flex-col overflow-hidden rounded-2xl border-2 bg-white text-left ${on ? 'border-ink outline-3 outline-offset-2 outline-ink' : 'border-line'}`}>
              <c.figura className="h-44 w-full sm:h-52" />
              <span className="flex flex-1 flex-col p-5 sm:p-6">
                <span className="font-display text-[26px] font-semibold leading-tight">{c.nome}</span>
                <span className="mt-2 flex-1 text-[16.5px] leading-snug text-ink-soft">{c.descrizione}</span>
                <span className="mt-4 text-[15px] font-semibold">{c.capitoli} capitoli</span>
              </span>
            </motion.button>
          )
        })}
      </div>
      <form
        className="mt-8 flex flex-wrap items-end gap-x-5 gap-y-4"
        onSubmit={(e) => {
          e.preventDefault()
          via()
        }}
      >
        <label className="text-[16px] font-semibold">
          Quando hai l’esame? <span className="font-normal text-ink-soft">Se non lo sai, lascia vuoto.</span>
          <input type="date" value={data} min={min} onChange={(e) => setData(e.target.value)} className="field mt-1.5 block w-full max-w-64 !text-[17px]" aria-invalid={!dataOk} />
        </label>
        <button disabled={!scelto || !dataOk} className="btn btn-ink !px-7 !py-3 text-[18px]">
          {scelto ? `Comincia ${scelto.breve}` : 'Scegli un corso'}
        </button>
      </form>
    </div>
  )
}

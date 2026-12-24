import { motion } from 'framer-motion'
import { Flame } from 'lucide-react'
import { useSearchParams } from 'react-router-dom'
import { Avatar, curvaDi } from '../components/Avatar'
import { corso } from '../corsi/attivo'
import { useAccount } from '../lib/account'
import { useProgress } from '../lib/progress'
import { Corsi } from '../profilo/Corsi'
import { Impostazioni } from '../profilo/Impostazioni'
import { Progressi } from '../profilo/Progressi'

const VISTE = [
  { id: 'progressi', nome: 'Progressi' },
  { id: 'corsi', nome: 'Corsi' },
  { id: 'account', nome: 'Account' },
] as const

export default function Profilo() {
  const { conto } = useAccount()
  const { level, xpTotali, streakDays } = useProgress()
  const [sp, setSp] = useSearchParams()
  const vista = VISTE.find((v) => v.id === sp.get('vista'))?.id ?? 'progressi'
  if (!conto) return null
  const c = curvaDi(conto.nome)
  const pct = Math.min(100, Math.round(((xpTotali - level.from) / (level.to - level.from)) * 100))
  return (
    <div>
      <header className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-5 gap-y-5 rounded-(--radius-scheda) bg-(--t-notte) p-5 sm:gap-x-8 sm:p-8">
        <Avatar nome={conto.nome} size={136} className="h-[92px] w-[92px] sm:h-[136px] sm:w-[136px]" />
        <div className="min-w-0">
          <h1 className="font-display font-semibold leading-[1.08] [overflow-wrap:anywhere]" style={{ fontSize: `clamp(17px, calc((100vw - 188px) / ${(conto.nome.length * 0.71).toFixed(2)}), 54px)` }}>{conto.nome}</h1>
          <p className="mt-1.5 text-[16px] sm:text-[17px]">
            Il ritratto è la curva del tuo nome, con {c.a} {c.a === 1 ? 'oscillazione' : 'oscillazioni'} in orizzontale e {c.b} in verticale.
          </p>
        </div>
        <div className="col-span-2 flex flex-wrap items-end gap-x-10 gap-y-4">
          <div className="min-w-0 flex-1 basis-72">
            <p className="flex flex-wrap items-baseline justify-between gap-x-3">
              <span className="font-display text-[22px] font-semibold">
                Livello {level.n}, {level.name}
              </span>
              <span className="text-[15px]">{level.to - xpTotali > 0 ? `${level.to - xpTotali} XP al prossimo` : 'livello massimo'}</span>
            </p>
            <div className="mt-2 h-4 overflow-hidden rounded-full border-[1.5px] border-line bg-white" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Avanzamento verso il prossimo livello">
              <motion.div className="h-full bg-pine" initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 0.9, ease: 'easeOut' }} />
            </div>
          </div>
          <dl className="flex gap-8">
            <div>
              <dt className="text-[14.5px] text-ink-soft">In tutti i corsi</dt>
              <dd className="font-display text-[28px] font-semibold leading-tight">{xpTotali} XP</dd>
            </div>
            <div>
              <dt className="text-[14.5px] text-ink-soft">Giorni di fila</dt>
              <dd className="flex items-center gap-1 font-display text-[28px] font-semibold leading-tight">
                <Flame size={24} className="text-orange-deep" /> {streakDays}
              </dd>
            </div>
          </dl>
        </div>
      </header>

      <div role="tablist" aria-label="Sezioni del profilo" className="mt-6 flex gap-1 overflow-x-auto border-b border-line">
        {VISTE.map((v) => (
          <button key={v.id} role="tab" id={`tab-${v.id}`} aria-selected={vista === v.id} aria-controls="pannello" onClick={() => setSp({ vista: v.id }, { replace: true })} className={`relative min-h-12 whitespace-nowrap px-4 text-[17px] font-semibold ${vista === v.id ? 'text-ink' : 'text-lead hover:text-ink'}`}>
            {v.nome}{v.id === 'progressi' && <span className="max-sm:hidden"> in {corso.scheda.breve}</span>}
            {vista === v.id && <motion.span layoutId="profilo-tab" className="absolute inset-x-2 -bottom-px h-1 rounded-full bg-pine" />}
          </button>
        ))}
      </div>
      <div id="pannello" role="tabpanel" aria-labelledby={`tab-${vista}`} className="mt-7">
        {vista === 'progressi' ? <Progressi /> : vista === 'corsi' ? <Corsi /> : <Impostazioni />}
      </div>
    </div>
  )
}

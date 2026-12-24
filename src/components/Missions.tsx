import { motion } from 'framer-motion'
import { Check, Gift } from 'lucide-react'
import { Link } from 'react-router-dom'
import { dailyMissions, missionKey } from '../lib/arena'
import { celebrate } from '../lib/bus'
import { dayKey, useProgress } from '../lib/progress'

/** Le tre missioni del giorno: si completano giocando e si riscuotono con un clic. */
export function Missions({ className = '' }: { className?: string }) {
  const { p, addXp, flag } = useProgress()
  const day = dayKey()
  const list = dailyMissions(p, day)
  return (
    <ul className={`flex flex-col ${className}`}>
      {list.map((m) => {
        const done = m.value >= m.goal
        const claimed = (p.flags[missionKey(day, m.id)] ?? 0) > 0
        return (
          <li key={m.id} className="flex min-h-[62px] items-center gap-3 border-b border-rule py-2.5 last:border-0">
            <span className="relative grid h-11 w-11 shrink-0 place-items-center" role="img" aria-label={`${m.value} su ${m.goal}`}>
              <svg viewBox="0 0 44 44" className="absolute inset-0" aria-hidden>
                <circle cx="22" cy="22" r="18" fill={claimed ? 'var(--color-yellow)' : '#fff'} stroke="var(--color-rule)" strokeWidth="5" />
                <motion.circle cx="22" cy="22" r="18" fill="none" stroke="var(--color-ink)" strokeWidth="5" transform="rotate(-90 22 22)" strokeDasharray={113.1} initial={false} animate={{ strokeDashoffset: 113.1 * (1 - m.value / m.goal) }} />
              </svg>
              <span className="relative text-[13px] font-bold">{claimed ? <Check size={18} strokeWidth={3} /> : `${m.value}/${m.goal}`}</span>
            </span>
            {done ? (
              <span className={`min-w-0 flex-1 text-[15px] font-medium leading-snug ${claimed ? 'text-lead' : ''}`}>{m.text}</span>
            ) : (
              <Link to={m.to} className="tocco-largo min-w-0 flex-1 text-[15px] font-medium leading-snug underline decoration-rule decoration-2 underline-offset-4 hover:decoration-pink">
                {m.text}
              </Link>
            )}
            {done && !claimed ? (
              <motion.button
                initial={{ scale: 0.7 }}
                animate={{ scale: 1 }}
                onClick={(e) => {
                  celebrate(e.currentTarget, 0.9)
                  flag(missionKey(day, m.id))
                  flag('missioni')
                  addXp(m.xp)
                }}
                className="btn btn-sm btn-yellow shrink-0"
              >
                <Gift size={15} /> Prendi {m.xp} XP
              </motion.button>
            ) : (
              <span className="shrink-0 text-[13px] font-semibold text-lead">{claimed ? 'riscossa' : `${m.xp} XP`}</span>
            )}
          </li>
        )
      })}
    </ul>
  )
}

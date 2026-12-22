import { motion } from 'framer-motion'

export function Pseudocode({ lines, active }: { lines: string[]; active?: number }) {
  return (
    <div className="overflow-hidden rounded-2xl border-2 border-ink bg-ink text-white shadow-[5px_5px_0_var(--accent,#ff3d9a)]">
      <div className="flex items-center gap-1.5 border-b-2 border-white/10 px-3 py-2" aria-hidden>
        <span className="h-2.5 w-2.5 rounded-full bg-pink" />
        <span className="h-2.5 w-2.5 rounded-full bg-yellow" />
        <span className="h-2.5 w-2.5 rounded-full bg-green" />
        <span className="ml-2 text-[11px] font-bold text-white/50">pseudocodice del corso</span>
      </div>
      <ol className="overflow-x-auto py-2 font-mono text-[12.5px] leading-[1.75]" aria-label="Pseudocodice">
        {lines.map((l, i) => {
          const isActive = active === i + 1
          const [code, comment] = l.split('▷')
          return (
            <li key={i} className="relative flex whitespace-pre pr-3" aria-current={isActive ? 'step' : undefined}>
              {isActive && <motion.div layoutId="pc-hl" className="absolute inset-y-0 left-1 right-1 rounded-md bg-yellow" transition={{ type: 'spring', stiffness: 520, damping: 40 }} />}
              <span className={`relative w-8 shrink-0 select-none pr-2 text-right ${isActive ? 'font-bold text-ink' : 'text-white/30'}`}>{l.trim() ? i + 1 : ''}</span>
              <span className={`relative ${isActive ? 'font-bold text-ink' : 'text-white/90'}`}>
                {code}
                {comment !== undefined && <span className={isActive ? 'text-ink/60' : 'text-pink'}>▷{comment}</span>}
              </span>
            </li>
          )
        })}
      </ol>
    </div>
  )
}

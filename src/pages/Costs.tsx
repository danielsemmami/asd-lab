import { motion } from 'framer-motion'
import { EyeOff, Search } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { T } from '../components/Tex'
import { algorithms, chapters } from '../content/chapters'
import { chInk, chOnInk, chVars } from '../lib/palette'

// classe di crescita di una stringa di costo → colore (il testo resta la codifica principale)
const CLASSES: { re: RegExp; label: string; bg: string; fg: string }[] = [
  { re: /n\s*!|\dⁿ|2\^|[23]ⁿ|exp/i, label: 'esponenziale', bg: '#dc2434', fg: '#fff' },
  { re: /n³|n\^3/, label: 'cubico', bg: '#ff6a2b', fg: '#1d1b4b' },
  { re: /n²|n\^2|nm|n\s*·\s*m/, label: 'quadratico', bg: '#ffd60a', fg: '#1d1b4b' },
  { re: /n\s*log|m\s*log|n\^1\.|n\^log/, label: 'quasi lineare', bg: '#7445e8', fg: '#fff' },
  { re: /n\s*\+\s*m|n\s*\+\s*k|d\(n|\bn\b|\bm\b|\bk\b/, label: 'lineare', bg: '#0a6fd6', fg: '#fff' },
  { re: /log/, label: 'logaritmico', bg: '#009aa1', fg: '#1d1b4b' },
  { re: /1|α/, label: 'costante', bg: '#00a35c', fg: '#1d1b4b' },
]
const classOf = (s?: string) => (s ? (CLASSES.find((c) => c.re.test(s)) ?? null) : null)

function Cost({ s, hidden, onReveal }: { s?: string; hidden: boolean; onReveal: () => void }) {
  if (!s) return <span className="text-lead/50">—</span>
  const c = classOf(s)
  if (hidden)
    return (
      <button onClick={onReveal} className="hatch h-7 min-w-16 rounded-lg border-2 border-dashed border-ink/40 px-2 text-xs font-bold text-lead hover:border-ink" aria-label="Scopri il costo">
        ?
      </button>
    )
  return (
    <motion.span initial={{ rotateX: 90 }} animate={{ rotateX: 0 }} className="inline-block whitespace-nowrap rounded-lg border-2 border-ink px-2 py-0.5 font-mono text-[13px] font-bold" style={{ background: c ? c.bg : 'white', color: c ? c.fg : undefined }} title={c?.label}>
      <T s={s} />
    </motion.span>
  )
}

export default function Costs() {
  const [q, setQ] = useState('')
  const [quiz, setQuiz] = useState(false)
  const [shown, setShown] = useState<Set<string>>(new Set())

  const filtered = useMemo(() => {
    const t = q.trim().toLowerCase()
    return chapters
      .map((c) => ({
        c,
        algs: algorithms.filter((a) => a.chapter === c.n && a.costs?.length && (!t || a.name.toLowerCase().includes(t) || a.costs!.some((r) => r.op.toLowerCase().includes(t)))),
      }))
      .filter((x) => x.algs.length)
  }, [q])

  const reveal = (k: string) => setShown((s) => new Set(s).add(k))

  return (
    <div>
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-[clamp(34px,4.6vw,52px)] font-black leading-none" style={{ fontStretch: '118%' }}>
            Tabella dei costi
          </h1>
          <p className="mt-2 max-w-[60ch] text-[17px] text-ink-soft">Qui trovi quanto costano tutti gli algoritmi e le strutture dati dell’app. Se vuoi ripassarli, premi “Copri i costi”: li nascondi e poi li scopri uno alla volta.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <label className="relative">
            <span className="sr-only">Cerca un algoritmo</span>
            <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-lead" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cerca: heap, Dijkstra…" className="field !pl-9" />
          </label>
          <button
            onClick={() => {
              setQuiz((x) => !x)
              setShown(new Set())
            }}
            aria-pressed={quiz}
            className={`btn ${quiz ? 'btn-yellow' : ''}`}
          >
            <EyeOff size={16} /> {quiz ? 'Scopri tutto' : 'Copri i costi'}
          </button>
        </div>
      </header>

      <div className="mt-4 flex flex-wrap gap-1.5 text-xs font-bold" aria-label="Legenda dei colori">
        {[...CLASSES].reverse().map((c) => (
          <span key={c.label} className="rounded-full border-2 border-ink px-2 py-0.5" style={{ background: c.bg, color: c.fg }}>
            {c.label}
          </span>
        ))}
      </div>

      <div className="mt-6 flex flex-col gap-7">
        {filtered.map(({ c, algs }) => (
          <section key={c.n} className="paper overflow-hidden" style={chVars(c.n)} aria-labelledby={`costs-${c.n}`}>
            <h2 id={`costs-${c.n}`} className="flex items-center gap-3 border-b-2 border-ink px-4 py-2.5 font-display text-xl font-black" style={{ background: chInk(c.n), color: chOnInk(c.n) }}>
              <span className="grid h-8 w-8 place-items-center rounded-lg border-2 border-ink bg-white font-mono text-sm text-ink">{c.n}</span>
              {c.title}
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-paper text-left text-xs text-ink-soft">
                    <th scope="col" className="px-4 py-2 font-extrabold">Algoritmo / operazione</th>
                    <th scope="col" className="px-3 py-2 font-extrabold">Ottimo</th>
                    <th scope="col" className="px-3 py-2 font-extrabold">Medio</th>
                    <th scope="col" className="px-3 py-2 font-extrabold">Pessimo</th>
                    <th scope="col" className="px-3 py-2 font-extrabold">Note</th>
                  </tr>
                </thead>
                <tbody>
                  {algs.flatMap((a) =>
                    a.costs!.map((row, k) => {
                      const key = `${a.id}:${k}`
                      return (
                        <tr key={key} className={`border-t-2 ${k === 0 ? 'border-ink/20' : 'border-paper-deep'}`}>
                          <th scope="row" className="px-4 py-2 text-left font-semibold">
                            {k === 0 && a.costs!.length > 1 && (
                              <Link to={`/algoritmo/${a.id}?vista=teoria`} className="mb-0.5 block text-xs font-black text-ink-soft hover:text-ink hover:underline">
                                {a.name}
                              </Link>
                            )}
                            {a.costs!.length === 1 ? (
                              <Link to={`/algoritmo/${a.id}?vista=teoria`} className="hover:underline">
                                {row.op}
                              </Link>
                            ) : (
                              row.op
                            )}
                          </th>
                          {(['best', 'avg', 'worst'] as const).map((col) => (
                            <td key={col} className="px-3 py-2">
                              <Cost s={row[col]} hidden={quiz && !shown.has(`${key}:${col}`)} onReveal={() => reveal(`${key}:${col}`)} />
                            </td>
                          ))}
                          <td className="px-3 py-2 text-xs text-ink-soft">{row.note ?? ''}</td>
                        </tr>
                      )
                    }),
                  )}
                </tbody>
              </table>
            </div>
          </section>
        ))}
        {!filtered.length && <p className="paper-flat p-6 text-center font-semibold">Nessun algoritmo corrisponde a “{q}”. Prova con un altro nome.</p>}
      </div>
    </div>
  )
}

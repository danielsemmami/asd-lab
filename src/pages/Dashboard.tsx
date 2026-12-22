import { scaleBand, scaleLinear } from 'd3-scale'
import { motion } from 'framer-motion'
import { RotateCcw } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { AchIcon } from '../components/AchIcon'
import { LineChart } from '../components/LineChart'
import { chapters } from '../content/chapters'
import { FORMATS, librettoStats, weekKey, weekTheme } from '../lib/arena'
import { chInk, chOnInk } from '../lib/palette'
import { chapterMastery } from '../lib/mastery'
import { ACHIEVEMENTS, dayKey, totalOk, totalTries, useProgress } from '../lib/progress'

const STICKER: [string, string][] = [
  ['#ffd60a', '#1d1b4b'],
  ['#ff3d9a', '#1d1b4b'],
  ['#0a6fd6', '#fff'],
  ['#00a35c', '#1d1b4b'],
  ['#7445e8', '#fff'],
  ['#ff6a2b', '#1d1b4b'],
]

function daysBack(n: number) {
  const out: string[] = []
  const d = new Date()
  for (let i = n - 1; i >= 0; i--) {
    const x = new Date(d)
    x.setDate(d.getDate() - i)
    out.push(dayKey(x))
  }
  return out
}

/* ---------------------------------------------------------- XP 30 giorni */
function XpBars() {
  const { p } = useProgress()
  const days = daysBack(30)
  const data = days.map((d) => ({ d, xp: p.log[d]?.xp ?? 0 }))
  const W = 640
  const H = 200
  const M = { l: 36, r: 8, t: 12, b: 26 }
  const x = scaleBand<string>().domain(days).range([M.l, W - M.r]).padding(0.22)
  const max = Math.max(20, ...data.map((v) => v.xp))
  const y = scaleLinear().domain([0, max]).nice().range([H - M.b, M.t])
  const total = data.reduce((s, v) => s + v.xp, 0)
  const best = data.reduce((a, b) => (b.xp > a.xp ? b : a), data[0])
  const [hov, setHov] = useState<string | null>(null)
  const h = data.find((v) => v.d === hov)
  return (
    <figure className="m-0">
      <svg viewBox={`0 0 ${W} ${H}`} className="block w-full" role="img" aria-labelledby="xp-t xp-d">
        <title id="xp-t">XP guadagnati negli ultimi 30 giorni</title>
        <desc id="xp-d">{`Totale ${total} XP; giorno migliore ${best.d} con ${best.xp} XP.`}</desc>
        {y.ticks(4).map((t) => (
          <g key={t}>
            <line x1={M.l} x2={W - M.r} y1={y(t)} y2={y(t)} stroke="#cdc8e6" strokeDasharray="2 4" />
            <text x={M.l - 6} y={y(t)} dy="0.32em" textAnchor="end" fontSize={11} fontWeight={600} fill="#4a477a">
              {t}
            </text>
          </g>
        ))}
        {data.map((v, i) => (
          <g key={v.d} onMouseEnter={() => setHov(v.d)} onMouseLeave={() => setHov(null)}>
            <rect x={x(v.d)} y={M.t} width={x.bandwidth()} height={H - M.b - M.t} fill="transparent" />
            <motion.rect x={x(v.d)} width={x.bandwidth()} rx={3} fill={v.d === dayKey() ? '#ff3d9a' : '#0a6fd6'} stroke="#1d1b4b" strokeWidth={v.xp ? 1.5 : 0} initial={{ y: H - M.b, height: 0 }} animate={{ y: y(v.xp), height: H - M.b - y(v.xp) }} transition={{ delay: i * 0.015, type: 'spring', stiffness: 160, damping: 20 }} />
            {i % 5 === 4 && (
              <text x={x(v.d)! + x.bandwidth() / 2} y={H - 8} textAnchor="middle" fontSize={10} fontWeight={600} fill="#4a477a">
                {Number(v.d.slice(8))}/{Number(v.d.slice(5, 7))}
              </text>
            )}
          </g>
        ))}
        <line x1={M.l} x2={W - M.r} y1={H - M.b} y2={H - M.b} stroke="#1d1b4b" strokeWidth={2} />
      </svg>
      <figcaption className="mt-1 h-5 text-sm font-semibold text-ink-soft" aria-live="polite">
        {h ? `${new Date(h.d).toLocaleDateString('it-IT', { weekday: 'long', day: 'numeric', month: 'long' })}: ${h.xp} XP${p.log[h.d] ? `, ${p.log[h.d].ok} giuste su ${p.log[h.d].tries}` : ''}` : `${total} XP in 30 giorni${best.xp ? `, record in un giorno: ${best.xp}` : ''}.`}
      </figcaption>
    </figure>
  )
}

/* ---------------------------------------------------------- calendario */
function Heatmap() {
  const { p } = useProgress()
  const weeks = 24
  const today = new Date()
  // la prima colonna parte da un lunedì
  const first = new Date(today)
  first.setDate(today.getDate() - ((today.getDay() + 6) % 7) - (weeks - 1) * 7)
  const cells: { d: string; xp: number; future: boolean }[] = []
  for (let i = 0; i < weeks * 7; i++) {
    const x = new Date(first)
    x.setDate(first.getDate() + i)
    const k = dayKey(x)
    cells.push({ d: k, xp: p.log[k]?.xp ?? (p.days.includes(k) ? 5 : 0), future: x > today })
  }
  const STEPS = ['#ffffff', '#cfe3fb', '#7fb2ee', '#0a6fd6', '#0b3d86'] // un solo inchiostro, dal chiaro allo scuro
  const step = (xp: number) => (xp === 0 ? 0 : xp < 60 ? 1 : xp < 150 ? 2 : xp < 300 ? 3 : 4)
  const color = (xp: number) => STEPS[step(xp)]
  const [hov, setHov] = useState<{ d: string; xp: number } | null>(null)
  const active = cells.filter((c) => c.xp > 0).length
  return (
    <div>
      <div className="flex gap-2">
        <div className="grid grid-rows-7 gap-[3px] pt-0 text-[10px] font-bold text-lead" aria-hidden>
          {['L', '', 'M', '', 'V', '', 'D'].map((d, i) => (
            <span key={i} className="flex h-[14px] items-center">
              {d}
            </span>
          ))}
        </div>
        <div className="grid min-w-0 grid-flow-col grid-rows-7 gap-[3px] overflow-x-auto" role="img" aria-label={`Calendario di studio: ${active} giorni attivi nelle ultime ${weeks} settimane`}>
          {cells.map((c) => (
            <span key={c.d} onMouseEnter={() => !c.future && setHov(c)} onMouseLeave={() => setHov(null)} className={`h-[14px] w-[14px] rounded-[3px] border ${c.future ? 'border-transparent' : hov?.d === c.d ? 'border-ink outline-2 outline-ink' : 'border-ink/40'}`} style={{ background: c.future ? 'transparent' : color(c.xp) }} />
          ))}
        </div>
      </div>
      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-[13.5px] font-semibold text-ink-soft">
        <span>{hov ? `${new Date(`${hov.d}T12:00:00`).toLocaleDateString('it-IT', { day: 'numeric', month: 'long' })}: ${hov.xp} XP` : `${active} ${active === 1 ? 'giorno attivo' : 'giorni attivi'} in ${weeks} settimane`}</span>
        <span className="flex items-center gap-1.5" aria-hidden>
          0 {STEPS.map((c) => <span key={c} className="h-3 w-3 rounded-[3px] border border-ink/40" style={{ background: c }} />)} 300 XP e oltre
        </span>
      </div>
    </div>
  )
}

/* ---------------------------------------------------------- pagina */
export default function Dashboard() {
  const { p, level, streakDays, reset } = useProgress()
  const ok = totalOk(p)
  const tries = totalTries(p)
  const pct = Math.round(((p.xp - level.from) / (level.to - level.from)) * 100)

  const perChapter = useMemo(() => chapters.map((c) => ({ c, ...chapterMastery(p, c.n) })), [p])
  const weakest = [...perChapter].filter((x) => x.tries > 0).sort((a, b) => a.m - b.m).slice(0, 3)
  const lib = librettoStats(p)
  const got = ACHIEVEMENTS.filter((a) => p.ach[a.id]).sort((a, b) => p.ach[b.id] - p.ach[a.id])
  const todo = ACHIEVEMENTS.filter((a) => !p.ach[a.id])
    .map((a) => ({ a, v: Math.min(a.goal, a.got(p, streakDays)) }))
    .sort((x, y) => y.v / y.a.goal - x.v / x.a.goal)
  const weekBest = p.best[`settimana:${weekKey()}`]
  const exams = p.exams.map((e, i) => [i + 1, Math.round((e.score / e.total) * 30)] as [number, number])

  return (
    <div>
      <header className="paper grid grid-cols-1 items-center gap-x-9 gap-y-5 p-6 md:grid-cols-[auto_minmax(0,1fr)] md:p-8" style={{ ['--shadow' as string]: '#7445e8' }}>
        <svg width={150} height={150} viewBox="0 0 150 150" role="img" aria-label={`Livello ${level.n}, ${pct}% verso il prossimo`}>
          <circle cx={75} cy={75} r={62} fill="white" stroke="#1d1b4b" strokeWidth={3} />
          <circle cx={75} cy={75} r={54} fill="none" stroke="#e8e4f7" strokeWidth={12} />
          <motion.circle cx={75} cy={75} r={54} fill="none" stroke="#7445e8" strokeWidth={12} strokeLinecap="round" transform="rotate(-90 75 75)" strokeDasharray={2 * Math.PI * 54} initial={{ strokeDashoffset: 2 * Math.PI * 54 }} animate={{ strokeDashoffset: 2 * Math.PI * 54 * (1 - pct / 100) }} transition={{ duration: 1.2, ease: 'easeOut' }} />
          <text x={75} y={75} dy="0.35em" textAnchor="middle" fontSize={54} fontWeight={900} fill="#1d1b4b" style={{ fontFamily: "'Anybody Variable'", fontStretch: '130%' }}>
            {level.n}
          </text>
        </svg>
        <div className="min-w-0">
          <h1 className="font-display text-[clamp(32px,5vw,60px)] font-black leading-[0.95] [overflow-wrap:anywhere]" style={{ fontStretch: '118%' }}>
            {level.name}
          </h1>
          <p className="mt-3 max-w-[62ch] text-[17px] leading-relaxed text-ink-soft">
            Hai <b className="text-ink">{p.xp} XP</b>, al livello {level.n + 1} ne mancano {level.to - p.xp}.{' '}
            {tries > 0 ? (
              <>
                Finora <b className="text-ink">{ok} risposte giuste su {tries}</b> ({Math.round((ok / tries) * 100)}%), la serie più lunga è di {p.bestCombo} e studi da {streakDays === 1 ? 'un giorno' : `${streakDays} giorni di fila`}.
              </>
            ) : (
              'Rispondi al primo esercizio e questa pagina comincia a riempirsi.'
            )}
          </p>
          {weakest.length > 0 && (
            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              <span className="font-bold">Da ripassare per primi:</span>
              {weakest.map((w) => (
                <Link key={w.c.n} to={`/esercizi?cap=${w.c.n}`} className="btn btn-sm" style={{ background: chInk(w.c.n), color: chOnInk(w.c.n) }}>
                  {w.c.short}, {w.m}%
                </Link>
              ))}
            </div>
          )}
        </div>
      </header>

      <div className="mt-7 grid grid-cols-1 gap-6 xl:grid-cols-2">
        <section className="paper p-5" style={{ ['--shadow' as string]: '#0a6fd6' }}>
          <h2 className="font-display text-2xl font-black">Ultimi 30 giorni</h2>
          <div className="mt-3">
            <XpBars />
          </div>
        </section>
        <section className="paper p-5" style={{ ['--shadow' as string]: '#009aa1' }}>
          <h2 className="font-display text-2xl font-black">Calendario di studio</h2>
          <div className="mt-4">
            <Heatmap />
          </div>
        </section>
      </div>

      <section className="paper mt-7 p-5" style={{ ['--shadow' as string]: '#ffd60a' }}>
        <h2 className="font-display text-2xl font-black">Padronanza per capitolo</h2>
        <p className="mt-1 text-sm text-ink-soft">Media tra esercizi e prove guidate del capitolo.</p>
        <ul className="mt-4 grid grid-cols-1 gap-2.5 gap-x-8 md:grid-cols-2">
          {perChapter.map(({ c, m, tries: t }) => (
            <li key={c.n}>
              <Link to={`/capitolo/${c.n}`} className="group grid grid-cols-[28px_minmax(0,1fr)_44px] items-center gap-3">
                <span className="grid h-7 w-7 place-items-center rounded-lg border-2 border-ink font-mono text-xs font-black" style={{ background: chInk(c.n), color: chOnInk(c.n) }}>
                  {c.n}
                </span>
                <span>
                  <span className="block truncate text-sm font-bold group-hover:underline">{c.title}</span>
                  <span className="mt-1 block h-3 overflow-hidden rounded-full border-2 border-ink bg-white">
                    <motion.span className="block h-full" style={{ background: chInk(c.n) }} initial={{ width: 0 }} animate={{ width: `${m}%` }} transition={{ duration: 0.6 }} />
                  </span>
                </span>
                <span className="text-right font-mono text-sm font-black">{t ? `${m}%` : ''}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <div className="mt-7 grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <section className="paper p-5" style={{ ['--shadow' as string]: '#ff6a2b' }}>
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-display text-2xl font-black">Libretto</h2>
            <span className="font-bold">{lib.n ? `media ${lib.avg.toFixed(2).replace('.', ',')}` : 'nessun voto'}</span>
          </div>
          <ol className="mt-3 grid grid-cols-7 gap-1.5 sm:gap-2" aria-label="Voti per capitolo">
            {chapters.map((c) => {
              const v = p.libretto[c.n]
              return (
                <li key={c.n}>
                  <Link to={`/libretto/${c.n}`} aria-label={`${c.title}: ${v ? (v.lode ? '30 e lode' : v.v) : 'da sostenere'}`} title={c.title} className="grid h-14 place-items-center rounded-lg border-2 border-ink text-center transition hover:-translate-y-1" style={v ? { background: chInk(c.n), color: chOnInk(c.n) } : { background: '#fff' }}>
                    <span className={v ? 'font-display text-lg font-black leading-none' : 'text-[13px] font-bold text-lead'}>{v ? (v.lode ? '30L' : v.v) : c.n}</span>
                  </Link>
                </li>
              )
            })}
          </ol>
          <h2 className="mt-7 font-display text-2xl font-black">Simulazioni d'esame</h2>
          {exams.length >= 2 ? (
            <div className="mt-3">
              <LineChart series={[{ id: 'v', label: 'voto', color: '#ff6a2b', marker: 'circle', points: exams }]} title="Voti delle simulazioni" desc={`Voti delle ${exams.length} simulazioni consegnate; la linea rossa indica il 18.`} xLabel="simulazione" yLabel="voto" yMax={31} hline={{ y: 18, label: '18: sufficienza' }} height={260} fmtX={(x) => String(Math.round(x))} />
            </div>
          ) : (
            <p className="mt-3 text-ink-soft">
              {exams.length === 1 ? `Una simulazione consegnata, voto ${exams[0][1]}. Dalla seconda in poi qui compare l'andamento.` : 'Nessuna simulazione ancora.'}{' '}
              <Link to="/esame" className="font-bold text-pink-deep underline">
                Fanne una
              </Link>
              .
            </p>
          )}
        </section>
        <section className="paper p-5" style={{ ['--shadow' as string]: '#ff3d9a' }}>
          <h2 className="font-display text-2xl font-black">Record dell’arena</h2>
          <ul className="mt-2">
            {FORMATS.map((f) => (
              <li key={f.id} className="border-b border-rule last:border-0">
                <Link to={f.to} className="group flex min-h-10 items-center gap-3 py-1.5">
                  <span className="h-4 w-4 shrink-0 rounded border-2 border-ink transition-transform group-hover:rotate-45" style={{ background: f.ink }} aria-hidden />
                  <span className="min-w-0 flex-1 font-bold group-hover:underline">{f.name}</span>
                  <span className={p.best[f.id] === undefined ? 'text-[14px] text-lead' : 'font-bold'}>{p.best[f.id] === undefined ? 'mai provato' : `${p.best[f.id]} ${f.unit[p.best[f.id] === 1 ? 0 : 1]}`}</span>
                </Link>
              </li>
            ))}
            {weekBest !== undefined && (
              <li className="border-t border-rule">
                <Link to="/arena/settimana" className="group flex min-h-10 items-center gap-3 py-1.5">
                  <span className="h-4 w-4 shrink-0 rounded border-2 border-ink" style={{ background: weekTheme().ink }} aria-hidden />
                  <span className="min-w-0 flex-1 font-bold group-hover:underline">{weekTheme().name}</span>
                  <span className="font-bold">{weekBest} su 10</span>
                </Link>
              </li>
            )}
          </ul>
        </section>
      </div>

      <section className="mt-12" aria-labelledby="traguardi">
        <h2 id="traguardi" className="font-display text-3xl font-black">
          {got.length} traguardi su {ACHIEVEMENTS.length}
        </h2>
        {got.length > 0 && (
          <ul className="mt-5 flex flex-wrap gap-x-4 gap-y-5">
            {got.map((a, i) => (
              <motion.li key={a.id} whileHover={{ rotate: 0, y: -5, scale: 1.04 }} initial={false} animate={{ rotate: ((i * 37) % 7) - 3 }} transition={{ type: 'spring', stiffness: 400, damping: 15 }} className="flex w-[168px] flex-col items-center rounded-2xl border-2 border-ink bg-white p-3 pb-3.5 text-center shadow-[3px_4px_0_#1d1b4b]">
                <span className="grid h-16 w-16 place-items-center rounded-full border-2 border-ink" style={{ background: STICKER[i % STICKER.length][0], color: STICKER[i % STICKER.length][1] }}>
                  <AchIcon name={a.icon} size={30} />
                </span>
                <span className="mt-2.5 font-display text-[17px] font-black leading-[1.05]">{a.title}</span>
                <span className="mt-1 text-[13px] leading-snug text-ink-soft">{a.desc}</span>
              </motion.li>
            ))}
          </ul>
        )}
        {todo.length > 0 && (
          <>
            <h3 className="mt-9 font-display text-xl font-black">Ancora da prendere, dai più vicini</h3>
            <ul className="mt-2 grid grid-cols-1 gap-x-8 md:grid-cols-2">
              {todo.map(({ a, v }) => (
                <li key={a.id} className="grid grid-cols-[minmax(0,1fr)_108px] items-center gap-4 border-b border-rule py-3">
                  <span>
                    <span className="block font-bold leading-tight">{a.title}</span>
                    <span className="block text-[14px] leading-snug text-ink-soft">{a.desc}</span>
                  </span>
                  <span role="img" aria-label={`${v} su ${a.goal}`}>
                    <span className="block text-right text-[13.5px] font-bold">
                      {v} / {a.goal}
                    </span>
                    <span className="mt-1 block h-2.5 overflow-hidden rounded-full border-[1.5px] border-ink bg-white">
                      <span className="block h-full bg-yellow" style={{ width: `${(v / a.goal) * 100}%` }} />
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>

      <section className="mt-10 rounded-2xl border-2 border-dashed border-red/50 p-5">
        <h2 className="font-display text-lg font-black">Ricomincia da zero</h2>
        <p className="mt-1 text-sm text-ink-soft">I progressi sono salvati solo su questo dispositivo: per farne una copia o portarli altrove c’è la pagina <Link to="/telefono" className="font-bold underline decoration-2 underline-offset-2">App per il telefono</Link>. Azzerarli cancella XP, traguardi, record e storico, senza possibilità di recupero.</p>
        <button
          onClick={() => {
            if (window.confirm('Cancellare tutti i progressi salvati in questo browser? Non si può annullare.')) reset()
          }}
          className="btn btn-sm mt-3 !bg-red-soft"
        >
          <RotateCcw size={14} /> Azzera i progressi
        </button>
      </section>
    </div>
  )
}

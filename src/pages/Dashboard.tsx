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
  ['#f7bf3c', '#15213a'],
  ['#ee829c', '#15213a'],
  ['#1c73b3', '#fff'],
  ['#6fc27a', '#15213a'],
  ['#7550cf', '#fff'],
  ['#f29c55', '#15213a'],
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
        <desc id="xp-d">{`In tutto ${total} XP. Il giorno migliore è il ${best.d}, con ${best.xp} XP.`}</desc>
        {y.ticks(4).map((t) => (
          <g key={t}>
            <line x1={M.l} x2={W - M.r} y1={y(t)} y2={y(t)} stroke="#dfe5ee" strokeDasharray="2 4" />
            <text x={M.l - 6} y={y(t)} dy="0.32em" textAnchor="end" fontSize={11} fontWeight={600} fill="#3b4863">
              {t}
            </text>
          </g>
        ))}
        {data.map((v, i) => (
          <g key={v.d} onMouseEnter={() => setHov(v.d)} onMouseLeave={() => setHov(null)}>
            <rect x={x(v.d)} y={M.t} width={x.bandwidth()} height={H - M.b - M.t} fill="transparent" />
            <motion.rect x={x(v.d)} width={x.bandwidth()} rx={3} fill={v.d === dayKey() ? '#ee829c' : '#1c73b3'} stroke="#15213a" strokeWidth={v.xp ? 1.5 : 0} initial={{ y: H - M.b, height: 0 }} animate={{ y: y(v.xp), height: H - M.b - y(v.xp) }} transition={{ delay: i * 0.015, type: 'spring', stiffness: 160, damping: 20 }} />
            {i % 5 === 4 && (
              <text x={x(v.d)! + x.bandwidth() / 2} y={H - 8} textAnchor="middle" fontSize={10} fontWeight={600} fill="#3b4863">
                {Number(v.d.slice(8))}/{Number(v.d.slice(5, 7))}
              </text>
            )}
          </g>
        ))}
        <line x1={M.l} x2={W - M.r} y1={H - M.b} y2={H - M.b} stroke="#15213a" strokeWidth={2} />
      </svg>
      <figcaption className="mt-1 h-5 text-sm font-medium text-ink-soft" aria-live="polite">
        {h ? `${new Date(h.d).toLocaleDateString('it-IT', { weekday: 'long', day: 'numeric', month: 'long' })}, ${h.xp} XP${p.log[h.d] ? `, ${p.log[h.d].ok} giuste su ${p.log[h.d].tries}` : ''}` : `${total} XP in 30 giorni${best.xp ? `, con un massimo di ${best.xp} in un giorno` : ''}.`}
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
  const STEPS = ['#ffffff', '#d3ecfc', '#7cc4ea', '#1c73b3', '#24506b'] // un solo inchiostro, dal chiaro allo scuro
  const step = (xp: number) => (xp === 0 ? 0 : xp < 60 ? 1 : xp < 150 ? 2 : xp < 300 ? 3 : 4)
  const color = (xp: number) => STEPS[step(xp)]
  const [hov, setHov] = useState<{ d: string; xp: number } | null>(null)
  const active = cells.filter((c) => c.xp > 0).length
  return (
    <div>
      <div className="flex gap-2">
        <div className="grid grid-rows-7 gap-[3px] pt-0 text-[10px] font-semibold text-lead" aria-hidden>
          {['L', '', 'M', '', 'V', '', 'D'].map((d, i) => (
            <span key={i} className="flex h-[14px] items-center">
              {d}
            </span>
          ))}
        </div>
        <div className="grid min-w-0 grid-flow-col grid-rows-7 gap-[3px] overflow-x-auto" role="img" aria-label={`Calendario di studio, ${active} giorni attivi nelle ultime ${weeks} settimane`}>
          {cells.map((c) => (
            <span key={c.d} onMouseEnter={() => !c.future && setHov(c)} onMouseLeave={() => setHov(null)} className={`h-[14px] w-[14px] rounded-[3px] border ${c.future ? 'border-transparent' : hov?.d === c.d ? 'border-ink outline-2 outline-ink' : 'border-ink/40'}`} style={{ background: c.future ? 'transparent' : color(c.xp) }} />
          ))}
        </div>
      </div>
      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-[13.5px] font-medium text-ink-soft">
        <span>{hov ? `${new Date(`${hov.d}T12:00:00`).toLocaleDateString('it-IT', { day: 'numeric', month: 'long' })}, ${hov.xp} XP` : `${active} ${active === 1 ? 'giorno attivo' : 'giorni attivi'} in ${weeks} settimane`}</span>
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
      <header className="rounded-[18px] bg-[#d6cff2] grid grid-cols-1 items-center gap-x-9 gap-y-5 p-6 md:grid-cols-[auto_minmax(0,1fr)] md:p-8">
        <svg width={150} height={150} viewBox="0 0 150 150" role="img" aria-label={`Livello ${level.n}, ${pct}% verso il prossimo`}>
          <circle cx={75} cy={75} r={62} fill="white" />
          <circle cx={75} cy={75} r={54} fill="none" stroke="#e4eaf2" strokeWidth={12} />
          <motion.circle cx={75} cy={75} r={54} fill="none" stroke="#57b857" strokeWidth={12} strokeLinecap="round" transform="rotate(-90 75 75)" strokeDasharray={2 * Math.PI * 54} initial={{ strokeDashoffset: 2 * Math.PI * 54 }} animate={{ strokeDashoffset: 2 * Math.PI * 54 * (1 - pct / 100) }} transition={{ duration: 1.2, ease: 'easeOut' }} />
          <text x={75} y={75} dy="0.35em" textAnchor="middle" fontSize={54} fontWeight={600} fill="#15213a" style={{ fontFamily: "'Literata Variable'" }}>
            {level.n}
          </text>
        </svg>
        <div className="min-w-0">
          <h1 className="font-display text-[clamp(32px,5vw,54px)] font-semibold leading-[1.12] [overflow-wrap:anywhere]">
            {level.name}
          </h1>
          <p className="mt-3 max-w-[62ch] text-[17px] leading-relaxed">
            Hai <b className="text-ink">{p.xp} XP</b>, al livello {level.n + 1} ne mancano {level.to - p.xp}.{' '}
            {tries > 0 ? (
              <>
                Finora <b className="text-ink">{ok} risposte giuste su {tries}</b> ({Math.round((ok / tries) * 100)}%), la serie più lunga è di {p.bestCombo} e studi da {streakDays === 1 ? 'un giorno' : `${streakDays} giorni di fila`}.
              </>
            ) : (
              'Quando farai il primo esercizio questa pagina comincerà a riempirsi.'
            )}
          </p>
          {weakest.length > 0 && (
            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              <span className="font-semibold">Potresti ripassare</span>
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
        <section className="paper p-5">
          <h2 className="font-display text-2xl font-semibold">Ultimi 30 giorni</h2>
          <div className="mt-3">
            <XpBars />
          </div>
        </section>
        <section className="paper p-5">
          <h2 className="font-display text-2xl font-semibold">Calendario di studio</h2>
          <div className="mt-4">
            <Heatmap />
          </div>
        </section>
      </div>

      <section className="paper mt-7 p-5">
        <h2 className="font-display text-2xl font-semibold">Quanto sai di ogni capitolo</h2>
        <p className="mt-1 text-sm text-ink-soft">Tiene conto degli esercizi e degli algoritmi che hai provato a fare.</p>
        <ul className="mt-4 grid grid-cols-1 gap-2.5 gap-x-8 md:grid-cols-2">
          {perChapter.map(({ c, m, tries: t }) => (
            <li key={c.n}>
              <Link to={`/capitolo/${c.n}`} className="group grid grid-cols-[28px_minmax(0,1fr)_44px] items-center gap-3">
                <span className="grid h-7 w-7 place-items-center rounded-lg border-[1.5px] border-line font-mono text-xs font-bold" style={{ background: chInk(c.n), color: chOnInk(c.n) }}>
                  {c.n}
                </span>
                <span>
                  <span className="block truncate text-sm font-semibold group-hover:underline">{c.title}</span>
                  <span className="mt-1 block h-3 overflow-hidden rounded-full border-[1.5px] border-line bg-white">
                    <motion.span className="block h-full" style={{ background: chInk(c.n) }} initial={{ width: 0 }} animate={{ width: `${m}%` }} transition={{ duration: 0.6 }} />
                  </span>
                </span>
                <span className="text-right font-mono text-sm font-bold">{t ? `${m}%` : ''}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <div className="mt-7 grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <section className="paper p-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-display text-2xl font-semibold">Libretto</h2>
            <span className="font-semibold">{lib.n ? `media ${lib.avg.toFixed(2).replace('.', ',')}` : 'nessun voto'}</span>
          </div>
          <ol className="mt-3 grid grid-cols-7 gap-1.5 sm:gap-2" aria-label="Voti per capitolo">
            {chapters.map((c) => {
              const v = p.libretto[c.n]
              return (
                <li key={c.n}>
                  <Link to={`/libretto/${c.n}`} aria-label={`${c.title}, ${v ? (v.lode ? '30 e lode' : v.v) : 'ancora da fare'}`} title={c.title} className="grid h-14 place-items-center rounded-lg border-[1.5px] border-line text-center transition" style={v ? { background: chInk(c.n), color: chOnInk(c.n) } : { background: '#fff' }}>
                    <span className={v ? 'font-display text-lg font-semibold leading-none' : 'text-[13px] font-semibold text-lead'}>{v ? (v.lode ? '30L' : v.v) : c.n}</span>
                  </Link>
                </li>
              )
            })}
          </ol>
          <h2 className="mt-7 font-display text-2xl font-semibold">Prove d’esame</h2>
          {exams.length >= 2 ? (
            <div className="mt-3">
              <LineChart series={[{ id: 'v', label: 'voto', color: '#f29c55', marker: 'circle', points: exams }]} title="Voti delle prove d’esame" desc={`Voti delle ${exams.length} prove consegnate. La linea rossa indica il 18.`} xLabel="simulazione" yLabel="voto" yMax={31} hline={{ y: 18, label: 'sufficienza' }} height={260} fmtX={(x) => String(Math.round(x))} />
            </div>
          ) : (
            <p className="mt-3 text-ink-soft">
              {exams.length === 1 ? `Ne hai consegnata una e hai preso ${exams[0][1]}. Dalla seconda in poi qui vedrai come stai andando.` : 'Non ne hai ancora fatte.'}{' '}
              <Link to="/esame" className="font-semibold text-pink-deep underline">
                Provane una
              </Link>
              .
            </p>
          )}
        </section>
        <section className="paper p-5">
          <h2 className="font-display text-2xl font-semibold">I tuoi record nei giochi</h2>
          <ul className="mt-2">
            {FORMATS.map((f) => (
              <li key={f.id} className="border-b border-rule last:border-0">
                <Link to={f.to} className="group flex min-h-10 items-center gap-3 py-1.5">
                  <span className="h-3.5 w-3.5 shrink-0 rounded-full" style={{ background: f.ink }} aria-hidden />
                  <span className="min-w-0 flex-1 font-semibold group-hover:underline">{f.name}</span>
                  <span className={p.best[f.id] === undefined ? 'text-[14px] text-lead' : 'font-semibold'}>{p.best[f.id] === undefined ? 'ancora da provare' : `${p.best[f.id]} ${f.unit[p.best[f.id] === 1 ? 0 : 1]}`}</span>
                </Link>
              </li>
            ))}
            {weekBest !== undefined && (
              <li className="border-t border-rule">
                <Link to="/arena/settimana" className="group flex min-h-10 items-center gap-3 py-1.5">
                  <span className="h-3.5 w-3.5 shrink-0 rounded-full" style={{ background: weekTheme().ink }} aria-hidden />
                  <span className="min-w-0 flex-1 font-semibold group-hover:underline">{weekTheme().name}</span>
                  <span className="font-semibold">{weekBest} su 10</span>
                </Link>
              </li>
            )}
          </ul>
        </section>
      </div>

      <section className="mt-12" aria-labelledby="traguardi">
        <h2 id="traguardi" className="font-display text-3xl font-semibold">
          {got.length} traguardi su {ACHIEVEMENTS.length}
        </h2>
        {got.length > 0 && (
          <ul className="mt-5 flex flex-wrap gap-x-4 gap-y-5">
            {got.map((a, i) => (
              <motion.li key={a.id} whileHover={{ y: -2 }} initial={false} transition={{ type: 'spring', stiffness: 400, damping: 15 }} className="flex w-[168px] flex-col items-center rounded-2xl border-[1.5px] border-line bg-white p-3 pb-3.5 text-center">
                <span className="grid h-16 w-16 place-items-center rounded-full border-[1.5px] border-line" style={{ background: STICKER[i % STICKER.length][0], color: STICKER[i % STICKER.length][1] }}>
                  <AchIcon name={a.icon} size={30} />
                </span>
                <span className="mt-2.5 font-display text-[17px] font-semibold leading-[1.12]">{a.title}</span>
                <span className="mt-1 text-[13px] leading-snug text-ink-soft">{a.desc}</span>
              </motion.li>
            ))}
          </ul>
        )}
        {todo.length > 0 && (
          <>
            <h3 className="mt-9 font-display text-xl font-semibold">I prossimi, dal più vicino</h3>
            <ul className="mt-2 grid grid-cols-1 gap-x-8 md:grid-cols-2">
              {todo.map(({ a, v }) => (
                <li key={a.id} className="grid grid-cols-[minmax(0,1fr)_108px] items-center gap-4 border-b border-rule py-3">
                  <span>
                    <span className="block font-semibold leading-tight">{a.title}</span>
                    <span className="block text-[14px] leading-snug text-ink-soft">{a.desc}</span>
                  </span>
                  <span role="img" aria-label={`${v} su ${a.goal}`}>
                    <span className="block text-right text-[13.5px] font-semibold">
                      {v} / {a.goal}
                    </span>
                    <span className="mt-1 block h-2.5 overflow-hidden rounded-full border-[1.5px] border-line bg-white">
                      <span className="block h-full bg-yellow" style={{ width: `${(v / a.goal) * 100}%` }} />
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>

      <section className="mt-10 rounded-2xl border-[1.5px] border-dashed border-red/50 p-5">
        <h2 className="font-display text-lg font-semibold">Ricomincia da zero</h2>
        <p className="mt-1 text-sm text-ink-soft">Cancella punti, traguardi e record dal tuo account e da tutti i dispositivi che usi. Dopo non si può tornare indietro.</p>
        <button
          onClick={() => {
            if (window.confirm('Cancellare tutti i progressi, su questo e sugli altri dispositivi? Non si può annullare.')) reset()
          }}
          className="btn btn-sm mt-3 !bg-red-soft"
        >
          <RotateCcw size={14} /> Azzera i progressi
        </button>
      </section>
    </div>
  )
}

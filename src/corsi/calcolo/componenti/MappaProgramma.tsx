import { contours } from 'd3-contour'
import { motion } from 'framer-motion'
import { BookOpen, Dumbbell, GraduationCap, ListChecks } from 'lucide-react'
import { memo, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { chInk, chOnInk, chSoft, chVars } from '../../../lib/palette'
import { suggest, useChapterMastery } from '../../../lib/padronanza'
import { useProgress } from '../../../lib/progress'
import { votoProva } from '../../../lib/voti'
import { FONDALI } from '../../../viz/Piano'
import { algorithms } from '../algorithms'
import { chapters, edges } from '../content/capitoli'
import { QUESITI } from '../content/quesiti'
import { Copertina } from './Copertina'

/*
  Il programma come una carta con le quote. La superficie è una funzione vera: una
  valle che segue i capitoli in ordine e scende fino all'esame, il punto più basso.
*/
type P2 = [number, number]
const TAPPE: P2[] = [[78, 92], [250, 74], [424, 112], [606, 78], [794, 104], [894, 262], [712, 296], [528, 258], [346, 298], [158, 266], [112, 448], [310, 484], [512, 446], [760, 470]]
const [W, H] = [1000, 566]
/** Sul telefono la stessa valle scende in verticale. */
const RIGA = 92
const STRETTO = 360
const colonna = (n: number): P2[] => Array.from({ length: n }, (_, i) => [66 + 34 * Math.sin(i * 1.25), 52 + i * RIGA])

/** Curva morbida per i punti dati (Catmull-Rom). */
function strada(p: P2[], fitta = 10): P2[] {
  const out: P2[] = []
  for (let i = 0; i < p.length - 1; i++) {
    const [a, b, c, d] = [p[Math.max(0, i - 1)], p[i], p[i + 1], p[Math.min(p.length - 1, i + 2)]]
    for (let k = 0; k < fitta; k++) {
      const t = k / fitta
      out.push([0, 1].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3)) as P2)
    }
  }
  out.push(p[p.length - 1])
  return out
}
/** Fasce di quota della valle: la distanza dalla strada alza, l'avanzamento abbassa. */
function quote(p: P2[], w: number, h: number, passo: number, raggio: number): string[] {
  const s = strada(p, 16)
  const fine = p[p.length - 1]
  const [nx, ny] = [Math.round(w / passo), Math.round(h / passo)]
  const z = new Array<number>(nx * ny)
  for (let j = 0; j < ny; j++)
    for (let i = 0; i < nx; i++) {
      const [x, y] = [(i + 0.5) * passo, (j + 0.5) * passo]
      let somma = 0
      for (let k = 0; k < s.length; k++) {
        const d = ((s[k][0] - x) ** 2 + (s[k][1] - y) ** 2) / (raggio * raggio)
        if (d < 9) somma += Math.exp(-7 * (1.35 * d - k / s.length))
      }
      const f = somma > 0 ? -Math.log(somma / 2) / 7 : 12
      z[j * nx + i] = -(f - 0.75 * Math.exp(-((fine[0] - x) ** 2 + (fine[1] - y) ** 2) / (1.1 * raggio * raggio)))
    }
  const soglie = [-1e9, -1.5, -0.95, -0.5, -0.12, 0.22, 0.52, 0.8, 1.05, 1.32, 1.62]
  return contours().size([nx, ny]).thresholds(soglie)(z).map((c) => c.coordinates.flat().map((g) => `M${g.map(([a, b]) => `${(a * passo).toFixed(1)} ${(b * passo).toFixed(1)}`).join('L')}Z`).join(''))
}
const via = (p: P2[]) => `M${p.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}`
const tinta = (i: number, n: number) => FONDALI[Math.min(FONDALI.length - 1, Math.round((i / (n - 1)) * (FONDALI.length - 1)))]

const Fondo = memo(function Fondo({ stretta }: { stretta?: boolean }) {
  const p = stretta ? colonna(14) : TAPPE
  const [w, h] = stretta ? [STRETTO, RIGA * 14 + 20] : [W, H]
  const { strati, linea } = useMemo(() => ({ strati: quote(p, w, h, stretta ? 8 : 9, stretta ? 74 : 96), linea: via(strada(p)) }), []) // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <svg viewBox={`0 0 ${w} ${h}`} preserveAspectRatio={stretta ? 'none' : undefined} className={stretta ? 'absolute inset-0 h-full w-full' : 'block w-full'} aria-hidden>
      <rect width={w} height={h} fill={FONDALI[0]} />
      {strati.map((d, i) => <path key={i} d={d} fill={tinta(i, strati.length)} stroke="#fff" strokeOpacity="0.55" vectorEffect="non-scaling-stroke" />)}
      <path d={linea} fill="none" stroke="#fff" strokeWidth="3" strokeDasharray="1 9" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
    </svg>
  )
})

const diretti = (n: number) => edges.filter(([, b]) => b === n).map(([a]) => a)
const dopo = (n: number) => edges.filter(([a]) => a === n).map(([, b]) => b)

function Vicini({ titolo, ns, su }: { titolo: string; ns: number[]; su: (n: number) => void }) {
  if (!ns.length) return null
  return (
    <p className="flex flex-wrap items-center gap-1.5 text-[15px] text-ink-soft">
      {titolo}
      {ns.map((n) => (
        <button key={n} type="button" onClick={() => su(n)} className="min-h-8 rounded-md px-2.5 text-[15px] font-semibold text-ink" style={{ background: chSoft(n) }}>
          {chapters[n - 1].short}
        </button>
      ))}
    </p>
  )
}
function Scheda({ n, m, adesso, su }: { n: number; m: number; adesso: boolean; su: (n: number) => void }) {
  const { p } = useProgress()
  const c = chapters[n - 1]
  const metodi = algorithms.filter((a) => a.chapter === n).length
  const domande = QUESITI.filter((q) => q.ch === n).length
  const v = p.libretto[n]
  return (
    <motion.div key={n} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.2 }} className="grid grid-cols-[210px_minmax(0,1fr)] xl:grid-cols-[250px_minmax(0,1fr)_auto]" style={chVars(n)}>
      <Copertina n={n} className="h-full min-h-44" />
      <div className="min-w-0 p-5 sm:p-6">
        <h3 className="font-display text-[1.6rem] font-semibold leading-[1.12]">{n}. {c.title}</h3>
        <p className="mt-1.5 max-w-[62ch] text-[16.5px] leading-snug text-ink-soft">{c.hook}</p>
        <div className="mt-3 flex flex-col gap-1.5">
          <Vicini titolo="Prima conviene vedere" ns={diretti(n)} su={su} />
          <Vicini titolo="Ti servirà per" ns={dopo(n)} su={su} />
        </div>
      </div>
      <div className="flex flex-wrap content-center items-center gap-2.5 p-5 max-xl:col-span-2 max-xl:border-t max-xl:border-line xl:w-64 xl:flex-col xl:items-stretch xl:pl-0">
        <p className="text-[15px] font-semibold max-xl:mr-auto">{adesso ? 'Continua da qui, sei' : 'Sei'} al {m}%</p>
        <Link to={`/studia/${n}`} className="btn btn-sm btn-ink"><BookOpen size={16} /> Leggi la teoria</Link>
        <Link to={`/domande?cap=${n}`} className="btn btn-sm"><ListChecks size={16} /> {domande} domande</Link>
        <Link to={metodi ? `/capitolo/${n}` : `/esercizi?cap=${n}`} className="btn btn-sm"><Dumbbell size={16} /> {metodi ? `${metodi} ${metodi === 1 ? 'metodo' : 'metodi'} ed esercizi` : 'Esercizi'}</Link>
        <Link to={`/libretto/${n}`} className="btn btn-sm"><GraduationCap size={16} /> {v ? `Voto ${v.lode ? '30L' : v.v}` : 'Prova con il voto'}</Link>
      </div>
    </motion.div>
  )
}

export function MappaProgramma() {
  const { p } = useProgress()
  const nav = useNavigate()
  const m = useChapterMastery()
  const prossimo = suggest(m)
  const [scelto, setScelto] = useState<number | null>(null)
  const n = scelto ?? prossimo
  const voto = p.exams.length ? Math.max(...p.exams.map((e) => votoProva(e).v)) : null
  const prima = diretti(n)
  return (
    <div className="overflow-hidden rounded-(--radius-scheda) border-[1.5px] border-line bg-white">
      <div className="relative hidden border-b border-line [container-type:inline-size] md:block">
        <Fondo />
        <svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 h-full w-full" aria-hidden>
          {prima.map((a) => {
            const [[x1, y1], [x2, y2]] = [TAPPE[a - 1], TAPPE[n - 1]]
            const [mx, my] = [(x1 + x2) / 2 + (y2 - y1) * 0.16, (y1 + y2) / 2 - (x2 - x1) * 0.1]
            return <motion.path key={`${a}-${n}`} d={`M${x1} ${y1} Q${mx} ${my} ${x2} ${y2}`} fill="none" stroke="var(--color-segno)" strokeWidth="4" strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.5 }} />
          })}
        </svg>
        <ol className="absolute inset-0" aria-label="Capitoli in ordine, dal primo all’esame">
          {chapters.map((c, i) => {
            const [x, y] = TAPPE[i]
            const C = 2 * Math.PI * 25
            const on = c.n === n
            return (
              <li key={c.n} className="absolute w-0" style={{ left: `${(x / W) * 100}%`, top: `${(y / H) * 100}%` }}>
                <button type="button" onClick={() => setScelto(c.n)} onDoubleClick={() => nav(`/studia/${c.n}`)} aria-pressed={on} aria-label={`Capitolo ${c.n}, ${c.title}, imparato al ${m[c.n]}%`} className="absolute aspect-square w-[6.4cqw] min-w-11 -translate-x-1/2 -translate-y-1/2 rounded-full transition-transform duration-200 hover:scale-110" style={{ scale: on ? '1.14' : undefined }}>
                  <svg viewBox="0 0 60 60" className="block h-full w-full">
                    <circle cx="30" cy="30" r="29" fill="#fff" />
                    <circle cx="30" cy="30" r="25" fill={on ? chInk(c.n) : '#fff'} stroke="var(--color-paper-deep)" strokeWidth="6" />
                    <motion.circle cx="30" cy="30" r="25" fill="none" stroke={on ? 'var(--color-yellow)' : chInk(c.n)} strokeWidth="6" transform="rotate(-90 30 30)" strokeDasharray={C} initial={{ strokeDashoffset: C }} animate={{ strokeDashoffset: C * (1 - m[c.n] / 100) }} transition={{ duration: 0.8 }} />
                    <text x="30" y="38.5" textAnchor="middle" fontSize="24" fill={on ? chOnInk(c.n) : 'var(--color-ink)'} className="font-display font-semibold">{c.n}</text>
                  </svg>
                </button>
                <span className="pointer-events-none absolute left-0 top-[4cqw] w-max -translate-x-1/2 whitespace-nowrap rounded bg-white/90 px-1.5 py-0.5 text-[clamp(13px,1.55cqw,16px)] font-semibold leading-tight" aria-hidden>
                  {c.short}
                </span>
              </li>
            )
          })}
          <li className="absolute w-0" style={{ left: `${(TAPPE[13][0] / W) * 100}%`, top: `${(TAPPE[13][1] / H) * 100}%` }}>
            <Link to="/esame" className="absolute grid aspect-square w-[10cqw] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-4 border-white bg-yellow text-center font-display text-[clamp(14px,1.9cqw,21px)] font-semibold leading-[1.05] transition-transform hover:scale-105">
              {voto === null ? 'Esame' : <span>Esame<br />{voto}/30</span>}
            </Link>
          </li>
        </ol>
      </div>
      <div className="hidden md:block">
        <Scheda key={n} n={n} m={m[n]} adesso={n === prossimo} su={setScelto} />
      </div>

      <div className="relative md:hidden">
        <Fondo stretta />
        <ol className="relative" aria-label="Capitoli in ordine, dal primo all’esame">
          {chapters.map((c, i) => {
            const x = colonna(14)[i][0]
            const C = 2 * Math.PI * 25
            return (
              <li key={c.n} style={{ height: RIGA }} className="flex items-center">
                <Link to={`/capitolo/${c.n}`} className="flex w-full items-center gap-3 pr-3" style={{ paddingLeft: `calc(${(x / STRETTO) * 100}% - 26px)` }}>
                  <svg viewBox="0 0 60 60" className="h-[52px] w-[52px] shrink-0" aria-hidden>
                    <circle cx="30" cy="30" r="29" fill="#fff" />
                    <circle cx="30" cy="30" r="25" fill="#fff" stroke="var(--color-paper-deep)" strokeWidth="6" />
                    <circle cx="30" cy="30" r="25" fill="none" stroke={chInk(c.n)} strokeWidth="6" transform="rotate(-90 30 30)" strokeDasharray={C} strokeDashoffset={C * (1 - m[c.n] / 100)} />
                    <text x="30" y="38.5" textAnchor="middle" fontSize="24" fill="var(--color-ink)" className="font-display font-semibold">{c.n}</text>
                  </svg>
                  <span className="min-w-0 flex-1 rounded-md bg-white/92 px-3 py-2">
                    <span className="block text-[16.5px] font-semibold leading-tight">{c.title}</span>
                    <span className="mt-0.5 block text-[14.5px] text-ink-soft">{c.n === prossimo ? `Continua da qui, sei al ${m[c.n]}%` : m[c.n] ? `Lo sai al ${m[c.n]}%` : 'Da cominciare'}</span>
                  </span>
                </Link>
              </li>
            )
          })}
          <li style={{ height: RIGA + 20 }} className="flex items-center px-4">
            <Link to="/esame" className="btn btn-yellow w-full !py-3.5 font-display text-[19px]">{voto === null ? 'Prova d’esame' : `Prova d’esame, il meglio finora è ${voto}`}</Link>
          </li>
        </ol>
      </div>
    </div>
  )
}

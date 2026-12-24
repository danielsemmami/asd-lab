import { Testata } from '../components/Testata'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, Check, Clock, Gavel, PenLine, Play, RotateCcw, ThumbsDown, X } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, Navigate, useLocation, useNavigate, useParams } from 'react-router-dom'
import { ChapterCover } from '../components/DalCorso'
import { ExerciseCard } from '../components/ExerciseCard'
import { BackLink, CountUp, TimeBar, mmss } from '../components/GameKit'
import { Signature } from '../components/Signature'
import { corso } from '../corsi/attivo'
import type { Chapter } from '../corsi/tipi'
import { checkExercise } from '../exercises/types'
import { PROVA_COUNT, PROVA_MINUTES, librettoStats, provaSet, provaVoto, type Q } from '../lib/arena'
import { bus, celebrate } from '../lib/bus'
import { chInk, chOnInk, chSoft, chVars } from '../lib/palette'
import { useProgress } from '../lib/progress'
import { segnaQuesiti } from '../lib/ripasso'

export default function Libretto() {
  const { n } = useParams()
  if (!n) return <Booklet />
  const ch = Number(n)
  if (!corso.chapters.some((c) => c.n === ch)) return <Navigate to="/libretto" replace />
  return <Prova key={ch} n={ch} />
}

const voteText = (v: number, lode: boolean) => (lode ? '30 e lode' : String(v))

/* ------------------------------------------------------------- libretto */
function Page({ list, just }: { list: Chapter[]; just?: number }) {
  const { p } = useProgress()
  return (
    <ol className="flex flex-1 flex-col">
      {list.map((c) => {
        const v = p.libretto[c.n]
        const t = p.tentativi[c.n] ?? 0
        const fresh = just === c.n
        return (
          <li key={c.n} className="border-b border-blue/35 last:border-0">
            <Link to={`/libretto/${c.n}`} className="group grid min-h-[68px] grid-cols-[34px_minmax(0,1fr)_auto] items-center gap-3 px-1 py-2 transition-colors hover:bg-yellow-soft/70 sm:px-2">
              <span className="grid h-8 w-8 place-items-center rounded-lg border-[1.5px] border-line text-sm font-bold" style={{ background: chInk(c.n), color: chOnInk(c.n) }}>
                {c.n}
              </span>
              <span className="min-w-0">
                <span className="block font-semibold leading-tight">{c.title}</span>
                <span className="mt-0.5 block text-[13px] text-lead">{v ? `Registrato il ${new Date(v.date).toLocaleDateString('it-IT', { day: 'numeric', month: 'long' })}` : t ? `${t} ${t === 1 ? 'tentativo' : 'tentativi'}, nessun voto` : 'Da fare'}</span>
              </span>
              {v ? (
                <span className="flex items-center gap-2">
                  <Signature seed={c.n} draw={fresh} className="h-9 w-[92px] max-sm:hidden" />
                  <motion.span initial={fresh ? { scale: 2.6, rotate: -25, opacity: 0 } : false} animate={{ scale: 1, rotate: -5, opacity: 1 }} transition={{ delay: 0.25, type: 'spring', stiffness: 380, damping: 17 }} className="grid h-12 min-w-14 place-items-center rounded-lg border-[3px] border-pink-deep px-1.5 font-display text-2xl font-semibold leading-[1.12] text-pink-deep">
                    {v.lode ? '30L' : v.v}
                    <span className="sr-only">{v.lode ? ' e lode' : ' su trenta'}</span>
                  </motion.span>
                </span>
              ) : (
                <span className="btn btn-sm">Sostieni</span>
              )}
            </Link>
          </li>
        )
      })}
    </ol>
  )
}

function Booklet() {
  const { p } = useProgress()
  const loc = useLocation()
  const just = (loc.state as { just?: number } | null)?.just
  const s = librettoStats(p)
  const meta = Math.ceil(corso.chapters.length / 2) // due pagine
  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-5">
        <div className="min-w-0 flex-1 basis-full lg:basis-[640px]">
          <Testata titolo="Libretto" oggetto="libro" frasi={['Un voto rifiutato non se lo ricorda nessuno.', 'Comincia dal capitolo che ti fa meno paura.', 'Quattro giusti su sei e la prova è passata.']}>
        Ogni capitolo ha una piccola prova con {PROVA_COUNT} esercizi e {PROVA_MINUTES} minuti di tempo. Le soluzioni arrivano dopo la consegna. Se il voto non ti convince puoi rifiutarlo e riprovare quando vuoi.
      </Testata>
        </div>
        <dl className="flex flex-wrap gap-x-8 gap-y-3">
          <div>
            <dt className="text-sm font-semibold text-ink-soft">Prove registrate</dt>
            <dd className="font-display text-4xl font-semibold">{s.n} su {corso.chapters.length}</dd>
          </div>
          <div>
            <dt className="text-sm font-semibold text-ink-soft">Media</dt>
            <dd className="font-display text-4xl font-semibold">{s.n ? s.avg.toFixed(2).replace('.', ',') : 'nessun voto'}</dd>
          </div>
          {s.n > 0 && (
            <div>
              <dt className="text-sm font-semibold text-ink-soft">Voto di partenza per la laurea</dt>
              <dd className="font-display text-4xl font-semibold">{s.base}/110</dd>
            </div>
          )}
        </dl>
      </div>

      {/* due facciate con la piega in mezzo */}
      <div className="mt-8 rounded-(--radius-scheda) border-[1.5px] border-line bg-blue p-2.5 sm:p-3.5">
        <div className="relative grid grid-cols-1 overflow-hidden rounded-xl border-[1.5px] border-line bg-white lg:grid-cols-2">
          <div className="flex p-3 sm:p-5 lg:border-r lg:border-line">
            <Page list={corso.chapters.slice(0, meta)} just={just} />
          </div>
          <div className="flex border-t border-blue/35 p-3 sm:p-5 lg:border-l lg:border-t-0 lg:border-line">
            <Page list={corso.chapters.slice(meta)} just={just} />
          </div>
          <span className="pointer-events-none absolute inset-y-0 left-1/2 hidden w-14 -translate-x-1/2 bg-[linear-gradient(90deg,transparent,rgb(33_55_47/0.07)_49%,rgb(33_55_47/0.12)_50%,rgb(33_55_47/0.07)_51%,transparent)] lg:block" aria-hidden />
        </div>
      </div>
      <p className="mt-6 text-ink-soft">
        Se vuoi provare tutti i capitoli insieme c’è la{' '}
        <Link to="/esame" className="font-semibold text-ink underline decoration-pink decoration-2 underline-offset-4">
          prova d’esame
        </Link>
        .
      </p>
    </div>
  )
}

/* ---------------------------------------------------------------- prova */
function Prova({ n }: { n: number }) {
  const ch = corso.chapters.find((c) => c.n === n)!
  const { p, record, patch, played, addXp } = useProgress()
  const nav = useNavigate()
  const [phase, setPhase] = useState<'intro' | 'run' | 'verdict'>('intro')
  const [qs, setQs] = useState<Q[]>([])
  const [ans, setAns] = useState<string[]>([])
  const [i, setI] = useState(0)
  const [left, setLeft] = useState(PROVA_MINUTES * 60)
  const [ask, setAsk] = useState(false)
  const deadline = useRef(0)
  const stamp = useRef(null as HTMLDivElement | null)
  const old = p.libretto[n]
  const total = PROVA_MINUTES * 60

  const start = () => {
    const q = provaSet(n)
    setQs(q)
    setAns(q.map(() => ''))
    setI(0)
    setAsk(false)
    deadline.current = Date.now() + total * 1000
    setLeft(total)
    setPhase('run')
    window.scrollTo({ top: 0 })
  }
  useEffect(() => {
    if (phase !== 'run') return
    const id = window.setInterval(() => setLeft(Math.max(0, (deadline.current - Date.now()) / 1000)), 250)
    return () => window.clearInterval(id)
  }, [phase])

  const oks = useMemo(() => qs.map((q, k) => !!ans[k]?.trim() && checkExercise(q.ex, ans[k])), [qs, ans])
  const good = oks.filter(Boolean).length
  const voto = provaVoto(good, left)
  const pass = voto.v >= 18

  const deliver = () => {
    setPhase('verdict')
    setAsk(false)
    let xp = 0
    qs.forEach((q, k) => (xp += record(q.gen.id, oks[k], 10 + q.gen.level * 4, q.gen.chapter, true)))
    bus.emit({ type: 'xp', amount: xp })
    patch((q) => ({ tentativi: { ...q.tentativi, [n]: (q.tentativi[n] ?? 0) + 1 } }))
    patch(segnaQuesiti(qs.flatMap((q, k): [string, boolean][] => (q.ex.id ? [[q.ex.id, oks[k]]] : []))))
    played('prova')
    window.scrollTo({ top: 0 })
    window.setTimeout(() => {
      if (pass) celebrate(stamp.current, voto.lode ? 2 : 1)
      bus.emit({ type: 'sound', kind: pass ? 'win' : 'ko' })
    }, 700)
  }
  useEffect(() => {
    if (phase === 'run' && left <= 0) deliver()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [left, phase])

  const accept = () => {
    patch((q) => ({ libretto: { ...q.libretto, [n]: { ...voto, date: Date.now() } } }))
    addXp(voto.v * 2 + (voto.lode ? 30 : 0))
    nav('/libretto', { state: { just: n } })
  }
  const missing = ans.filter((a) => !a.trim()).length

  if (phase === 'intro')
    return (
      <div className="mx-auto max-w-4xl" style={chVars(n)}>
        <BackLink to="/libretto">Libretto</BackLink>
        <div className="paper grid grid-cols-1 overflow-hidden lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
          <div className="relative min-h-44 overflow-hidden border-line max-lg:border-b lg:order-last lg:border-l" style={{ background: chSoft(n) }}>
            <ChapterCover n={n} className="absolute inset-0 h-full w-full p-6" />
          </div>
          <div className="p-6 sm:p-9">
          <span className="grid h-16 w-16 place-items-center rounded-2xl border-[1.5px] border-line font-display text-4xl font-semibold" style={{ background: chInk(n), color: chOnInk(n) }}>
            {n}
          </span>
          <h1 className="mt-5 font-display text-[clamp(30px,5vw,46px)] font-semibold leading-[1.12] [overflow-wrap:anywhere]">
            Prova di {ch.title}
          </h1>
          <ul className="mt-5 flex max-w-[60ch] flex-col gap-2 text-[17px] text-ink-soft">
            <li>{PROVA_COUNT} esercizi, cinque punti l’uno. Si passa con 20, cioè con quattro giusti.</li>
            <li>{PROVA_MINUTES} minuti in tutto. Puoi saltare un esercizio e tornarci.</li>
            <li>Per la lode servono sei esercizi giusti su sei, consegnati entro metà del tempo.</li>
          </ul>
          {old && <p className="mt-4 font-semibold">Sul libretto hai già {voteText(old.v, old.lode)}. Cambia solo se accetti un voto nuovo.</p>}
          <div className="mt-7 flex flex-wrap gap-3">
            <button autoFocus onClick={start} className="btn btn-ink !px-7 !py-3 text-lg">
              <Play size={18} /> Comincia la prova
            </button>
            <Link to={`/capitolo/${n}`} className="btn !py-3">
              Prima ripasso
            </Link>
          </div>
          </div>
        </div>
      </div>
    )

  if (phase === 'verdict')
    return (
      <div className="mx-auto max-w-4xl" style={chVars(n)}>
        <div className="paper grid grid-cols-1 overflow-hidden sm:grid-cols-[minmax(0,1fr)_260px]">
          <div className="p-6 sm:p-8">
            <p className="flex items-center gap-2 font-semibold text-ink-soft">
              <Gavel size={18} /> Ecco com’è andata
            </p>
            <h1 className="mt-3 font-display text-[clamp(30px,6vw,46px)] font-semibold leading-[1.12]">
              {voto.lode ? 'Trenta e lode' : pass ? `Le proponiamo ${voto.v}` : 'Riprova quando vuoi'}
            </h1>
            <p className="mt-3 text-[17px] text-ink-soft">
              {good} esercizi giusti su {PROVA_COUNT}, consegna dopo {mmss(total - left)}. {pass ? (old ? `Sul libretto hai ${voteText(old.v, old.lode)}. Se accetti, il voto nuovo prende il suo posto.` : 'Puoi accettarlo e segnarlo sul libretto, oppure rifiutarlo e riprovare con altri esercizi.') : 'Qui sotto trovi le soluzioni. Le prove sono sempre nuove, quindi puoi riprovare quando vuoi.'}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              {pass && (
                <button autoFocus onClick={accept} className="btn btn-green">
                  <PenLine size={17} /> Accetto il voto
                </button>
              )}
              <button onClick={start} className="btn">
                {pass ? <ThumbsDown size={17} /> : <RotateCcw size={17} />} {pass ? 'Rifiuto e riprovo' : 'Riprova'}
              </button>
              <Link to="/libretto" className="btn">
                Libretto
              </Link>
            </div>
          </div>
          <div ref={stamp} className="grid min-h-52 place-items-center border-t border-line sm:border-l sm:border-t-0" style={{ background: 'var(--accent-soft)' }}>
            <motion.div initial={{ scale: 3, rotate: -40, opacity: 0 }} animate={{ scale: 1, rotate: -9, opacity: 1 }} transition={{ delay: 0.5, type: 'spring', stiffness: 300, damping: 16 }} className={`grid h-40 w-40 place-items-center rounded-full border-[6px] ${pass ? 'border-ink text-ink' : 'border-red text-red'}`}>
              <div className="text-center">
                <div className="font-display text-7xl font-semibold leading-none">
                  <CountUp to={voto.v} />
                </div>
                <div className="font-display text-lg font-semibold">{voto.lode ? 'e lode' : 'su 30'}</div>
              </div>
            </motion.div>
          </div>
        </div>
        <h2 className="mt-9 font-display text-2xl font-semibold">Correzione</h2>
        <div className="mt-4 flex flex-col gap-5">
          {qs.map((q, k) => (
            <div key={k}>
              <p className="mb-2 flex items-center gap-2 font-semibold">
                {oks[k] ? <Check size={18} className="text-green-deep" /> : <X size={18} className="text-red" />} Esercizio {k + 1}, {oks[k] ? 'giusto' : ans[k]?.trim() ? 'sbagliato' : 'senza risposta'}
              </p>
              <ExerciseCard ex={q.ex} gen={q.gen} examMode reveal value={ans[k]} />
            </div>
          ))}
        </div>
      </div>
    )

  return (
    <div className="mx-auto max-w-4xl" style={chVars(n)}>
      <h1 className="sr-only">Prova di {ch.title}</h1>
      <div className="sticky top-14 z-20 -mx-2 mb-4 flex flex-wrap items-center gap-4 rounded-xl bg-paper/95 px-2 py-2 lg:top-0">
        <div className="flex gap-1.5" role="group" aria-label="Esercizi della prova">
          {qs.map((_, k) => (
            <button key={k} onClick={() => setI(k)} aria-current={k === i} aria-label={`Esercizio ${k + 1}, ${ans[k].trim() ? 'risposto' : 'vuoto'}`} className={`grid h-9 w-9 place-items-center rounded-lg border-[1.5px] border-line text-sm font-bold transition ${k === i ? '-translate-y-0.5' : ''}`} style={ans[k].trim() ? { background: chInk(n), color: chOnInk(n) } : { background: '#fff' }}>
              {k + 1}
            </button>
          ))}
        </div>
        <TimeBar left={left} total={total} ink={chInk(n)} />
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={i} initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }} transition={{ duration: 0.16 }}>
          <ExerciseCard ex={qs[i].ex} gen={qs[i].gen} examMode value={ans[i]} onChange={(v) => setAns((a) => a.map((x, k) => (k === i ? v : x)))} />
        </motion.div>
      </AnimatePresence>
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          <button onClick={() => setI(i - 1)} disabled={i === 0} className="btn" aria-label="Esercizio precedente">
            <ArrowLeft size={17} />
          </button>
          <button onClick={() => setI(i + 1)} disabled={i === PROVA_COUNT - 1} className="btn">
            Avanti <ArrowRight size={17} />
          </button>
        </div>
        <button onClick={() => (missing ? setAsk(true) : deliver())} className="btn btn-ink">
          <Clock size={17} /> Consegna
        </button>
      </div>
      {ask && missing > 0 && (
        <div role="alertdialog" aria-label="Conferma consegna" className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border-[1.5px] border-line bg-yellow-soft p-4">
          <p className="font-semibold">{missing === 1 ? 'Un esercizio è ancora vuoto' : `${missing} esercizi sono ancora vuoti`} e contano zero.</p>
          <div className="flex gap-2">
            <button onClick={() => setAsk(false)} className="btn btn-sm">
              Continuo la prova
            </button>
            <button onClick={deliver} className="btn btn-sm btn-ink">
              Consegno lo stesso
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

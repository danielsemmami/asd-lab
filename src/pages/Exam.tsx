import { Testata } from '../components/Testata'
import { motion } from 'framer-motion'
import { ArrowLeft, ChevronLeft, ChevronRight, Clock, Flag, RotateCcw } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ExerciseCard } from '../components/ExerciseCard'
import { corso } from '../corsi/attivo'
import type { Q } from '../corsi/tipi'
import { checkExercise } from '../exercises/types'
import { useProgress } from '../lib/progress'
import { chInk, chOnInk } from '../lib/palette'
import { makeRng } from '../lib/rng'
import { segnaQuesiti } from '../lib/ripasso'
import { votoProva } from '../lib/voti'
import { ProvaScritta } from '../scritto/Prova'

export default function PaginaEsame() {
  const [q] = useSearchParams()
  return corso.scritto && q.get('vista') !== 'brevi' ? <ProvaScritta s={corso.scritto} /> : <Exam />
}

function Exam() {
  const { saveExam, addXp, patch, p } = useProgress()
  const [phase, setPhase] = useState<'setup' | 'run' | 'done'>('setup')
  const [count, setCount] = useState(corso.esame.quante)
  const [minutes, setMinutes] = useState(corso.esame.minuti)
  const [chs, setChs] = useState<number[]>([])
  const [qs, setQs] = useState<Q[]>([])
  const [ans, setAns] = useState<string[]>([])
  const [i, setI] = useState(0)
  const [left, setLeft] = useState(0)

  useEffect(() => {
    if (phase !== 'run') return
    const t = window.setInterval(() => setLeft((l) => l - 1), 1000)
    return () => window.clearInterval(t)
  }, [phase])
  useEffect(() => {
    if (phase === 'run' && left <= 0) finish()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [left, phase])

  const start = (q: Q[], minuti = minutes) => {
    setQs(q)
    setAns(q.map(() => ''))
    setI(0)
    setLeft(minuti * 60)
    setPhase('run')
  }
  const score = useMemo(() => qs.reduce((s, q, k) => s + (ans[k] && checkExercise(q.ex, ans[k]) ? 1 : 0), 0), [qs, ans])
  const finish = () => {
    setPhase('done')
    // dove c'è il compito scritto questo è solo un ripasso, e non conta fra le prove
    if (corso.scritto) addXp(score * 5)
    else saveExam(score, qs.length)
    patch(segnaQuesiti(qs.flatMap((q, k): [string, boolean][] => (q.ex.id ? [[q.ex.id, !!ans[k] && checkExercise(q.ex, ans[k])]] : []))))
    window.scrollTo({ top: 0 })
  }
  const askFinish = () => {
    const empty = ans.filter((a) => !a.trim()).length
    if (empty && !window.confirm(`Hai ancora ${empty} ${empty === 1 ? 'esercizio' : 'esercizi'} senza risposta. Vuoi consegnare lo stesso?`)) return
    finish()
  }

  if (phase === 'setup') {
    const last = corso.scritto ? [] : p.exams.slice(-6).reverse()
    return (
      <div className="mx-auto max-w-4xl">
        {corso.scritto && <Link to="/esame" className="link mb-3 inline-flex min-h-11 items-center gap-1.5 text-[16px]"><ArrowLeft size={17} aria-hidden /> Prova d’esame</Link>}
        <header className="rounded-(--radius-scheda) bg-(--t-verde) p-6 sm:p-8">
          <Testata titolo={corso.esame.titolo ?? 'Prova d’esame'} oggetto="tocco" frasi={['Leggi tutte le domande prima di cominciare. Parti da quella più facile.', 'Se ti blocchi per cinque minuti, passa oltre e torna dopo.', 'Tieni gli ultimi minuti per ricontrollare i conti.']}>
        {corso.esame.intro}
      </Testata>
        </header>
        <div className="paper-flat mt-6 flex flex-col gap-6 p-6">
          <fieldset>
            <legend className="mb-2 font-display text-lg font-semibold">Quanti esercizi</legend>
            <div className="flex flex-wrap gap-2">
              {corso.esame.scelteQuante.map((n) => (
                <button key={n} onClick={() => setCount(n)} aria-pressed={count === n} className="chip !px-4 !py-1.5 font-mono text-base">{n}</button>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend className="mb-2 font-display text-lg font-semibold">Tempo a disposizione</legend>
            <div className="flex flex-wrap gap-2">
              {corso.esame.scelteMinuti.map((n) => (
                <button key={n} onClick={() => setMinutes(n)} aria-pressed={minutes === n} className="chip !px-4 !py-1.5 font-mono text-base">{n} min</button>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend className="mb-2 font-display text-lg font-semibold">Capitoli <span className="text-sm font-semibold text-lead">(se non ne scegli nessuno li usiamo tutti)</span></legend>
            <div className="flex flex-wrap gap-1.5">
              {corso.chapters.map((c) => (
                <button key={c.n} onClick={() => setChs((s) => (s.includes(c.n) ? s.filter((x) => x !== c.n) : [...s, c.n]))} aria-pressed={chs.includes(c.n)} className="chip" style={{ ['--chip' as string]: chInk(c.n), ...(chs.includes(c.n) ? { background: chInk(c.n), color: chOnInk(c.n) } : {}) }}>
                  <span className="font-mono text-xs opacity-70">{c.n}</span> {c.short}
                </button>
              ))}
            </div>
          </fieldset>
          <button onClick={() => start(corso.esame.componi(makeRng(), count, chs))} className="btn btn-orange self-start !px-6 !py-3 text-lg">
            <Clock size={20} /> Comincia {corso.scritto ? 'il ripasso' : 'la prova'}
          </button>
        </div>
        {corso.esame.compiti && (
          <section className="mt-10" aria-labelledby="compiti">
            <h2 id="compiti" className="font-display text-2xl font-semibold">Prove già pronte</h2>
            <p className="mt-1 max-w-[62ch] text-[16.5px] text-ink-soft">Sono sempre le stesse, così puoi rifarne una dopo qualche giorno e vedere quanto sei migliorato.</p>
            <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {corso.esame.compiti.map((c) => (
                <li key={c.id}>
                  <button onClick={() => start(c.domande(), corso.esame.minuti)} className="paper salta flex w-full items-center gap-4 p-4 text-left">
                    <span className="min-w-0 flex-1">
                      <span className="block font-display text-xl font-semibold">{c.nome}</span>
                      <span className="mt-0.5 block text-[15px] text-ink-soft">{c.nota}</span>
                    </span>
                    <ChevronRight size={22} className="shrink-0" />
                  </button>
                </li>
              ))}
            </ul>
          </section>
        )}
        {last.length > 0 && (
          <section className="mt-8">
            <h2 className="font-display text-2xl font-semibold">Le ultime che hai fatto</h2>
            <ul className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {last.map((e, k) => {
                const { v } = votoProva(e)
                return (
                  <li key={k} className="paper-flat flex items-center gap-3 px-4 py-2.5">
                    <span className={`grid h-11 w-11 place-items-center rounded-xl border-[1.5px] border-line font-display text-lg font-black ${v >= 18 ? 'bg-green text-ink' : 'bg-red-soft'}`}>{v}</span>
                    <span>
                      <span className="block font-semibold">{e.score}/{e.total} giuste</span>
                      <span className="block text-xs text-lead">{new Date(e.date).toLocaleDateString('it-IT', { day: 'numeric', month: 'long' })}</span>
                    </span>
                  </li>
                )
              })}
            </ul>
          </section>
        )}
      </div>
    )
  }

  if (phase === 'done') {
    const vote = Math.round((score / qs.length) * 30)
    const byCh = new Map<number, { ok: number; tot: number }>()
    qs.forEach((q, k) => {
      const c = byCh.get(q.gen.chapter) ?? { ok: 0, tot: 0 }
      c.tot++
      if (ans[k] && checkExercise(q.ex, ans[k])) c.ok++
      byCh.set(q.gen.chapter, c)
    })
    const rows = [...byCh.entries()].sort((a, b) => a[0] - b[0])
    return (
      <div className="mx-auto max-w-4xl">
        <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="paper grid grid-cols-1 gap-6 p-6 sm:grid-cols-[auto_1fr] sm:p-8">
          <div className="text-center">
            <div className="text-sm font-semibold text-lead">Voto stimato</div>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }} className="font-display text-[110px] font-semibold leading-none">
              {vote}
            </motion.div>
            <div className="font-display text-xl font-semibold">su 30</div>
            <div className="mt-1 text-sm font-semibold text-ink-soft">{score} giuste su {qs.length}</div>
          </div>
          <div>
            <p className="text-[17px] font-medium">{vote >= 27 ? 'Molto bene. Dai un’occhiata agli errori qui sotto e sei a posto.' : vote >= 18 ? 'Ci sei. Guarda dove hai perso qualche punto e torna su quei capitoli.' : `Ci vuole ancora un po’. Riparti dai capitoli con più errori e rifai i loro ${corso.parole.algoritmi} un passo alla volta.`}</p>
            <h2 className="mt-4 text-sm font-semibold text-lead">Giuste per capitolo</h2>
            <div className="mt-2 flex flex-col gap-1.5" role="table" aria-label="Risultati per capitolo">
              {rows.map(([c, r]) => (
                <div key={c} role="row" className="grid grid-cols-[110px_1fr_44px] items-center gap-2 text-sm">
                  <span role="cell" className="truncate font-semibold">{c}. {corso.chapters.find((x) => x.n === c)?.short}</span>
                  <span role="cell" className="flex h-5 overflow-hidden rounded-md border-[1.5px] border-line bg-white">
                    {Array.from({ length: r.tot }, (_, i) => (
                      <span key={i} className={`flex-1 border-r border-line last:border-r-0 ${i < r.ok ? '' : 'hatch text-red/40'}`} style={i < r.ok ? { background: chInk(c) } : undefined} />
                    ))}
                  </span>
                  <span role="cell" className="text-right font-mono font-semibold">{r.ok}/{r.tot}</span>
                </div>
              ))}
            </div>
            <button onClick={() => setPhase('setup')} className="btn mt-5"><RotateCcw size={16} /> Fanne un’altra</button>
          </div>
        </motion.div>
        <h2 className="mt-10 font-display text-3xl font-semibold">Correzione</h2>
        <div className="mt-4 flex flex-col gap-6">
          {qs.map((q, k) => (
            <div key={k}>
              {!ans[k] && <div className="mb-1 text-sm font-semibold text-red">senza risposta</div>}
              <ExerciseCard ex={q.ex} gen={q.gen} examMode value={ans[k]} reveal index={k + 1} />
            </div>
          ))}
        </div>
      </div>
    )
  }

  const q = qs[i]
  const mm = Math.max(0, Math.floor(left / 60))
  const ss = Math.max(0, left % 60)
  const urgent = left < 120
  return (
    <div className="mx-auto max-w-4xl">
      <div className="sticky top-16 z-20 mb-5 flex flex-wrap items-center gap-3 rounded-2xl border-[1.5px] border-line bg-white/95 px-3 py-2 backdrop-blur lg:top-3">
        <motion.span animate={urgent ? { scale: [1, 1.08, 1] } : {}} transition={{ repeat: urgent ? Infinity : 0, duration: 1 }} className={`inline-flex items-center gap-1.5 rounded-xl px-2 py-1 font-mono text-lg font-black ${urgent ? 'bg-red text-white' : 'bg-paper'}`} aria-live="off">
          <Clock size={18} /> {mm}:{String(ss).padStart(2, '0')}
        </motion.span>
        <div className="flex flex-1 flex-wrap gap-1" role="tablist" aria-label="Esercizi">
          {qs.map((qq, k) => (
            <button key={k} role="tab" aria-selected={k === i} onClick={() => setI(k)} aria-label={`Esercizio ${k + 1}${ans[k] ? ', risposto' : ''}`} className={`h-8 w-8 rounded-lg border-[1.5px] font-mono text-xs font-semibold transition ${k === i ? 'border-ink bg-pine text-white' : ans[k] ? 'border-ink text-white' : 'border-ink/30 bg-white'}`} style={k !== i && ans[k] ? { background: chInk(qq.gen.chapter) } : undefined}>{k + 1}</button>
          ))}
        </div>
        <button onClick={askFinish} className="btn btn-sm btn-pink"><Flag size={14} /> Consegna</button>
      </div>
      <ExerciseCard key={i} ex={q.ex} gen={q.gen} examMode value={ans[i]} index={i + 1} onChange={(v) => setAns((a) => a.map((x, k) => (k === i ? v : x)))} />
      <div className="mt-5 flex justify-between">
        <button disabled={i === 0} onClick={() => setI(i - 1)} className="btn"><ChevronLeft size={17} /> Precedente</button>
        {i < qs.length - 1 ? (
          <button onClick={() => setI(i + 1)} className="btn btn-ink">Successivo <ChevronRight size={17} /></button>
        ) : (
          <button onClick={askFinish} className="btn btn-pink"><Flag size={16} /> Consegna</button>
        )}
      </div>
    </div>
  )
}

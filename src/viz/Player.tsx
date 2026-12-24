import { COL_MOUSE } from '../lib/tastiera'
import { CambiaSegno } from '../components/CambiaSegno'
import { T } from '../components/Tex'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Check, ChevronFirst, ChevronLast, Eye, Lightbulb, Pause, Play, RotateCcw, StepBack, StepForward, Volume2, VolumeX, X } from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { SegnoGuida } from '../components/Guida'
import { corso } from '../corsi/attivo'
import { leggiNumero } from '../lib/numero'
import { useProgress } from '../lib/progress'
import type { Ask, Frame, View } from '../lib/types'
import { PickCtx } from './PickContext'
import { Pseudocode } from './Pseudocode'
import { ViewRender } from './Views'
import { legend, toneCls, toneGlyph } from './tones'
import { bus, celebrate } from '../lib/bus'

export type Mode = 'watch' | 'try'

interface Props {
  frames: Frame[]
  pseudo: string[]
  mode: Mode
  onAnswer?: (correct: boolean, firstTry: boolean) => void
  /** Va sotto la scena, per esempio i dati da cambiare. */
  sotto?: ReactNode
}

/** Il numero su cui si sta lavorando diventa una nota, da grave ad acuta. */
function altezzaNota(v: View): number | null {
  if (v.kind === 'stack') {
    for (const x of v.views) {
      const n = altezzaNota(x)
      if (n) return n
    }
    return null
  }
  if (v.kind !== 'array') return null
  const num = v.cells.map((c) => Number(c.v))
  const i = (['swap', 'compare', 'active', 'path', 'done'] as const).map((t) => Object.entries(v.tones ?? {}).find(([, x]) => x === t)?.[0]).find((x) => x !== undefined)
  if (i === undefined || !Number.isFinite(num[+i])) return null
  return 220 + (640 * Math.abs(num[+i])) / Math.max(1, ...num.filter(Number.isFinite).map(Math.abs))
}

function checkAnswer(ask: Ask, value: string | number): boolean {
  switch (ask.type) {
    case 'pick':
      return ask.answer.map(String).includes(String(value))
    case 'choice':
      return Number(value) === ask.answer
    case 'number': {
      const x = leggiNumero(value)
      return Number.isFinite(x) && Math.abs(x - ask.answer) <= (ask.tolerance ?? 1e-9)
    }
    case 'text':
      return String(value).trim().toLowerCase().replace(/\s+/g, '') === ask.answer.trim().toLowerCase().replace(/\s+/g, '')
  }
}

function answerText(ask: Ask, frame: Frame): string {
  if (ask.type === 'choice') return ask.options[ask.answer]
  if (ask.type === 'number') return String(ask.answer)
  if (ask.type === 'text') return ask.answer
  // pick: prova a tradurre l'id in un'etichetta
  const id = String(ask.answer[0])
  const find = (v: any): string | null => {
    if (!v) return null
    if (v.kind === 'stack') {
      for (const x of v.views) {
        const r = find(x)
        if (r) return r
      }
      return null
    }
    if (v.kind === 'tree' && v.nodes[id]) return String(v.nodes[id].label)
    if (v.kind === 'graph') {
      const n = v.nodes.find((n: any) => n.id === id)
      return n ? `vertice ${n.label}` : null
    }
    if (v.kind === 'array') {
      const [k, i] = id.split(':')
      if ((v.key ?? 'A') === k && v.cells[Number(i)]) return `${v.cells[Number(i)].v} (posizione ${Number(i) + (v.indexBase ?? 1)})`
    }
    if (v.kind === 'hash' && id.startsWith('slot:')) return `slot ${id.slice(5)}`
    if (v.kind === 'matrix') {
      const [k, rc] = id.includes(':') ? id.split(':') : ['', id]
      const [r, c] = rc.split(',').map(Number)
      if ((v.key ?? '') === k && v.cells[r]?.[c] !== undefined) return v.tex ? `$${v.cells[r][c]}$, riga ${r + 1} e colonna ${c + 1}` : `${v.cells[r][c] ?? 'la casella vuota'}, riga ${v.rowHeads?.[r] ?? r + 1}`
    }
    return null
  }
  return find(frame.view) ?? id
}

export function Player({ frames, pseudo, mode, onAnswer, sotto }: Props) {
  const fermo = useReducedMotion()
  const { p: prog, setSound } = useProgress()
  const [idx, setIdx] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [speed, setSpeed] = useState(1)
  const [answered, setAnswered] = useState<Record<number, 'ok' | 'revealed'>>({})
  const [attempts, setAttempts] = useState<Record<number, number>>({})
  const [wrongPick, setWrongPick] = useState<string | null>(null)
  const [rightPick, setRightPick] = useState<string | null>(null)
  const [feedback, setFeedback] = useState<null | { ok: boolean; text: string }>(null)
  const [numVal, setNumVal] = useState('')
  const [showHint, setShowHint] = useState(false)
  const timer = useRef<number | null>(null)
  const stageRef = useRef<HTMLDivElement>(null)

  // reset quando cambiano i frame
  useEffect(() => {
    setIdx(0)
    setPlaying(mode === 'watch' && !fermo) // guardando parte da sola
    setAnswered({})
    setAttempts({})
    setFeedback(null)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [frames, mode])

  const frame = frames[Math.min(idx, frames.length - 1)]
  const pendingAsk = mode === 'try' && frame?.ask && !answered[idx] ? frame.ask : null

  useEffect(() => {
    setWrongPick(null)
    setRightPick(null)
    setNumVal('')
    setShowHint(false)
    if (!frames[idx]?.ask) setFeedback(null)
  }, [idx, frames])

  useEffect(() => {
    const f = idx ? altezzaNota(frames[idx]?.view ?? { kind: 'text', lines: [] }) : null
    if (f) bus.emit({ type: 'nota', f })
  }, [idx, frames])

  const next = useCallback(() => {
    setIdx((i) => Math.min(frames.length - 1, i + 1))
  }, [frames.length])
  const prev = () => setIdx((i) => Math.max(0, i - 1))

  // auto play
  useEffect(() => {
    if (!playing) return
    if (pendingAsk || idx >= frames.length - 1) {
      setPlaying(false)
      return
    }
    timer.current = window.setTimeout(next, 900 / speed)
    return () => {
      if (timer.current) window.clearTimeout(timer.current)
    }
  }, [playing, idx, speed, pendingAsk, frames.length, next])

  // tastiera
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT')) return
      if (e.key === 'ArrowRight' && !pendingAsk) next()
      else if (e.key === 'ArrowLeft') prev()
      else if (e.key === 'Home') setIdx(0)
      else if (e.key === 'End' && mode === 'watch') setIdx(frames.length - 1)
      else if (e.key === ' ' && !(t && t.tagName === 'BUTTON')) {
        e.preventDefault()
        setPlaying((p) => !p)
      }
    }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [next, pendingAsk, mode, frames.length])

  const submit = (value: string | number) => {
    if (!pendingAsk) return
    const ok = checkAnswer(pendingAsk, value)
    const n = (attempts[idx] ?? 0) + 1
    setAttempts((a) => ({ ...a, [idx]: n }))
    if (ok) {
      if (pendingAsk.type === 'pick') setRightPick(String(value))
      setFeedback({ ok: true, text: n === 1 ? pick(['Esatto!', 'Giusto!', 'Perfetto.', 'Proprio così.']) : 'Giusto, ora ci sei.' })
      if (n === 1) onAnswer?.(true, true)
      else bus.emit({ type: 'sound', kind: 'ok' })
      if (n === 1) celebrate(stageRef.current, 0.35)
      window.setTimeout(() => {
        setAnswered((a) => ({ ...a, [idx]: 'ok' }))
        setFeedback(null)
        setIdx((i) => Math.min(frames.length - 1, i + 1))
      }, 750)
    } else {
      if (pendingAsk.type === 'pick') {
        setWrongPick(String(value))
        window.setTimeout(() => setWrongPick(null), 600)
      }
      setFeedback({ ok: false, text: n >= 2 ? 'Non ancora. Guarda il suggerimento o mostra la risposta.' : 'No, riprova.' })
      if (n >= 2) setShowHint(true)
      if (n === 1) onAnswer?.(false, false)
      else bus.emit({ type: 'sound', kind: 'ko' })
    }
  }

  const reveal = () => {
    if (!pendingAsk) return
    setFeedback({ ok: false, text: `La risposta è ${answerText(pendingAsk, frame)}` })
    setAnswered((a) => ({ ...a, [idx]: 'revealed' }))
    if (!attempts[idx]) onAnswer?.(false, false)
  }

  // fine percorso in modalità prova: festa proporzionale al risultato
  useEffect(() => {
    if (mode !== 'try' || idx !== frames.length - 1) return
    const total = frames.filter((f) => f.ask).length
    if (!total) return
    const first = Object.entries(answered).filter(([k, v]) => v === 'ok' && attempts[Number(k)] === 1).length
    if (first === total) {
      celebrate(null, 1.6)
      bus.emit({ type: 'sound', kind: 'win' })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idx, mode])

  const stats = useMemo(() => {
    const total = frames.filter((f) => f.ask).length
    const firstTry = Object.entries(answered).filter(([k, v]) => v === 'ok' && attempts[Number(k)] === 1).length
    const done = Object.keys(answered).length
    return { total, firstTry, done }
  }, [frames, answered, attempts])

  const atEnd = idx === frames.length - 1
  if (!frame) return null
  const ricomincia = () => {
    setIdx(0)
    setPlaying(true)
  }
  const usati = new Set<string>()
  const vedi = (v: View) => {
    if (v.kind === 'stack') v.views.forEach(vedi)
    else if (v.kind === 'tree') Object.values(v.nodes).forEach((n) => n.tone && usati.add(n.tone))
    else if (v.kind === 'graph') [...v.nodes, ...v.edges].forEach((n) => n.tone && usati.add(n.tone))
    else if (v.kind === 'timeline') v.items.forEach((n) => n.tone && usati.add(n.tone))
    else if (v.kind === 'deposito') v.items.forEach((n) => n.tone && usati.add(n.tone))
    else if ('tones' in v && v.tones) Object.values(v.tones).forEach((t) => usati.add(t))
  }
  frames.forEach((f) => vedi(f.view))
  const askIdx = frames.map((f, k) => (f.ask ? k : -1)).filter((k) => k >= 0)
  // il riquadro del codice si allarga quanto serve alla riga più lunga
  const codice = Math.round(Math.min(500, Math.max(360, Math.max(...pseudo.map((l) => l.length)) * 7.9 + 60)))

  return (
    <div className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_var(--codice)]" style={{ ['--codice' as string]: `${codice}px` }}>
      <div className="min-w-0">
        <div className="paper overflow-hidden">
          {/* il racconto di quello che succede */}
          <div className="flex items-end gap-2.5 bg-[var(--accent-soft,var(--color-yellow-soft))] px-3 pt-3 sm:gap-3.5 sm:px-5">
            <motion.span className="block mb-3.5 w-[44px] shrink-0 self-start sm:w-[54px]" animate={fermo ? undefined : { scale: feedback?.ok || atEnd ? [1, 1.12, 1] : 1 }} transition={{ duration: 0.35 }}>
              <SegnoGuida umore={feedback ? (feedback.ok ? 'felice' : 'triste') : atEnd ? 'felice' : 'calma'} passo={idx} className="block w-full" />
            </motion.span>
            <div className="mb-3.5 flex min-h-[58px] min-w-0 flex-1 items-center rounded-2xl rounded-bl-sm bg-white px-4 py-2.5">
            <motion.p key={idx + (pendingAsk ? 'a' : '')} initial={{ opacity: 0.35, y: 3 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.14 }} className="text-[16px] font-medium leading-snug sm:text-[17px]" aria-live="polite">
                {pendingAsk ? <span className="font-display text-[18px] font-semibold">{pendingAsk.type === 'pick' ? <T s={pendingAsk.prompt} /> : 'Tocca a te'}</span> : <T s={frame.msg} />}
              </motion.p>
            </div>
          </div>
          <PickCtx.Provider value={{ enabled: !!pendingAsk && pendingAsk.type === 'pick', target: pendingAsk?.type === 'pick' ? pendingAsk.target : undefined, onPick: (id) => submit(id), wrong: wrongPick, right: rightPick }}>
            <div ref={stageRef} onClick={(e) => mode === 'watch' && !(e.target as Element).closest('a,input') && (atEnd ? ricomincia() : setPlaying((p) => !p))} className={`relative grid min-h-[270px] grid-cols-[minmax(0,1fr)] items-center overflow-x-auto overflow-y-hidden px-4 py-4 sm:min-h-[320px] sm:px-6 sm:py-6 ${mode === 'watch' ? 'cursor-pointer' : ''}`}>
              <ViewRender v={frame.view} />
            </div>
          </PickCtx.Provider>

          {/* i valori delle variabili, vicino alla scena e non in fondo al codice */}
          {frame.vars && Object.keys(frame.vars).length > 0 && (
            <dl className="flex flex-wrap gap-1.5 px-4 pb-3 sm:px-6" aria-label="Variabili">
              {Object.entries(frame.vars).map(([k, v]) => (
                <motion.div key={k + String(v)} initial={{ backgroundColor: 'var(--color-yellow-soft)' }} animate={{ backgroundColor: '#ffffff' }} transition={{ duration: 0.6 }} className="flex items-baseline gap-1.5 rounded-lg border border-line px-2 py-1 text-[14.5px]">
                  <dt className="font-medium text-ink-soft">{k}</dt>
                  <dd className="font-semibold tabular-nums">{String(v)}</dd>
                </motion.div>
              ))}
            </dl>
          )}

          {/* domanda */}
          <AnimatePresence>
            {mode === 'try' && frame.ask && (pendingAsk || feedback) && (
              <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="border-t border-line bg-yellow-soft">
                <div className="px-5 py-4">
                  {idx > 0 && !frames[idx - 1].ask && <p className="mb-2 text-[15.5px] leading-snug text-ink-soft">Ultimo passo. <T s={frames[idx - 1].msg} /></p>}
                  {frame.ask.type === 'pick' ? pendingAsk && <p className="text-[16.5px] font-semibold">Tocca la risposta sulla figura.</p> : <p className="font-display text-[18px] font-semibold leading-snug"><T s={frame.ask.prompt} /></p>}
                  {pendingAsk?.type === 'choice' && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {pendingAsk.options.map((o, i) => (
                        <button key={i} onClick={() => submit(i)} className="btn btn-sm">
                          <span className="font-mono text-xs text-lead">{'ABCDEF'[i]}</span> <span><T s={o} /></span>
                        </button>
                      ))}
                    </div>
                  )}
                  {pendingAsk && (pendingAsk.type === 'number' || pendingAsk.type === 'text') && (
                    <form
                      className="mt-3 flex gap-2"
                      onSubmit={(e) => {
                        e.preventDefault()
                        if (numVal.trim()) submit(numVal)
                      }}
                    >
                      <input autoFocus={COL_MOUSE} value={numVal} onChange={(e) => setNumVal(e.target.value)} inputMode={pendingAsk.type === 'number' && corso.testi === 'chiaro' ? 'decimal' : 'text'} className="field w-36 font-mono" aria-label="Risposta" />
                      {pendingAsk.type === 'number' && corso.testi === 'chiaro' && <CambiaSegno valore={numVal} cambia={setNumVal} />}
                      <button className="btn btn-blue">Verifica</button>
                    </form>
                  )}
                  <div className="mt-3 flex flex-wrap items-center gap-3 text-sm" aria-live="assertive">
                    {feedback && (
                      <motion.span initial={{ scale: 0.7 }} animate={{ scale: 1 }} className={`inline-flex items-center gap-1 rounded-full border-[1.5px] border-line px-2.5 py-0.5 font-bold ${feedback.ok ? 'bg-green text-ink' : 'bg-white text-red'}`}>
                        {feedback.ok ? <Check size={16} /> : <X size={16} />} <span><T s={feedback.text} /></span>
                      </motion.span>
                    )}
                    {pendingAsk?.hint && !showHint && (
                      <button onClick={() => setShowHint(true)} className="tocco inline-flex items-center gap-1 font-medium text-ink-soft underline decoration-wavy decoration-pink underline-offset-4 hover:text-ink">
                        <Lightbulb size={14} /> Suggerimento
                      </button>
                    )}
                    {pendingAsk && (
                      <button onClick={reveal} className="tocco inline-flex items-center gap-1 font-medium text-ink-soft underline decoration-dotted underline-offset-4 hover:text-red">
                        <Eye size={14} /> Mostra la risposta
                      </button>
                    )}
                  </div>
                  {showHint && pendingAsk?.hint && <motion.p initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} className="mt-2 rounded-xl border-[1.5px] border-ink/20 bg-white px-3 py-2 text-sm"><T s={pendingAsk.hint} /></motion.p>}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* barra dei passi con le domande segnate */}
          <div className="relative h-2.5 border-t border-line bg-paper">
            <motion.div className="absolute inset-y-0 left-0 bg-[var(--accent,var(--color-pink))]" animate={{ width: `${(idx / Math.max(1, frames.length - 1)) * 100}%` }} transition={{ type: 'spring', stiffness: 200, damping: 30 }} />
            {mode === 'try' &&
              askIdx.map((k) => (
                <span key={k} className={`absolute top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-[1.5px] border-line ${answered[k] === 'ok' ? (attempts[k] === 1 ? 'bg-green' : 'bg-yellow') : answered[k] ? 'bg-red' : 'bg-white'}`} style={{ left: `${(k / Math.max(1, frames.length - 1)) * 100}%` }} aria-hidden />
              ))}
          </div>

          {/* controlli */}
          <div className="flex flex-wrap items-center gap-2 border-t border-line bg-white px-3 py-2.5">
            <Ctl label="Dall'inizio (Home)" onClick={() => { setIdx(0); setPlaying(false) }}><ChevronFirst size={18} /></Ctl>
            <Ctl label="Indietro (freccia sinistra)" onClick={prev} disabled={idx === 0}><StepBack size={18} /></Ctl>
            <button onClick={() => (atEnd ? ricomincia() : setPlaying((p) => !p))} disabled={!!pendingAsk || (atEnd && mode === 'try')} aria-label={playing ? 'Pausa (spazio)' : atEnd ? 'Rivedi dall’inizio' : 'Riproduci (spazio)'} className="btn btn-pink h-11 w-14 !p-0">
              {playing ? <Pause size={20} /> : atEnd && mode === 'watch' ? <RotateCcw size={20} /> : <Play size={20} />}
            </button>
            <Ctl label="Avanti (freccia destra)" onClick={next} disabled={!!pendingAsk || atEnd}><StepForward size={18} /></Ctl>
            <Ctl label="Alla fine (Fine)" onClick={() => setIdx(frames.length - 1)} disabled={mode === 'try'}><ChevronLast size={18} /></Ctl>
            <span className="font-mono text-[13px] font-semibold text-ink-soft">
              {idx + 1}/{frames.length}
            </span>
            <input type="range" min={0} max={frames.length - 1} value={idx} onChange={(e) => mode === 'watch' && setIdx(Number(e.target.value))} disabled={mode === 'try'} aria-label="Passo dell'animazione" className="mx-1 min-w-24 flex-1" />
            <Ctl label={prog.sound ? 'Spegni i suoni' : 'Accendi i suoni, ogni numero ha la sua nota'} onClick={() => setSound(!prog.sound)}>{prog.sound ? <Volume2 size={18} /> : <VolumeX size={18} />}</Ctl>
            <div role="group" aria-label="Velocità" className="flex overflow-hidden rounded-xl border-[1.5px] border-line text-xs font-semibold">
              {[0.5, 1, 2, 4].map((sp) => (
                <button key={sp} onClick={() => setSpeed(sp)} aria-pressed={speed === sp} className={`tocco px-2 py-1.5 ${speed === sp ? 'bg-pine text-white' : 'bg-white hover:bg-yellow-soft'}`}>
                  {sp}×
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1.5 px-1 text-xs font-medium text-ink-soft">
          {legend.filter((l) => usati.has(l.tone)).map((l) => (
            <span key={l.tone} className="inline-flex items-center gap-1.5">
              <span className={`relative inline-grid h-5 w-5 place-items-center rounded-md border-[1.5px] text-[12px] ${toneCls[l.tone]}`}>{toneGlyph[l.tone]}</span> {l.label}
            </span>
          ))}
          <span className="ml-auto hidden items-center gap-1 sm:inline-flex"><kbd className="kbd">←</kbd><kbd className="kbd">→</kbd> passi <kbd className="kbd">spazio</kbd> play</span>
        </div>
        {sotto}
      </div>

      <aside className="flex min-w-0 flex-col gap-4">
        {mode === 'try' && stats.total > 0 && (
          <div className="paper px-4 py-3">
            <div className="flex items-baseline justify-between">
              <span className="font-display text-3xl font-semibold">{stats.firstTry}<span className="text-lg text-lead">/{stats.total}</span></span>
              <span className="text-xs font-semibold text-lead">giuste al primo colpo</span>
            </div>
            <div className="mt-2 flex gap-1">
              {askIdx.map((k) => (
                <span key={k} className={`h-2.5 flex-1 rounded-full border-[1.5px] border-line ${answered[k] === 'ok' ? (attempts[k] === 1 ? 'bg-green' : 'bg-yellow') : answered[k] ? 'bg-red' : 'bg-white'}`} />
              ))}
            </div>
            {atEnd && <p className="mt-2 text-sm font-medium">{stats.firstTry === stats.total ? 'Tutte giuste al primo colpo.' : 'Riprova con altri numeri.'}</p>}
          </div>
        )}
        <Pseudocode lines={pseudo} active={frame.line} />
      </aside>
    </div>
  )
}

function Ctl({ children, label, onClick, disabled }: { children: React.ReactNode; label: string; onClick: () => void; disabled?: boolean }) {
  return (
    <button onClick={onClick} disabled={disabled} aria-label={label} title={label} className="btn btn-sm h-10 w-10 !p-0">
      {children}
    </button>
  )
}

function pick<T>(a: T[]): T {
  return a[Math.floor(Math.random() * a.length)]
}

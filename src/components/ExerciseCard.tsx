import { AnimatePresence, Reorder, motion, useDragControls } from 'framer-motion'
import { ArrowDown, ArrowRight, ArrowUp, Check, Delete, Eye, GripVertical, Lightbulb, MousePointerClick, RotateCcw, X } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { corso } from '../corsi/attivo'
import type { Exercise, Generator } from '../exercises/types'
import { ORDER_SEP, checkExercise, splitSeq } from '../exercises/types'
import { celebrate } from '../lib/bus'
import { chInk, chOnInk, chVars, medio } from '../lib/palette'
import { useProgress } from '../lib/progress'
import { segnaQuesiti } from '../lib/ripasso'
import type { View } from '../lib/types'
import { PickCtx, type PickState } from '../viz/PickContext'
import { ViewRender } from '../viz/Views'
import { Md, inline } from './Md'
import { Guida } from './Guida'
import { LinkDa } from './Ritorna'

const CONSIGLI = [
  'Prova a spiegarmi il problema ad alta voce. Sembra una sciocchezza, ma funziona.',
  'Rifallo con tre numeri soltanto e guarda cosa succede.',
  'Cosa sai già di sicuro? Parti da lì.',
  'Disegna la situazione su un foglio, anche storta.',
  'Pensa al caso più piccolo possibile, poi aggiungi un elemento.',
  'Se sei a metà strada, rileggi la domanda. A volte chiede una cosa più semplice.',
]
const CONSIGLI_KO = [
  'Capita. Rifai un passo indietro e controlla solo l’ultimo conto.',
  'Prova a dirmi perché quella risposta ti sembrava giusta.',
  'Se ti va, guarda la soluzione. Poi rifanne uno uguale con altri numeri.',
]

export function answerString(ex: Exercise): string {
  if (ex.kind === 'choice') return ex.options![ex.answer as number]
  if (ex.kind === 'order') return (ex.answer as string[]).join(ORDER_SEP)
  if (Array.isArray(ex.answer)) return ex.answer.join(', ')
  return ex.answer === Number.POSITIVE_INFINITY ? '∞' : String(ex.answer)
}

function answerDisplay(ex: Exercise): string {
  if (ex.kind === 'order') return (ex.answer as string[]).join(' → ')
  return answerString(ex)
}

/* ---------------------------------------------- clic sulla figura → token */
function pickTarget(v: View): PickState['target'] | null {
  if (v.kind === 'graph' || v.kind === 'tree') return 'node'
  if (v.kind === 'array') return 'cell'
  if (v.kind === 'hash') return 'slot'
  if (v.kind === 'matrix') return 'matrix'
  if (v.kind === 'stack') {
    for (const x of v.views) if (x.kind === 'graph' || x.kind === 'tree') return 'node'
    for (const x of v.views) {
      const t = pickTarget(x)
      if (t) return t
    }
  }
  return null
}

export function labelFor(v: View, id: string): string | null {
  if (v.kind === 'stack') {
    for (const x of v.views) {
      const r = labelFor(x, id)
      if (r !== null) return r
    }
    return null
  }
  if (v.kind === 'tree') return v.nodes[id] ? String(v.nodes[id].label) : null
  if (v.kind === 'graph') return v.nodes.find((n) => n.id === id)?.label ?? null
  if (v.kind === 'array') {
    const [k, i] = id.split(':')
    if ((v.key ?? 'A') === k && v.cells[Number(i)]) return String(v.cells[Number(i)].v)
  }
  if (v.kind === 'hash' && id.startsWith('slot:')) return id.slice(5)
  if (v.kind === 'matrix') {
    const [r, c] = id.split(',').map(Number)
    const x = v.cells[r]?.[c]
    return x === null || x === undefined ? null : String(x)
  }
  return null
}

/* ------------------------------------------------------- riordinamento */
function OrderItem({ item, idx, total, move, disabled, tone }: { item: string; idx: number; total: number; move: (from: number, to: number) => void; disabled: boolean; tone?: 'ok' | 'ko' }) {
  const controls = useDragControls()
  return (
    <Reorder.Item value={item} dragListener={false} dragControls={controls} className={`flex items-center gap-2 rounded-xl border-[1.5px] border-line bg-white px-2 py-2 ${tone === 'ok' ? '!bg-green-soft' : tone === 'ko' ? '!bg-red-soft' : ''}`} whileDrag={{ scale: 1.03, rotate: -1, boxShadow: '0 16px 26px -14px rgb(21 33 58 / 0.5)' }}>
      <button type="button" disabled={disabled} onPointerDown={(e) => controls.start(e)} className="grid h-8 w-7 shrink-0 cursor-grab touch-none place-items-center rounded-md text-lead hover:bg-paper active:cursor-grabbing" aria-label="Trascina">
        <GripVertical size={18} />
      </button>
      <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-ink font-mono text-xs font-semibold text-white">{idx + 1}</span>
      <Md text={item} className="min-w-0 flex-1 text-[15px] [&_p]:m-0" />
      <span className="flex shrink-0 gap-1">
        <button type="button" disabled={disabled || idx === 0} onClick={() => move(idx, idx - 1)} className="grid h-8 w-8 place-items-center rounded-lg border-[1.5px] border-ink/20 hover:border-ink disabled:opacity-30" aria-label="Sposta su">
          <ArrowUp size={15} />
        </button>
        <button type="button" disabled={disabled || idx === total - 1} onClick={() => move(idx, idx + 1)} className="grid h-8 w-8 place-items-center rounded-lg border-[1.5px] border-ink/20 hover:border-ink disabled:opacity-30" aria-label="Sposta giù">
          <ArrowDown size={15} />
        </button>
      </span>
    </Reorder.Item>
  )
}

/* ------------------------------------------------------------- scheda */
interface Props {
  ex: Exercise
  gen: Generator
  onResult?: (correct: boolean) => void
  onNext?: () => void
  examMode?: boolean // niente correzione immediata
  value?: string
  onChange?: (v: string) => void
  reveal?: boolean
  index?: number
  /** Com'era la scheda quando la si è lasciata, e chi vuole saperlo per la prossima volta. */
  ripresa?: Ripresa
  onStato?: (r: Ripresa) => void
}
export interface Ripresa {
  val: string
  stato: 'idle' | 'ok' | 'ko' | 'shown'
}

export function ExerciseCard({ ex, gen, onResult, onNext, examMode, value, onChange, reveal, index, ripresa, onStato }: Props) {
  const initial = ex.kind === 'order' ? (value || (ex.items ?? []).join(ORDER_SEP)) : (value ?? '')
  const [val, setVal] = useState(ripresa?.val ?? initial)
  const [state, setState] = useState<Ripresa['stato']>(ripresa?.stato ?? 'idle')
  const primo = useRef(true)
  const [shake, setShake] = useState(false)
  const [pending, setPending] = useState<string | null>(null) // primo vertice di un arco
  const inputRef = useRef<HTMLInputElement>(null)
  const cardRef = useRef<HTMLDivElement>(null)
  const { patch } = useProgress()

  useEffect(() => {
    if (primo.current) {
      primo.current = false
      if (ripresa) return
    }
    setVal(ex.kind === 'order' ? (value || (ex.items ?? []).join(ORDER_SEP)) : (value ?? ''))
    setState('idle')
    setPending(null)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ex])
  useEffect(() => {
    if (!examMode && (ex.kind === 'number' || ex.kind === 'text' || ex.kind === 'sequence')) inputRef.current?.focus({ preventScroll: true })
  }, [ex, examMode])

  useEffect(() => onStato?.({ val, stato: state }), [val, state, onStato])

  const set = (v: string) => {
    setVal(v)
    onChange?.(v)
    if (state === 'ko') setState('idle')
  }

  const finished = state === 'ok' || state === 'shown' || !!reveal
  const locked = finished && !examMode

  const submit = (v = val) => {
    if (examMode || state === 'ok' || state === 'shown') return
    if (!String(v).trim()) return
    const ok = checkExercise(ex, v)
    if (ex.id && state === 'idle') patch(segnaQuesiti([[ex.id, ok]]))
    if (ok) {
      setState('ok')
      onResult?.(true)
      celebrate(cardRef.current, 1.1)
    } else {
      setShake(true)
      window.setTimeout(() => setShake(false), 420)
      if (state === 'idle') onResult?.(false)
      setState('ko')
    }
  }

  const correctNow = reveal ? checkExercise(ex, val) : state === 'ok'

  // tastiera per le scelte multiple: 1..4
  useEffect(() => {
    if (ex.kind !== 'choice' || locked || examMode) return
    const h = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement
      if (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA') return
      const k = Number(e.key)
      if (k >= 1 && k <= (ex.options?.length ?? 0)) {
        set(String(k - 1))
        submit(String(k - 1))
      }
    }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  })

  // sequenze: clic sugli elementi della figura
  const target = ex.view && ex.kind === 'sequence' ? pickTarget(ex.view) : null
  const tokens = useMemo(() => (ex.kind === 'sequence' ? splitSeq(val) : []), [val, ex.kind])
  const onPick = (id: string) => {
    if (!ex.view || locked) return
    const lab = labelFor(ex.view, id)
    if (lab === null) return
    if (ex.edges) {
      if (!pending) {
        setPending(lab)
        return
      }
      if (pending === lab) {
        setPending(null)
        return
      }
      set([...tokens, `${pending}-${lab}`].join(', '))
      setPending(null)
      return
    }
    set([...tokens, lab].join(', '))
  }
  const pickValue: PickState = { enabled: !!target && !locked, target: target ?? undefined, onPick }

  // riordinamento
  const order = ex.kind === 'order' ? val.split(ORDER_SEP).filter(Boolean) : []
  const setOrder = (o: string[]) => set(o.join(ORDER_SEP))
  const move = (from: number, to: number) => {
    const o = [...order]
    const [x] = o.splice(from, 1)
    o.splice(to, 0, x)
    setOrder(o)
  }
  const correctOrder = ex.kind === 'order' ? (ex.answer as string[]) : []

  return (
    <div className={examMode ? '' : 'relative pt-[60px]'}>
      {/* il segno sta sopra la scheda e reagisce alle risposte */}
      {!examMode && (
        <div className="absolute right-5 top-0 z-10 w-12">
          <Guida frasi={state === 'ko' ? CONSIGLI_KO : CONSIGLI} umore={state === 'ok' ? 'felice' : state === 'ko' ? 'triste' : 'calma'} className="w-full" />
        </div>
      )}
    <motion.div ref={cardRef} layout className="paper overflow-hidden" style={chVars(gen.chapter)}>
      <div className="flex flex-wrap items-center gap-2 px-5 py-3" style={{ background: chInk(gen.chapter), color: chOnInk(gen.chapter) }}>
        {index !== undefined && <span className="rounded-full bg-ink px-2 py-0.5 font-mono text-xs font-semibold text-white">{index}</span>}
        <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-bold text-ink">
          cap. {gen.chapter}
        </span>
        <span className="text-sm font-semibold">{gen.name}</span>
        <span aria-label={`difficoltà ${gen.level} su 3`} className="ml-auto flex gap-0.5">
          {[1, 2, 3].map((k) => (
            <span key={k} className="h-2.5 w-2.5 rounded-full border-[1.5px] border-current" style={k <= gen.level ? { background: 'currentColor' } : undefined} />
          ))}
        </span>
      </div>

      <div className="px-5 py-5">
        <Md text={ex.prompt} className="text-[16.5px] [&_p:first-child]:mt-0" />
        {ex.view && (
          <div className="mt-4 overflow-x-auto rounded-2xl border-[1.5px] border-dashed border-ink/25 bg-paper/60 p-3">
            <PickCtx.Provider value={pickValue}>
              <ViewRender v={ex.view} />
            </PickCtx.Provider>
            {target && !locked && !reveal && (
              <p className="mt-2 flex items-center gap-1.5 text-xs font-semibold text-ink-soft">
                <MousePointerClick size={14} className="text-pink" />
                {ex.edges ? (pending ? `Hai scelto il vertice ${pending}. Ora tocca l’altro estremo dell’arco.` : "Tocca i due estremi di ogni arco, oppure scrivi qui sotto.") : 'Puoi toccare gli elementi nell’ordine giusto invece di scrivere.'}
              </p>
            )}
          </div>
        )}

        <div className={`mt-5 ${shake ? 'shake' : ''}`}>
          {ex.kind === 'choice' ? (
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2" role="radiogroup" aria-label="Risposte">
              {ex.options!.map((o, i) => {
                const chosen = String(i) === val
                const isAns = i === ex.answer
                const cls = finished && isAns ? '!bg-green !opacity-100' : chosen && (state === 'ko' || (reveal && !isAns)) ? '!bg-red-soft' : chosen ? '!bg-yellow-soft' : ''
                return (
                  <button
                    key={i}
                    role="radio"
                    aria-checked={chosen}
                    disabled={locked}
                    onClick={() => {
                      set(String(i))
                      submit(String(i))
                    }}
                    className={`btn !justify-start !whitespace-normal !px-3 !py-2.5 text-left text-[15px] !font-medium ${cls}`}
                  >
                    <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg border-[1.5px] border-line bg-white font-mono text-xs font-bold">
                      {finished && isAns ? <Check size={15} /> : chosen && state === 'ko' ? <X size={15} /> : i + 1}
                    </span>
                    <Md text={o} className="inline [&_p]:m-0 [&_p]:inline" />
                  </button>
                )
              })}
            </div>
          ) : ex.kind === 'order' ? (
            <Reorder.Group axis="y" values={order} onReorder={setOrder} className="flex flex-col gap-2">
              {order.map((it, i) => (
                <OrderItem key={it} item={it} idx={i} total={order.length} move={move} disabled={locked} tone={finished ? (correctOrder[i] === it ? 'ok' : 'ko') : undefined} />
              ))}
            </Reorder.Group>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault()
                submit()
              }}
              className="flex flex-col gap-2"
            >
              <div className="flex flex-wrap gap-2">
                <input
                  ref={inputRef}
                  value={val}
                  onChange={(e) => set(e.target.value)}
                  disabled={locked}
                  inputMode={ex.kind === 'number' && corso.testi === 'chiaro' ? 'decimal' : 'text'}
                  placeholder={ex.placeholder ?? (ex.kind === 'sequence' ? 'valori separati da virgola' : ex.kind === 'number' ? 'numero' : 'risposta')}
                  aria-label="Risposta"
                  aria-invalid={state === 'ko'}
                  className={`field min-w-0 flex-1 font-mono ${state === 'ko' ? '!border-red' : state === 'ok' ? '!border-green' : ''}`}
                />
                {!examMode && !finished && <button className="btn btn-blue">Verifica</button>}
              </div>
              {ex.kind === 'sequence' && tokens.length > 0 && !locked && !reveal && (
                <div className="flex flex-wrap items-center gap-1.5" aria-label="Risposta finora">
                  <AnimatePresence initial={false}>
                    {tokens.map((t, i) => (
                      <motion.span key={`${i}-${t}`} initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.5, opacity: 0 }} className="rounded-lg border-[1.5px] border-line bg-white px-2 py-0.5 font-mono text-sm font-semibold" style={{ background: medio(chInk(gen.chapter)) }}>
                        {t}
                      </motion.span>
                    ))}
                  </AnimatePresence>
                  <button type="button" onClick={() => set(tokens.slice(0, -1).join(', '))} className="ml-1 inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-ink-soft hover:bg-paper">
                    <Delete size={14} /> togli l'ultimo
                  </button>
                  <button type="button" onClick={() => set('')} className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-ink-soft hover:bg-paper">
                    <RotateCcw size={13} /> ricomincia
                  </button>
                </div>
              )}
            </form>
          )}
          {ex.kind === 'order' && !examMode && !finished && (
            <button onClick={() => submit()} className="btn btn-blue mt-3">
              Verifica l'ordine
            </button>
          )}
        </div>

        {!examMode && !finished && (
          <div className="mt-4 flex flex-wrap items-center gap-3 text-sm" aria-live="polite">
            {state === 'ko' && (
              <motion.span initial={{ scale: 0.7 }} animate={{ scale: 1 }} className="inline-flex items-center gap-1 rounded-full border-[1.5px] border-line bg-red px-2.5 py-0.5 font-semibold text-white">
                <X size={15} /> Non ancora, prova di nuovo
              </motion.span>
            )}
            <button onClick={() => { setState('shown'); if (state === 'idle') onResult?.(false) }} className="tocco inline-flex items-center gap-1 font-medium text-ink-soft underline decoration-dotted underline-offset-4 hover:text-ink">
              <Eye size={14} /> {state === 'ko' ? 'Mostra la soluzione' : 'Non lo so, mostrami la soluzione'}
            </button>
          </div>
        )}
      </div>

      <AnimatePresence>
        {finished && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} className={`border-t border-line ${correctNow ? 'bg-green-soft' : 'bg-yellow-soft'}`}>
            <div className="px-5 py-4">
              <div className="mb-2 flex flex-wrap items-center gap-2 font-display text-xl font-semibold">
                {correctNow ? (
                  <motion.span initial={{ scale: 0.5, rotate: -8 }} animate={{ scale: 1, rotate: 0 }} className="inline-flex items-center gap-1.5 rounded-full border-[1.5px] border-line bg-green px-3 py-0.5 text-ink">
                    <Check size={20} /> Giusto
                  </motion.span>
                ) : (
                  <>
                    <Lightbulb size={20} /> Soluzione
                    <span className="rounded-lg border-[1.5px] border-line bg-white px-2 py-0.5 text-[17px] font-medium" style={{ fontFamily: 'var(--font-sans)' }}>{inline(answerDisplay(ex))}</span>
                  </>
                )}
              </div>
              <Md text={ex.explain} className="text-[15.5px]" />
              {(onNext || gen.algo) && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {onNext && (
                    <button autoFocus onClick={onNext} className="btn btn-ink">
                      Prossimo esercizio <ArrowRight size={17} />
                    </button>
                  )}
                  {gen.algo && (
                    <LinkDa nome="all’esercizio" to={`/algoritmo/${gen.algo}?vista=prova`} className="btn">
                      Rivedilo animato
                    </LinkDa>
                  )}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
    </div>
  )
}

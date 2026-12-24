import { ConNome } from '../components/Tex'
import { AnimatePresence, motion } from 'framer-motion'
import { Check, ChevronDown, Eye, Hand, RotateCcw, TriangleAlert, X } from 'lucide-react'
import { useRef, useState } from 'react'
import { Codice } from '../components/Codice'
import { Md, inline } from '../components/Md'
import { LinkDa } from '../components/Ritorna'
import { M } from '../components/Tex'
import { algoDi, corso } from '../corsi/attivo'
import type { Block, InkKey } from './tipi'
import { celebrate } from '../lib/bus'
import { useProgress } from '../lib/progress'

const Txt = ({ t, className = '' }: { t: string; className?: string }) => <Md text={t} auto={false} className={`lettura ${className}`} />

/* ------------------------------------------------ formula a inchiostri
   Ogni colore della formula ha la sua voce sotto. Toccando un pezzo di
   formula o una voce, il resto della stampa sbiadisce.                    */
function Formula({ tex, ink }: { tex: string; ink?: [InkKey, string, string][] }) {
  const [hot, setHot] = useState<InkKey | null>(null)
  const [held, setHeld] = useState<InkKey | null>(null)
  const on = hot ?? held
  const keyOf = (t: EventTarget): InkKey | null => {
    const el = (t as Element).closest?.('.ink')
    const c = el && [...el.classList].find((x) => x.startsWith('ink-'))
    return c ? (c.slice(4) as InkKey) : null
  }
  return (
    <figure className="formula" data-hot={on ?? undefined}>
      <div
        className={ink ? 'cursor-pointer' : ''}
        onPointerMove={ink ? (e) => e.pointerType === 'mouse' && setHot(keyOf(e.target)) : undefined}
        onPointerLeave={() => setHot(null)}
        onClick={ink ? (e) => setHeld((h) => { const k = keyOf(e.target); return k === h ? null : k }) : undefined}
      >
        <M block>{tex}</M>
      </div>
      {ink && (
        <figcaption className="formula-key" data-cols={ink.length === 4 || ink.length === 2 ? 2 : ink.length === 1 ? 1 : 3}>
          {ink.map(([k, sym, why]) => (
            <button key={k} type="button" aria-pressed={held === k} data-on={on === k || undefined} className={`ink-row ink-row-${k}`} onClick={() => setHeld((h) => (h === k ? null : k))} onPointerEnter={(e) => e.pointerType === 'mouse' && setHot(k)} onPointerLeave={() => setHot(null)}>
              <span className="ink-sym">
                <M>{sym}</M>
              </span>
              <span>
                <Md text={why} auto={false} className="lettura inline [&_p]:!m-0 [&_p]:inline" />
              </span>
            </button>
          ))}
        </figcaption>
      )}
    </figure>
  )
}

/* ------------------------------------------------------------ teoremi */
function Theorem({ b }: { b: Extract<Block, { k: 'thm' }> }) {
  const [n, setN] = useState(0) // passi di dimostrazione scoperti
  const steps = b.proof ?? []
  return (
    <section className="theorem">
      <h3 className="theorem-name">
        {b.kind}
        {b.name && <span className="font-medium">: {inline(b.name, '', false)}</span>}
      </h3>
      <div className="px-5 pb-4 pt-3 sm:px-6">
        <Txt t={b.t} className="!text-[1.12rem]" />
        {steps.length > 0 && n === 0 && (
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <button className="btn btn-sm" onClick={() => setN(1)}>
              <Eye size={15} /> Dimostrazione, un passo alla volta
            </button>
            <button className="tocco text-[14px] font-medium text-ink-soft underline decoration-rule decoration-2 underline-offset-4 hover:decoration-ink" onClick={() => setN(steps.length)}>
              tutta insieme
            </button>
          </div>
        )}
        {n > 0 && (
          <ol className="proof">
            {steps.slice(0, n).map((s, i) => (
              <motion.li key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}>
                <Txt t={i === steps.length - 1 ? `${s} $\\blacksquare$` : s} />
              </motion.li>
            ))}
          </ol>
        )}
        {n > 0 && (
          <div className="mt-3 flex flex-wrap items-center gap-3">
            {n < steps.length ? (
              <button className="btn btn-sm btn-ink" onClick={() => setN(n + 1)}>
                <ChevronDown size={15} /> Passo successivo ({n} di {steps.length})
              </button>
            ) : (
              <button className="btn btn-sm" onClick={() => setN(0)}>
                <RotateCcw size={14} /> Richiudi e prova a rifarla
              </button>
            )}
          </div>
        )}
      </div>
    </section>
  )
}

/* ----------------------------------------------------- esempio svolto */
function Worked({ b }: { b: Extract<Block, { k: 'ex' }> }) {
  const [n, setN] = useState(1)
  const done = n >= b.steps.length
  return (
    <section className="worked">
      <h3 className="font-display text-[1.25rem] font-semibold">{inline(b.title, '', false)}</h3>
      <Txt t={b.ask} />
      <ol className="mt-3 flex flex-col">
        {b.steps.slice(0, n).map(([tex, note], i) => (
          <motion.li key={i} initial={i ? { opacity: 0, y: -8 } : false} animate={{ opacity: 1, y: 0 }} className="worked-step">
            <M block className="!my-0">
              {tex}
            </M>
            {note && <Txt t={note} className="worked-note" />}
          </motion.li>
        ))}
      </ol>
      {!done ? (
        <button className="btn btn-sm mt-4" onClick={() => setN(n + 1)}>
          <ChevronDown size={15} /> Provaci, poi scopri il passaggio
        </button>
      ) : (
        b.end && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <Txt t={b.end} className="mt-3" />
          </motion.div>
        )
      )}
    </section>
  )
}

/* ------------------------------------------------ domanda di controllo */
function Check1({ b, chapter }: { b: Extract<Block, { k: 'q' }>; chapter: number }) {
  const { record } = useProgress()
  const [got, setGot] = useState<number | null>(null)
  const [tried, setTried] = useState<number[]>([])
  const ref = useRef<HTMLDivElement>(null)
  const right = got === b.ok
  const pick = (i: number) => {
    if (right || tried.includes(i)) return
    setGot(i)
    if (i === b.ok) {
      if (!tried.length) record(`lezione:${chapter}`, true, 8, chapter)
      celebrate(ref.current, 0.5)
    } else {
      if (!tried.length) record(`lezione:${chapter}`, false, 0, chapter)
      setTried((t) => [...t, i])
    }
  }
  return (
    <section ref={ref} className="my-8 border-y border-line py-5">
      <Txt t={b.q} className="!text-[1.15rem] font-medium" />
      <div className="mt-3 flex flex-wrap gap-2.5">
        {b.opts.map((o, i) => {
          const bad = tried.includes(i)
          const ok = right && i === b.ok
          return (
            <button key={i} onClick={() => pick(i)} disabled={bad || (right && !ok)} className={`btn max-w-full !whitespace-normal text-left text-[16px] ${ok ? 'btn-green' : bad ? '!bg-red-soft' : ''}`}>
              {ok && <Check size={17} className="shrink-0" />}
              {bad && <X size={17} className="shrink-0" />}
              <ConNome s={o}>
                <Md text={o} auto={false} className="!text-[16px] !leading-snug [&_p]:!m-0" />
              </ConNome>
            </button>
          )
        })}
      </div>
      <div aria-live="polite">
        <AnimatePresence>
          {right && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} className="overflow-hidden">
              <Txt t={b.why} className="pt-3" />
            </motion.div>
          )}
        </AnimatePresence>
        {!right && tried.length > 0 && <p className="mt-3 text-[15px] font-semibold text-red">Non è questa. Rileggi la definizione qui sopra e riprova.</p>}
      </div>
    </section>
  )
}

/* ----------------------------------------------------------- dispaccio */
export function BlockView({ b, chapter, qui }: { b: Block; chapter: number; qui?: string }) {
  switch (b.k) {
    case 'p':
      return <Txt t={b.t} />
    case 'def':
      return (
        <section className="definition">
          <h3>{inline(b.name, '', false)}</h3>
          <Txt t={b.t} />
        </section>
      )
    case 'thm':
      return <Theorem b={b} />
    case 'code':
      return <Codice testo={b.t} uscita={b.out} />
    case 'f':
      return <Formula tex={b.tex} ink={b.ink} />
    case 'ex':
      return <Worked b={b} />
    case 'trap':
      return (
        <section className="trap">
          <h3 className="flex items-center gap-2 font-display text-[1.1rem] font-semibold">
            <TriangleAlert size={20} /> Errore tipico
          </h3>
          <Txt t={b.t} className="mt-1" />
        </section>
      )
    case 'q':
      return <Check1 b={b} chapter={chapter} />
    case 'w': {
      const W = corso.figure[b.id]
      return (
        <div className="my-8">
          <W />
        </div>
      )
    }
    case 'algo':
      return (
        <p className="my-6 flex flex-wrap items-center gap-2.5">
          {b.ids.map((id) => (
            <LinkDa key={id} nome="alla lezione" qui={qui} to={`/algoritmo/${id}?vista=prova`} className="btn" style={{ ['--btn-bg' as string]: 'var(--accent)', ['--btn-fg' as string]: 'var(--on-accent)' }}>
              <Hand size={17} /> Prova {algoDi(id)!.name}
            </LinkDa>
          ))}
        </p>
      )
  }
}

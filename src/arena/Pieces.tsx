import { AnimatePresence, Reorder, motion, useDragControls } from 'framer-motion'
import { ArrowRight, Check, GripVertical, Lightbulb, Shuffle, Undo2, X } from 'lucide-react'
import { useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { FormatArt } from '../components/DalCorso'
import { Md } from '../components/Md'
import { algoDi, corso } from '../corsi/attivo'
import type { Puzzle } from '../corsi/tipi'
import { bodyOf, codeOf, firstError, makePieces, type Piece } from './pezzi'
import { celebrate } from '../lib/bus'
import { chInk, chOnInk, chVars } from '../lib/palette'
import { useProgress } from '../lib/progress'
import { makeRng } from '../lib/rng'
import { Pseudocode } from '../viz/Pseudocode'

const LEVELS = [
  { n: 1, name: 'Per scaldarsi', note: 'righe giuste, da mettere in ordine' },
  { n: 2, name: 'Con un’intrusa', note: 'una riga è sbagliata e va lasciata fuori' },
  { n: 3, name: 'Difficile', note: 'codice lungo, due intruse' },
] as const

/* ------------------------------------------------------------- catalogo */
export function Pieces() {
  const [sp, setSp] = useSearchParams()
  const { p } = useProgress()
  const cur = corso.puzzles.find((x) => x.id === sp.get('algo'))
  const done = (id: string) => (p.flags[`pezzi:${id}`] ?? 0) > 0
  const open = (id: string) => setSp({ algo: id })
  const solved = corso.puzzles.filter((x) => done(x.id)).length

  if (cur) {
    const rest = corso.puzzles.filter((x) => !done(x.id) && x.id !== cur.id)
    const next = rest.find((x) => x.level >= cur.level) ?? rest[0] ?? corso.puzzles[(corso.puzzles.indexOf(cur) + 1) % corso.puzzles.length]
    return <Board key={cur.id} puzzle={cur} next={next} onOpen={open} onList={() => setSp({})} />
  }
  const surprise = () => {
    const todo = corso.puzzles.filter((x) => !done(x.id))
    open(makeRng().pick(todo.length ? todo : corso.puzzles).id)
  }
  return (
    <div>
      <header className="paper grid grid-cols-1 overflow-hidden lg:grid-cols-2">
        <div className="relative aspect-[9/5] overflow-hidden border-line bg-(--t-blu) max-lg:border-b lg:order-last lg:aspect-auto lg:min-h-72 lg:border-l" aria-hidden>
          <FormatArt id="pezzi" play />
        </div>
        <div className="flex flex-col items-start justify-center gap-6 p-6 sm:p-8">
          <div>
            <h1 className="font-display text-[clamp(28px,7vw,44px)] font-semibold leading-[1.12]">
              Codice a pezzi
            </h1>
            <p className="mt-3 max-w-[56ch] text-[16.5px] text-ink-soft">
              Le righe di un algoritmo si sono mescolate. Rimettile in ordine, un pezzo alla volta. Per ora ne hai ricomposti {solved} su {corso.puzzles.length}.
            </p>
          </div>
          <button onClick={surprise} className="btn btn-ink">
            <Shuffle size={17} /> Scegli per me
          </button>
        </div>
      </header>
      {LEVELS.map((l) => (
        <section key={l.n} className="mt-9" aria-labelledby={`liv${l.n}`}>
          <div className="flex flex-wrap items-baseline gap-x-3">
            <h2 id={`liv${l.n}`} className="font-display text-2xl font-semibold">
              {l.name}
            </h2>
            <span className="text-ink-soft">{l.note}</span>
          </div>
          <ul className="mt-3 flex flex-wrap gap-2.5">
            {corso.puzzles.filter((x) => x.level === l.n).map((x) => {
              const ch = algoDi(x.algo)!.chapter
              return (
                <li key={x.id} className="max-w-full">
                  <button onClick={() => open(x.id)} className="btn max-w-full !whitespace-normal !gap-2.5 !px-3 text-left" style={{ borderColor: chInk(ch) }}>
                    <span className="grid h-6 w-6 shrink-0 place-items-center rounded-md border-[1.5px] border-line text-[12px] font-bold" style={done(x.id) ? { background: chInk(ch), color: chOnInk(ch) } : undefined}>
                      {done(x.id) ? <Check size={14} aria-label="Risolto" /> : ch}
                    </span>
                    {x.name}
                  </button>
                </li>
              )
            })}
          </ul>
        </section>
      ))}
    </div>
  )
}

/* -------------------------------------------------------------- tavolo */
function Row({ piece, idx, indent, state, locked, onRemove, onMove }: { piece: Piece; idx: number; indent: number; state?: 'ok' | 'ko'; locked: boolean; onRemove: () => void; onMove: (d: -1 | 1) => void }) {
  const controls = useDragControls()
  return (
    <Reorder.Item
      value={piece.id}
      layoutId={piece.id}
      dragListener={false}
      dragControls={controls}
      style={{ marginLeft: `min(${indent * 26}px, ${indent * 5}vw)` }}
      whileDrag={{ scale: 1.03, zIndex: 5 }}
      className={`relative flex min-h-11 items-center rounded-lg border-[1.5px] border-line ${state === 'ok' ? 'bg-green-soft' : state === 'ko' ? 'bg-red-soft' : 'bg-white'}`}
    >
      <button disabled={locked} onPointerDown={(e) => controls.start(e)} className="grid h-10 w-7 shrink-0 cursor-grab touch-none place-items-center text-lead active:cursor-grabbing disabled:opacity-30" aria-label={`Trascina la riga ${idx + 1}`} tabIndex={-1}>
        <GripVertical size={16} />
      </button>
      <button
        disabled={locked}
        onClick={onRemove}
        onKeyDown={(e) => {
          if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
            e.preventDefault()
            onMove(e.key === 'ArrowUp' ? -1 : 1)
          }
        }}
        className="min-w-0 flex-1 py-1.5 pr-2 text-left font-mono text-[13.5px] font-medium leading-snug sm:text-[14.5px]"
        aria-label={`Riga ${idx + 1}, ${piece.text}. Invio la toglie, le frecce su e giù la spostano`}
      >
        {piece.text}
      </button>
      {state === 'ko' && <X size={18} className="mr-2 shrink-0 text-red" aria-label="Fuori posto" />}
      {state === 'ok' && <Check size={18} className="mr-2 shrink-0 text-green-deep" aria-label="Al suo posto" />}
    </Reorder.Item>
  )
}

function Board({ puzzle, next, onOpen, onList }: { puzzle: Puzzle; next: Puzzle; onOpen: (id: string) => void; onList: () => void }) {
  const { record, flag, setBest, played, p } = useProgress()
  const { head, body } = useMemo(() => bodyOf(puzzle.algo, puzzle.fn), [puzzle])
  const algo = algoDi(puzzle.algo)!
  const pieces = useMemo(() => makePieces(puzzle, makeRng(), puzzle.level - 1), [puzzle])
  const byId = useMemo(() => Object.fromEntries(pieces.map((x) => [x.id, x])), [pieces])
  const [placed, setPlaced] = useState<string[]>([])
  const [checked, setChecked] = useState<number | null>(null) // prima riga sbagliata, −1 = tutto giusto
  const [tries, setTries] = useState(0)
  const [hints, setHints] = useState(0)
  const sheet = useRef<HTMLDivElement>(null)
  const won = checked === -1
  const tray = pieces.filter((x) => !placed.includes(x.id))
  const full = placed.length === body.length
  const fakes = pieces.filter((x) => x.fake)

  const edit = (ids: string[]) => {
    setPlaced(ids)
    setChecked(null)
  }
  const move = (i: number, d: -1 | 1) => {
    const j = i + d
    if (j < 0 || j >= placed.length) return
    const a = [...placed]
    ;[a[i], a[j]] = [a[j], a[i]]
    edit(a)
  }
  const errAt = (ids: string[]) => firstError(puzzle, body, ids.map((id) => byId[id].text))

  const check = () => {
    const e = errAt(placed)
    setChecked(e)
    if (e === -1) {
      const clean = tries === 0 && hints === 0
      const fresh = !p.flags[`pezzi:${puzzle.id}`]
      const total = corso.puzzles.filter((x) => (p.flags[`pezzi:${x.id}`] ?? 0) > 0).length + (fresh ? 1 : 0)
      record(`pezzi:${puzzle.id}`, true, puzzle.level * 10 + (clean ? 10 : 0), algo.chapter)
      flag(`pezzi:${puzzle.id}`)
      setBest('pezzi', total)
      played('pezzi')
      celebrate(sheet.current, 1.2)
    } else {
      if (tries === 0) record(`pezzi:${puzzle.id}`, false, 0, algo.chapter)
      setTries((t) => t + 1)
    }
  }
  // l'aiuto mette al posto giusto la prima riga che manca o che è sbagliata
  const hint = () => {
    const e = errAt(placed)
    const at = e < 0 ? placed.length : Math.min(e, placed.length)
    const prefix = placed.slice(0, at)
    const good = pieces.find((x) => !x.fake && !prefix.includes(x.id) && errAt([...prefix, x.id]) !== at)
    if (!good) return
    const rest = placed.slice(at).filter((id) => id !== good.id)
    edit([...prefix, good.id, ...rest].slice(0, body.length))
    setHints((h) => h + 1)
  }

  return (
    <div style={chVars(algo.chapter)}>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-[clamp(28px,5vw,40px)] font-semibold leading-[1.12]">{puzzle.name}</h1>
          <p className="mt-2 text-ink-soft" aria-live="polite">
            {won
              ? tries || hints
                ? 'Rimontato.'
                : 'Ricomposto al primo colpo, senza aiuti.'
              : checked !== null
                ? checked === 0
                  ? 'Già la prima riga non torna.'
                  : `Fino alla riga ${checked} va tutto bene. La ${checked + 1} no.`
                : puzzle.level > 1
                  ? `Tocca le righe nell’ordine giusto. ${puzzle.level === 2 ? 'Ce n’è una' : 'Ce ne sono due'} di troppo, ${puzzle.level === 2 ? 'lasciala' : 'lasciale'} fuori.`
                  : 'Tocca le righe nell’ordine giusto. Sul foglio puoi trascinarle o toglierle.'}
          </p>
        </div>
        <button onClick={onList} className="btn btn-sm">
          Tutti i codici
        </button>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
        <div ref={sheet} className="paper p-4">
          <p className="overflow-x-auto whitespace-pre border-b border-line pb-2.5 font-mono text-[13px] font-bold sm:text-[14.5px]">{head}</p>
          <Reorder.Group axis="y" values={placed} onReorder={(v: string[]) => edit(v)} className="mt-3 flex flex-col gap-1.5" as="ol">
            {placed.map((id, i) => (
              <Row key={id} piece={byId[id]} idx={i} indent={body[i]?.indent ?? 0} locked={won} state={checked === null ? undefined : checked === -1 || i < checked ? 'ok' : i === checked ? 'ko' : undefined} onRemove={() => edit(placed.filter((x) => x !== id))} onMove={(d) => move(i, d)} />
            ))}
          </Reorder.Group>
          <ol className="mt-1.5 flex flex-col gap-1.5" aria-label={`${body.length - placed.length} righe ancora vuote`}>
            {body.slice(placed.length).map((l, k) => (
              <li key={k} className={`h-11 rounded-lg border-[1.5px] border-dashed ${k === 0 ? 'border-ink/60 bg-yellow-soft/60' : 'border-ink/20'}`} style={{ marginLeft: `min(${l.indent * 26}px, ${l.indent * 5}vw)` }} />
            ))}
          </ol>
        </div>

        <div>
          {won ? (
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="flex flex-col gap-4">
              <Pseudocode lines={codeOf(puzzle.algo)} />
              {fakes.map((f) => (
                <div key={f.id} className="rounded-xl border-[1.5px] border-line bg-yellow-soft p-4">
                  <p className="font-mono text-sm font-semibold line-through decoration-red decoration-2">{f.text}</p>
                  <Md text={f.fake!} className="mt-1 text-[15px]" />
                </div>
              ))}
              <div className="flex flex-wrap gap-2">
                <button autoFocus onClick={() => onOpen(next.id)} className="btn btn-ink">
                  Prossimo, {next.name} <ArrowRight size={16} />
                </button>
                <Link to={`/algoritmo/${puzzle.algo}?vista=guarda`} className="btn">
                  Guardalo lavorare
                </Link>
              </div>
            </motion.div>
          ) : (
            <>
              <ul className="flex flex-col items-start gap-2" aria-label="Righe da sistemare">
                <AnimatePresence mode="popLayout">
                  {tray.map((x) => (
                    <motion.li key={x.id} layoutId={x.id} layout className="max-w-full" transition={{ type: 'spring', stiffness: 500, damping: 38 }}>
                      <button
                        disabled={full}
                        onClick={() => edit([...placed, x.id])}
                        className="btn !justify-start !whitespace-normal !px-3 !py-2 text-left font-mono text-[13.5px] !font-medium sm:text-[14.5px]"
                        style={{ borderColor: chInk(algo.chapter) }}
                      >
                        {x.text}
                      </button>
                    </motion.li>
                  ))}
                </AnimatePresence>
              </ul>
              <div className="mt-5 flex flex-wrap gap-2">
                <button onClick={check} disabled={!full} className="btn btn-blue">
                  <Check size={17} /> Controlla
                </button>
                <button onClick={hint} className="btn">
                  <Lightbulb size={17} /> Metti la prossima riga
                </button>
                <button onClick={() => edit([])} disabled={!placed.length} className="btn">
                  <Undo2 size={17} /> Svuota
                </button>
              </div>
              {!full && <p className="mt-3 text-sm font-medium text-lead">Mancano {body.length - placed.length} righe.</p>}
            </>
          )}
        </div>
      </div>
    </div>
  )
}

import { motion } from 'framer-motion'
import { BookOpen, Dices, Dumbbell, Eye, Hand, Play, Puzzle, Star } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { Md } from '../components/Md'
import { LinkDa } from '../components/Ritorna'
import { T } from '../components/Tex'
import { Pick, Slide } from '../lesson/kit'
import { algoDi, capitolo, corso } from '../corsi/attivo'
import { leggiNumero } from '../lib/numero'
import type { Algorithm, Field, Input } from '../lib/types'
import { useProgress } from '../lib/progress'
import { makeRng } from '../lib/rng'
import { Player, type Mode } from '../viz/Player'
import { Pseudocode } from '../viz/Pseudocode'
import { chInk, chOnInk, chSoft, chVars, medio } from '../lib/palette'

function fieldToString(f: Field, v: any): string {
  if (f.type === 'numbers') return Array.isArray(v) ? v.join(', ') : String(v ?? '')
  return v === undefined || v === null ? '' : String(v)
}

/** Una griglia di numeri da riscrivere, casella per casella. */
function Griglia({ f, v, cambia }: { f: Extract<Field, { type: 'matrice' }>; v: number[] | number[][]; cambia: (v: number[] | number[][]) => void }) {
  const righe = (Array.isArray(v[0]) ? v : (v as number[]).map((x) => [x])) as number[][]
  const [testo, setTesto] = useState<Record<string, string>>({})
  useEffect(() => setTesto({}), [v])
  const top = f.max ?? 99
  const metti = (i: number, j: number, s: string) => {
    const x = Number(leggiNumero(s).toPrecision(12))
    if (!s.trim() || !Number.isFinite(x)) return setTesto({})
    const n = righe.map((r, a) => r.map((y, b) => (a === i && b === j ? Math.max(-top, Math.min(top, x)) : y)))
    cambia(f.colonne === 1 ? n.map((r) => r[0]) : n)
  }
  return (
    <fieldset className="flex flex-col gap-1">
      <legend className="mb-1.5 text-[15px] font-semibold"><T s={f.label} /></legend>
      <div className="parentesi inline-grid w-fit gap-1.5" style={{ gridTemplateColumns: `repeat(${f.colonne}, 3.4rem)` }}>
        {righe.map((r, i) =>
          r.map((x, j) => (
            <input
              key={`${i}${j}`}
              inputMode="text"
              aria-label={`${f.label.replace(/\$/g, '')}, riga ${i + 1}, colonna ${j + 1}`}
              value={testo[`${i},${j}`] ?? String(x)}
              onFocus={(e) => e.target.select()}
              onChange={(e) => setTesto({ ...testo, [`${i},${j}`]: e.target.value })}
              onBlur={(e) => testo[`${i},${j}`] !== undefined && metti(i, j, e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && (e.target as HTMLInputElement).blur()}
              className="field h-11 !px-1 text-center text-[16px] font-semibold tabular-nums"
            />
          )),
        )}
      </div>
    </fieldset>
  )
}

/** Matrici, cursori e scelte. Ogni modifica fa ripartire l'animazione. */
function Comandi({ algo, input, onApply }: { algo: Algorithm; input: Input; onApply: (i: Input) => void }) {
  const metti = (k: string, v: unknown) => onApply({ ...input, [k]: v })
  return (
    <div className="flex flex-wrap items-start gap-x-8 gap-y-5">
      {algo.fields.map((f) =>
        f.type === 'matrice' ? (
          <Griglia key={f.key} f={f} v={input[f.key]} cambia={(v) => metti(f.key, v)} />
        ) : f.type === 'select' ? (
          <div key={f.key} className="flex flex-col gap-2">
            <span className="text-[15px] font-semibold"><T s={f.label} /></span>
            <Pick label={f.label.replace(/\$/g, '')} value={String(input[f.key])} onChange={(v) => metti(f.key, v)} options={f.options.map((o) => ({ id: o.value, label: o.label }))} />
          </div>
        ) : f.type === 'number' ? (
          <div key={f.key} className="w-full max-w-sm"><Slide label={f.label} value={Number(input[f.key])} min={f.min ?? 0} max={f.max ?? 10} step={f.passo ?? 1} onChange={(v) => metti(f.key, v)} /></div>
        ) : (
          <Scritto key={f.key} f={f} v={fieldToString(f, input[f.key])} cambia={(v) => metti(f.key, v)} />
        ),
      )}
    </div>
  )
}
function Scritto({ f, v, cambia }: { f: Field; v: string; cambia: (v: unknown) => void }) {
  const [s, setS] = useState(v)
  useEffect(() => setS(v), [v])
  const fine = () => {
    if (s === v) return
    if (f.type !== 'numbers') return cambia(s.trim().slice(0, 16))
    const a = s.split(/[,\s;]+/).filter(Boolean).map(Number).filter(Number.isFinite).slice(0, f.maxLen ?? 8)
    if (a.length) cambia(a)
    else setS(v)
  }
  return (
    <label className="flex min-w-[180px] flex-col gap-1.5 text-[15px] font-semibold">
      <span><T s={f.label} /></span>
      <input value={s} onChange={(e) => setS(e.target.value)} onBlur={fine} onKeyDown={(e) => e.key === 'Enter' && (e.target as HTMLInputElement).blur()} className="field h-11 text-[16px] font-semibold tabular-nums" />
    </label>
  )
}

function InputEditor({ algo, input, onApply }: { algo: Algorithm; input: Input; onApply: (i: Input) => void }) {
  const [draft, setDraft] = useState<Record<string, string>>({})
  useEffect(() => {
    setDraft(Object.fromEntries(algo.fields.map((f) => [f.key, fieldToString(f, input[f.key])])))
  }, [algo, input])
  const apply = (d = draft) => {
    const out: Input = { ...input }
    for (const f of algo.fields) {
      const raw = d[f.key] ?? ''
      if (f.type === 'numbers') {
        let arr = raw.split(/[,\s;]+/).map((s) => s.trim()).filter(Boolean).map(Number).filter((x) => Number.isFinite(x))
        if (f.maxLen) arr = arr.slice(0, f.maxLen)
        out[f.key] = arr
      } else if (f.type === 'number') {
        let x = Number(raw)
        if (!Number.isFinite(x)) x = Number(algo.defaults[f.key]) || 0
        if (f.min !== undefined) x = Math.max(f.min, x)
        if (f.max !== undefined) x = Math.min(f.max, x)
        out[f.key] = x
      } else out[f.key] = f.type === 'text' && f.maxLen ? raw.slice(0, f.maxLen * 4) : raw
    }
    // se il numero di vertici cambia, le posizioni salvate non valgono più
    if (out.pos && Array.isArray(out.pos) && Number(out.n) !== out.pos.length) delete out.pos
    onApply(out)
  }
  return (
    <form
      className="flex flex-wrap items-end gap-3"
      onSubmit={(e) => {
        e.preventDefault()
        apply()
      }}
    >
      {algo.fields.map((f) => (
        <label key={f.key} className={`flex flex-col gap-1 text-xs font-semibold text-ink-soft ${f.type === 'numbers' || f.type === 'text' ? 'min-w-[200px] flex-1' : ''}`}>
          {f.label}
          {f.type === 'select' ? (
            <select
              value={draft[f.key] ?? ''}
              onChange={(e) => {
                const d = { ...draft, [f.key]: e.target.value }
                setDraft(d)
                apply(d)
              }}
              className="field !py-1.5 text-sm font-medium"
            >
              {f.options.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
          ) : (
            <input value={draft[f.key] ?? ''} onChange={(e) => setDraft({ ...draft, [f.key]: e.target.value })} className={`field !py-1.5 font-mono text-[15px] font-medium ${f.type === 'number' ? 'w-24' : ''}`} />
          )}
        </label>
      ))}
      <button className="btn btn-sm">Applica</button>
    </form>
  )
}

export default function AlgorithmPage() {
  const { id } = useParams()
  const algo = algoDi(id ?? '')
  const [params, setParams] = useSearchParams()
  const tab = (params.get('vista') as 'teoria' | 'guarda' | 'prova' | 'gioca') || 'guarda'
  const setTab = (t: string) => setParams({ vista: t }, { replace: true })
  const [input, setInput] = useState<Input>(() => (algo ? { ...algo.defaults } : {}))
  const { markSeen, record, p } = useProgress()

  useEffect(() => {
    if (algo) {
      setInput({ ...algo.defaults })
      markSeen(algo.id)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])

  const frames = useMemo(() => {
    if (!algo) return []
    try {
      return algo.run(input)
    } catch (e) {
      console.error(e)
      return algo.run(algo.defaults)
    }
  }, [algo, input])
  const pseudo = algo ? (typeof algo.pseudo === 'function' ? algo.pseudo(input) : algo.pseudo) : []

  if (!algo) return <div className="paper p-6">Questa pagina non c’è. <Link className="font-semibold text-pink-deep underline" to="/">Torna alla home</Link></div>
  const ch = capitolo(algo.chapter)
  const related = corso.generators.filter((g) => g.algo === algo.id)
  const asks = frames.filter((f) => f.ask).length
  const tried = Object.keys(p.topics).some((k) => k.startsWith('algo:'))
  const mode: Mode = tab === 'prova' ? 'try' : 'watch'

  const gioco = corso.Gioco?.di(algo.id)
  const tabs = [
    { id: 'guarda', label: 'Guarda', icon: Eye },
    { id: 'prova', label: 'Prova tu', icon: Hand, badge: asks },
    ...(gioco ? [{ id: 'gioca', label: 'Gioca', icon: Puzzle }] : []),
    { id: 'teoria', label: 'Leggi', icon: BookOpen },
  ]
  const dati = (
    <section className="paper mt-5 px-4 py-4 sm:px-6 sm:py-5" aria-labelledby="dati">
      <div className="mb-4 flex flex-wrap items-center gap-2.5">
        <h2 id="dati" className="mr-auto font-display text-[23px] font-semibold">
          {algo.fields.some((f) => f.key === 'edges') ? 'Cambia il grafo' : 'Cambia i numeri'}
        </h2>
        <button type="button" onClick={() => setInput(algo.random(makeRng()))} className="btn btn-sm btn-yellow">
          <Dices size={17} /> Sorprendimi
        </button>
        <button type="button" onClick={() => setInput({ ...algo.defaults })} className="btn btn-sm">
          Com’era prima
        </button>
      </div>
      {corso.Dati ? (
        <>
          <corso.Dati algo={algo} input={input} cambia={setInput} />
          <details className="mt-4">
            <summary className="w-fit cursor-pointer py-1 text-[15px] font-semibold text-pine">Preferisco scriverli</summary>
            <div className="mt-2">
              <InputEditor algo={algo} input={input} onApply={setInput} />
            </div>
          </details>
        </>
      ) : (
        <Comandi algo={algo} input={input} onApply={setInput} />
      )}
    </section>
  )

  return (
    <div style={chVars(ch.n)}>
      <header className="rounded-(--radius-scheda) px-5 py-5 sm:px-7 sm:py-6" style={{ background: medio(chInk(ch.n)) }}>
      <Link to={`/capitolo/${ch.n}`} className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1 text-sm font-semibold transition hover:-translate-y-0.5">
        <span className="grid h-5 w-5 place-items-center rounded-md text-[12.5px] font-semibold" style={{ background: chInk(ch.n), color: chOnInk(ch.n) }}>{ch.n}</span>
        {ch.title}
      </Link>
      <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <h1 className="font-display text-[clamp(32px,4.6vw,54px)] font-semibold leading-[1.12]">
            {algo.name}
            {algo.important && <Star size={28} className="ml-2 inline -translate-y-1 fill-yellow text-ink" aria-label="Tra quelli che conviene conoscere bene" />}
          </h1>
          <p className="mt-2 max-w-[70ch] text-[17px]">{algo.blurb}</p>
        </div>
        {related.length > 0 && (
          <LinkDa nome="all’algoritmo" to={`/esercizi?tipo=${related[0].id}`} className="btn">
            <Dumbbell size={17} /> Esercizi su questo
          </LinkDa>
        )}
      </div>
      </header>

      <div role="tablist" aria-label="Modalità" className="mt-5 flex gap-1 rounded-2xl bg-white p-1 sm:inline-flex">
        {tabs.map((t) => (
          <button key={t.id} role="tab" aria-selected={tab === t.id} onClick={() => setTab(t.id)} className={`relative inline-flex min-h-[46px] flex-auto items-center justify-center gap-1.5 rounded-xl px-1 py-2 text-[15px] font-semibold transition sm:px-4 ${tab === t.id ? '' : 'hover:bg-paper'}`}>
            {tab === t.id && <motion.span layoutId="tab-bg" className="absolute inset-0 rounded-xl" style={{ background: chInk(ch.n) }} transition={{ type: 'spring', stiffness: 500, damping: 36 }} />}
            <span className={`relative inline-flex items-center gap-1.5 ${tab === t.id ? '' : ''}`} style={tab === t.id ? { color: chOnInk(ch.n) } : undefined}>
              <t.icon size={17} className="max-sm:hidden" /> {t.label}
              {t.badge ? <span className="rounded-full border-[1.5px] border-current px-1.5 text-[12.5px] leading-[17px]">{t.badge}</span> : null}
            </span>
          </button>
        ))}
      </div>

      {tab === 'gioca' && gioco ? (
        <div className="mt-5 overflow-hidden rounded-(--radius-scheda)" style={{ background: gioco.c }}>
          {corso.Gioco && <corso.Gioco.El id={gioco.id} />}
        </div>
      ) : tab === 'teoria' ? (
        <div className="mt-7 grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_380px]">
          <div>
            <Md text={algo.explain} />
            <div className="mt-7 flex flex-wrap gap-3">
              <button onClick={() => setTab('guarda')} className="btn btn-ink">
                <Play size={17} /> Guarda l’animazione
              </button>
              <button onClick={() => setTab('prova')} className="btn" style={{ ['--btn-bg' as string]: chInk(ch.n), ['--btn-fg' as string]: chOnInk(ch.n) }}>
                <Hand size={17} /> Provalo tu
              </button>
            </div>
          </div>
          <div className="flex flex-col gap-5">
            {algo.costs && (
              <div className="paper overflow-hidden">
                <div className="border-b border-line px-4 py-2.5 font-display text-lg font-semibold" style={{ background: chSoft(ch.n) }}>Costi</div>
                <table className="w-full text-sm">
                  <tbody>
                    {algo.costs.map((c, k) => (
                      <tr key={k} className="border-b border-rule last:border-0">
                        <td className="px-4 py-2.5 align-top font-semibold">{c.op}{c.note && <div className="text-xs font-normal text-lead">{c.note}</div>}</td>
                        <td className="px-4 py-2.5 text-right align-top font-mono font-semibold">
                          {c.best && c.best !== c.worst ? <div className="text-xs font-semibold text-green-deep">ottimo <T s={c.best} /></div> : null}
                          {c.avg && c.avg !== c.worst ? <div className="text-xs font-semibold text-blue">medio <T s={c.avg} /></div> : null}
                          {c.worst && <T s={c.worst} />}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            <Pseudocode lines={pseudo} />
          </div>
        </div>
      ) : (
        <div className="mt-5 sm:mt-6">
          {mode === 'try' && (
            <motion.p initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} className={`mb-4 flex max-w-[80ch] items-start gap-2 rounded-2xl border-[1.5px] border-line bg-yellow-soft px-4 py-2.5 text-[15px] font-medium ${tried ? 'max-md:hidden' : ''}`}>
              <Hand size={18} className="mt-0.5 shrink-0" />
              <span>L'animazione si ferma {asks ? `${asks} volte` : 'nei punti chiave'} e ti chiede cosa succede dopo. Tocca l’elemento giusto oppure scrivi la risposta. Se sbagli non perdi niente, puoi riprovare quante volte vuoi.</span>
            </motion.p>
          )}
          <Player key={`${algo.id}-${mode}`} frames={frames} pseudo={pseudo} mode={mode} onAnswer={(ok, first) => record(`algo:${algo.id}`, ok && first, 6, algo.chapter)} sotto={dati} />
        </div>
      )}
    </div>
  )
}

import { ArrowLeft, ArrowRight, ChevronDown, Play, RotateCcw } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Md, inline } from '../../../components/Md'
import { Testata } from '../../../components/Testata'
import { bus, celebrate } from '../../../lib/bus'
import { chInk, chOnInk, chSoft, chVars } from '../../../lib/palette'
import { dayKey, useProgress, type Progress } from '../../../lib/progress'
import { chiaveQ, segnaQuesiti } from '../../../lib/ripasso'
import { makeRng } from '../../../lib/rng'
import type { Quesito } from '../../tipi'
import { Perche, SchedaQuesito, useOrdine } from '../componenti/SchedaQuesito'
import { chapters } from '../content/capitoli'
import { QUESITI, quesitoDi } from '../content/quesiti'

type Stato = 'nuova' | 'sbagliata' | 'ripasso' | 'saputa'
const statoDi = (p: Progress, id: string, oggi: string): Stato => {
  const c = p.carte[chiaveQ(id)]
  return !c ? 'nuova' : c.b === 0 ? 'sbagliata' : c.due <= oggi ? 'ripasso' : 'saputa'
}
const COLORI: Record<Stato, [string, string]> = {
  saputa: ['var(--color-pine)', 'sapute'],
  ripasso: ['var(--serie-3)', 'da ripassare oggi'],
  sbagliata: ['var(--serie-2)', 'sbagliate'],
  nuova: ['var(--color-paper-deep)', 'mai viste'],
}
type Filtro = 'tutte' | Exclude<Stato, 'saputa'>
const FILTRI: { id: Filtro; nome: string }[] = [
  { id: 'tutte', nome: 'Tutte' },
  { id: 'nuova', nome: 'Mai viste' },
  { id: 'sbagliata', nome: 'Sbagliate' },
  { id: 'ripasso', nome: 'Da ripassare' },
]
const GIRO = 10

/** Le domande di una seduta: prima gli errori, poi quelle da ripassare, poi le nuove, infine quelle già sapute. */
function scegli(p: Progress, lista: Quesito[], oggi: string): Quesito[] {
  const r = makeRng()
  const di = (s: Stato) => r.shuffle(lista.filter((q) => statoDi(p, q.id, oggi) === s))
  return [...di('sbagliata'), ...di('ripasso'), ...di('nuova'), ...di('saputa')].slice(0, GIRO)
}

export default function Domande() {
  const { p } = useProgress()
  const [params, setParams] = useSearchParams()
  const cap = Number(params.get('cap')) || 0
  const una = params.get('id')
  const filtro = (FILTRI.find((f) => f.id === params.get('stato'))?.id ?? 'tutte') as Filtro
  const [oggi] = useState(dayKey)
  const lista = useMemo(() => QUESITI.filter((q) => (!cap || q.ch === cap) && (filtro === 'tutte' || statoDi(p, q.id, oggi) === filtro)), [p, cap, filtro, oggi])
  const [giro, setGiro] = useState<Quesito[] | null>(() => (una && quesitoDi[una] ? [quesitoDi[una]] : params.get('via') ? scegli(p, lista, oggi) : null))
  const metti = (c: number, f: Filtro) => setParams({ ...(c ? { cap: String(c) } : {}), ...(f !== 'tutte' ? { stato: f } : {}) }, { replace: true })
  // chi arriva da un link con "via" comincia subito, anche se la pagina è già aperta
  const via = params.get('via')
  useEffect(() => {
    if (!via) return
    setGiro(scegli(p, lista, oggi))
    metti(cap, filtro)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [via])
  if (giro?.length) return <Giro domande={giro} chiudi={() => setGiro(null)} ancora={() => setGiro(scegli(p, lista.length ? lista : QUESITI, oggi))} />

  const conta = (l: Quesito[]) => {
    const n: Record<Stato, number> = { saputa: 0, ripasso: 0, sbagliata: 0, nuova: 0 }
    l.forEach((q) => n[statoDi(p, q.id, oggi)]++)
    return n
  }
  const scelte = QUESITI.filter((q) => !cap || q.ch === cap)
  const n = conta(scelte)
  return (
    <div>
      <Testata titolo="Domande d’esame" oggetto="tocco" frasi={['Prima di guardare le tre risposte, prova a dire la tua.', 'Nessuna delle altre a volte è quella giusta. Non scartarla per abitudine.', 'Quelle sbagliate tornano domani, quelle sapute fra qualche giorno.']}>
        {QUESITI.length} domande a tre risposte, come nella prova vera. Ne fai dieci alla volta e l’app si ricorda quali sbagli.
      </Testata>

      <section className="mt-7 rounded-(--radius-scheda) border-[1.5px] border-line bg-white p-5 sm:p-7" aria-labelledby="stato-domande">
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
          <div>
            <h2 id="stato-domande" className="font-display text-[1.6rem] font-semibold leading-tight">{cap ? chapters[cap - 1].title : 'Tutti i capitoli'}</h2>
            <p className="mt-1 text-[16.5px] text-ink-soft">{n.saputa + n.ripasso} su {scelte.length} le hai già risposte bene.</p>
          </div>
          <button type="button" onClick={() => setGiro(scegli(p, lista, oggi))} disabled={!lista.length} className="btn btn-pink !px-6 !py-3 text-[17px]">
            <Play size={18} /> Fanne {Math.min(GIRO, lista.length)}
          </button>
        </div>
        <div className="mt-5 flex h-4 gap-[2px] overflow-hidden rounded-full" role="img" aria-label={(Object.keys(COLORI) as Stato[]).map((s) => `${n[s]} ${COLORI[s][1]}`).join(', ')}>
          {(Object.keys(COLORI) as Stato[]).map((s) => n[s] > 0 && <span key={s} style={{ flexGrow: n[s], background: COLORI[s][0] }} />)}
        </div>
        <ul className="mt-2.5 flex flex-wrap gap-x-6 gap-y-1.5 text-[15.5px]">
          {(Object.keys(COLORI) as Stato[]).map((s) => (
            <li key={s} className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-full border border-edge/50" style={{ background: COLORI[s][0] }} aria-hidden /> <b className="tabular-nums">{n[s]}</b> {COLORI[s][1]}
            </li>
          ))}
        </ul>
      </section>

      <div className="-mx-4 mt-6 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0" style={{ scrollbarWidth: 'none' }} role="group" aria-label="Capitolo">
        {[{ n: 0, short: 'Tutti' }, ...chapters].map((c) => (
          <button key={c.n} type="button" onClick={() => metti(c.n, filtro)} aria-pressed={cap === c.n} className={`min-h-10 shrink-0 rounded-full px-4 text-[15px] font-semibold ${cap === c.n ? 'bg-ink text-white' : ''}`} style={cap === c.n ? undefined : { background: c.n ? chSoft(c.n) : '#fff' }}>
            {c.short}
          </button>
        ))}
      </div>
      <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Quali domande">
        {FILTRI.map((f) => (
          <button key={f.id} type="button" onClick={() => metti(cap, f.id)} aria-pressed={filtro === f.id} className="chip !px-3.5 !py-1.5 text-[15px]">{f.nome}</button>
        ))}
      </div>
      <Elenco key={`${cap}${filtro}`} lista={lista} apri={(q) => setGiro([q])} oggi={oggi} />
    </div>
  )
}

/* ------------------------------------------------------------- elenco */
function Elenco({ lista, apri, oggi }: { lista: Quesito[]; apri: (q: Quesito) => void; oggi: string }) {
  const { p } = useProgress()
  const [quante, setQuante] = useState(15)
  if (!lista.length) return <p className="mt-6 text-[17px]">Qui non c’è niente. Vuol dire che le hai già viste, oppure che non ne hai sbagliata nessuna.</p>
  return (
    <>
      <ul className="mt-5 border-t border-line">
        {lista.slice(0, quante).map((q) => {
          const s = statoDi(p, q.id, oggi)
          const breve = q.q.replace(/```[\s\S]*?```/g, ' ').replace(/\s+/g, ' ').trim()
          return (
            <li key={q.id} className="border-b border-line">
              <button type="button" onClick={() => apri(q)} className="group flex min-h-[60px] w-full items-center gap-3.5 py-3 text-left hover:bg-white">
                <span className="grid h-8 min-w-8 shrink-0 place-items-center rounded-full px-1.5 text-[14.5px] font-bold" style={{ background: chInk(q.ch), color: chOnInk(q.ch) }}>{q.ch}</span>
                <span className="min-w-0 flex-1 text-[16.5px] leading-snug">{inline(breve)}</span>
                {s !== 'nuova' && <span className="shrink-0 text-[14px] text-lead max-sm:hidden">{s === 'saputa' ? 'saputa' : s === 'ripasso' ? 'da ripassare' : 'sbagliata'}</span>}
                <span className="h-3 w-3 shrink-0 rounded-full border border-edge/50" style={{ background: COLORI[s][0] }} aria-hidden />
              </button>
            </li>
          )
        })}
      </ul>
      {quante < lista.length && (
        <button type="button" onClick={() => setQuante(quante + 30)} className="btn mt-5">
          <ChevronDown size={18} /> Mostrane altre, ne restano {lista.length - quante}
        </button>
      )}
    </>
  )
}

/* -------------------------------------------------------------- seduta */
function Giro({ domande, chiudi, ancora }: { domande: Quesito[]; chiudi: () => void; ancora: () => void }) {
  const [i, setI] = useState(0)
  const [esiti, setEsiti] = useState<boolean[]>([])
  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [i])
  useEffect(() => {
    setI(0)
    setEsiti([])
  }, [domande])
  if (i >= domande.length) return <Fine domande={domande} esiti={esiti} chiudi={chiudi} ancora={ancora} />
  const q = domande[i]
  return (
    <div className="mx-auto max-w-3xl" style={chVars(q.ch)}>
      <h1 className="sr-only">Domanda {i + 1} di {domande.length}</h1>
      <div className="flex items-center gap-4">
        <button type="button" onClick={chiudi} className="inline-flex min-h-11 items-center gap-1 text-[15.5px] font-semibold text-ink-soft hover:text-ink"><ArrowLeft size={17} /> Domande</button>
        <div className="flex flex-1 gap-1" role="img" aria-label={`Domanda ${i + 1} di ${domande.length}`}>
          {domande.map((d, k) => <span key={d.id} className="h-2 flex-1 rounded-full" style={{ background: k < esiti.length ? (esiti[k] ? 'var(--color-pine)' : 'var(--serie-2)') : k === i ? 'var(--color-ink)' : 'var(--color-paper-deep)' }} />)}
        </div>
      </div>
      <Una key={q.id} q={q} ultima={i === domande.length - 1} esito={(ok) => setEsiti((e) => [...e, ok])} avanti={() => setI(i + 1)} />
    </div>
  )
}

function Una({ q, ultima, esito, avanti }: { q: Quesito; ultima: boolean; esito: (ok: boolean) => void; avanti: () => void }) {
  const { record, patch } = useProgress()
  const [seme] = useState(() => Math.random())
  const ordine = useOrdine(q, seme)
  const giusta = ordine.indexOf(q.ok)
  const [scelta, setScelta] = useState<number | null>(null)
  const box = useRef<HTMLDivElement>(null)
  const rispondi = (k: number) => {
    if (scelta !== null) return
    setScelta(k)
    const ok = k === giusta
    record(`c-quiz-${q.ch}`, ok, 14, q.ch)
    patch(segnaQuesiti([[q.id, ok]]))
    if (ok) celebrate(box.current, 0.7)
    esito(ok)
  }
  useEffect(() => {
    if (scelta === null) return
    const h = (e: KeyboardEvent) => e.key === 'Enter' && !(e.target as HTMLElement).closest('a,button') && avanti()
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  })
  return (
    <div ref={box} className="mt-4 overflow-hidden rounded-(--radius-scheda) border-[1.5px] border-line bg-white">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 px-5 py-3 sm:px-7" style={{ background: chInk(q.ch), color: chOnInk(q.ch) }}>
        <span className="text-[16px] font-semibold">{chapters[q.ch - 1].title}</span>
        {q.da && <span className="text-[14.5px]">{q.da}</span>}
      </div>
      <div className="p-5 sm:p-7">
        <SchedaQuesito testo={q.q} opzioni={ordine.map((k) => q.o[k])} scelta={scelta} giusta={scelta === null ? null : giusta} scegli={rispondi} sotto={scelta !== null && <Perche q={q} ok={scelta === giusta} />} />
        {scelta !== null && (
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <Link to={`/studia/${q.ch}`} className="link text-[16px]">Rivedi la teoria</Link>
            <button type="button" autoFocus onClick={avanti} className="btn btn-ink !px-6 text-[17px]">{ultima ? 'Vedi com’è andata' : 'Avanti'} <ArrowRight size={18} aria-hidden /></button>
          </div>
        )}
      </div>
    </div>
  )
}

function Fine({ domande, esiti, chiudi, ancora }: { domande: Quesito[]; esiti: boolean[]; chiudi: () => void; ancora: () => void }) {
  const giuste = esiti.filter(Boolean).length
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (giuste === domande.length && domande.length > 1) celebrate(box.current, 1.6)
    bus.emit({ type: 'sound', kind: giuste * 2 >= domande.length ? 'win' : 'ko' })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  const male = domande.filter((_, k) => !esiti[k])
  return (
    <div className="mx-auto max-w-3xl" ref={box}>
      <h1 className="font-display text-[clamp(32px,6vw,52px)] font-semibold leading-[1.08]">{giuste} giuste su {domande.length}</h1>
      <p className="mt-2 text-[17px]">{male.length ? `${male.length === 1 ? 'Quella sbagliata torna' : 'Quelle sbagliate tornano'} domani. Intanto riguardale con calma.` : 'Nessun errore. Torneranno fra qualche giorno, per vedere se te le ricordi ancora.'}</p>
      <div className="mt-5 flex flex-wrap gap-3">
        <button type="button" autoFocus onClick={ancora} className="btn btn-pink"><RotateCcw size={18} /> Altre {GIRO}</button>
        <button type="button" onClick={chiudi} className="btn">Torna alle domande</button>
      </div>
      {male.length > 0 && (
        <ul className="mt-8 flex flex-col gap-5">
          {male.map((q) => (
            <li key={q.id} className="rounded-(--radius-scheda) border-[1.5px] border-line bg-white p-5" style={chVars(q.ch)}>
              <Md text={q.q} className="text-[17px] [&_p:first-child]:mt-0" />
              <div className="mt-3 rounded-(--radius-scheda) bg-green-soft px-4 py-3 text-[16.5px]"><Md text={q.o[q.ok]} className="font-semibold [&_p]:m-0" /></div>
              <Md text={q.why} className="mt-3 text-[16.5px] [&_p]:my-0" />
              {q.nota && <Md text={`**Da sapere.** ${q.nota}`} className="mt-2 text-[16px] text-ink-soft [&_p]:my-0" />}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

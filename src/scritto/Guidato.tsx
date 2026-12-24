import { motion } from 'framer-motion'
import { Check, ChevronDown, Eye, FileText, Lightbulb, ListChecks } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { celebrate, bus } from '../lib/bus'
import { chInk, chOnInk, chVars } from '../lib/palette'
import { ViewRender } from '../viz/Views'
import { CampoPasso, Listato, Testo } from './Campi'
import { correggi, inOttavi, punti, vuota } from './correggi'
import type { Esito, Famiglia, Risposta, Svolgimento, TipoEsercizio } from './tipi'

/** La consegna: testo, pseudocodice e figura. */
export function Consegna({ s, fam, tipo, numero, senzaTitolo, titolo: H = 'h2' }: { s: Svolgimento; fam: Famiglia; tipo: TipoEsercizio; numero?: number; senzaTitolo?: boolean; titolo?: 'h1' | 'h2' }) {
  return (
    <section className="consegna paper overflow-hidden" style={chVars(fam.cap[0])} aria-label={numero ? `Consegna dell’esercizio ${numero}` : 'Consegna'}>
      {!senzaTitolo && (
        <header className="flex flex-wrap items-baseline justify-between gap-x-5 gap-y-1 px-4 py-3.5 sm:px-6" style={{ background: chInk(fam.cap[0]), color: chOnInk(fam.cap[0]) }}>
          <H className="font-display text-[clamp(20px,3vw,25px)] font-semibold leading-tight">{numero ? `${numero}. ${s.titolo}` : s.titolo}</H>
          <span className="text-[15px] font-medium">{numero ? '8 punti' : `circa ${tipo.minuti} minuti`}</span>
        </header>
      )}
      <div className="px-4 py-5 sm:px-6">
        <Testo t={s.testo} />
        {s.codice && <div className="mt-4"><Listato righe={s.codice} /></div>}
        {s.figura && <div className="mt-4"><ViewRender v={s.figura} /></div>}
      </div>
    </section>
  )
}

export function Svolto({ s, aperto = true }: { s: Svolgimento; aperto?: boolean }) {
  return (
    <details open={aperto} className="paper group overflow-hidden">
      <summary className="flex min-h-14 cursor-pointer list-none items-center gap-2.5 px-4 py-3 font-display text-[21px] font-semibold sm:px-6 [&::-webkit-details-marker]:hidden">
        <FileText size={21} aria-hidden /> <span className="flex-1">Come si scrive sul foglio</span>
        <ChevronDown size={21} className="shrink-0 transition-transform group-open:rotate-180" aria-hidden />
      </summary>
      <div className="border-t border-line px-4 py-5 sm:px-6"><Svolgi t={s.soluzione} /></div>
    </details>
  )
}

/** Un passo numerato. Sul telefono il numero sta accanto alla domanda e la risposta prende tutta la larghezza. */
export function Guscio({ n, stato, t, box, children }: { n: number; stato: 'aperto' | 'bene' | 'fatto'; t: string; box?: React.Ref<HTMLLIElement>; children: React.ReactNode }) {
  return (
    <motion.li ref={box} tabIndex={-1} initial={n > 1 ? { opacity: 0, y: 10 } : false} animate={{ opacity: 1, y: 0 }} className="group relative border-t border-rule pt-6 pb-7 outline-none first:border-0 first:pt-0 last:pb-0 sm:border-0 sm:pt-0 sm:pl-14">
      <span className="absolute bottom-0 left-[19px] top-9 w-[2px] bg-line max-sm:hidden" aria-hidden />
      <div className="flex items-start gap-3">
        <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full border-[1.5px] text-[15.5px] font-semibold sm:absolute sm:left-0 sm:top-0 sm:h-10 sm:w-10 sm:text-[17px] ${stato === 'bene' ? 'border-pine bg-pine text-white' : stato === 'fatto' ? 'border-ink bg-white' : 'border-ink bg-yellow'}`}>
          {stato === 'bene' ? <Check size={18} strokeWidth={3} aria-label="fatto" /> : n}
        </span>
        <Testo t={t} className="min-w-0 pt-0.5 font-medium sm:pt-1.5" />
      </div>
      {children}
    </motion.li>
  )
}
/** Una formula a casi. Dove non ci sta diventa un elenco. */
const CASI = /\$\$([^$]+?)=\s*\\begin\{cases\}([\s\S]+?)\\end\{cases\}\$\$/
const SE = '\\text{se }'
function Casi({ t }: { t: string }) {
  const m = CASI.exec(t)!
  const righe = m[2].split('\\\\').map((x) => x.split('&').map((y) => y.trim()))
  const elenco = righe.map(([v, c]) => `- $${v}$ ${c.startsWith(SE) ? `se $${c.slice(SE.length).trim()}$` : `$${c}$`}`).join('\n')
  return (
    <div className="@container">
      <Testo t={t} className="hidden @xl:block" />
      <Testo t={`$${m[1].trim()}$ vale\n\n${elenco}`} className="@xl:hidden" />
    </div>
  )
}
/** Uno svolgimento: il testo e, dove c'è, lo pseudocodice con le righe numerate. */
function Svolgi({ t }: { t: string }) {
  return (
    <div className="grid grid-cols-1 gap-4">
      {t.split(/```\n?/).map((x, i) =>
        i % 2 ? <Listato key={i} righe={x.replace(/\n$/, '').split('\n')} /> : x.split(/(\$\$[^$]+\$\$)/).map((y, j) => (CASI.test(y) ? <Casi key={`${i}-${j}`} t={y} /> : y.trim() ? <Testo key={`${i}-${j}`} t={y.trim()} /> : null)),
      )}
    </div>
  )
}
/** Porta il fuoco sul passo appena comparso, senza spostare la pagina se si vede già. */
export function useAvanti<T extends HTMLElement>(quanti: number) {
  const el = useRef<T>(null)
  const prima = useRef(quanti)
  useEffect(() => {
    if (quanti === prima.current) return
    prima.current = quanti
    el.current?.focus({ preventScroll: true })
    el.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
  }, [quanti])
  return el
}

/* -------------------------------------------------- un passo alla volta */
export interface StatoPasso {
  r: Risposta
  tentativi: number
  fine: null | 'bene' | 'visto' // trovato da soli, oppure mostrato
  quota: number // il voto della prima risposta, o metà se ci si è arrivati dopo
}
export const voto = (s: Svolgimento, st: StatoPasso[]) => inOttavi(s.passi.reduce((t, p, i) => t + p.punti * (st[i]?.quota ?? 0), 0), s.passi.reduce((t, p) => t + p.punti, 0))

function PassoGuidato({ s, i, st, scrivi, box }: { s: Svolgimento; i: number; st: StatoPasso; scrivi: (x: StatoPasso) => void; box?: React.RefObject<HTMLLIElement> }) {
  const p = s.passi[i]
  const [esito, setEsito] = useState<Esito | undefined>()
  const [aiuto, setAiuto] = useState(false)
  const qui = useRef<HTMLDivElement>(null)
  const attivo = !st.fine
  const controlla = () => {
    const e = correggi(p, st.r)
    const primo = st.tentativi === 0
    if (e.quota === 1) {
      bus.emit({ type: 'sound', kind: 'ok' })
      celebrate(qui.current, 0.5)
      return scrivi({ ...st, tentativi: st.tentativi + 1, fine: 'bene', quota: primo ? 1 : Math.max(st.quota, 0.5) })
    }
    bus.emit({ type: 'sound', kind: 'ko' })
    setEsito(e)
    if (st.tentativi >= 1) setAiuto(true)
    scrivi({ ...st, tentativi: st.tentativi + 1, quota: primo ? e.quota / 2 : st.quota })
  }
  return (
    <Guscio n={i + 1} stato={st.fine === 'bene' ? 'bene' : st.fine ? 'fatto' : 'aperto'} t={p.t} box={box}>
      <div className="mt-3" ref={qui}>
        <CampoPasso p={p} r={st.r} fermo={!attivo} esito={attivo ? esito : correggi(p, st.r)} mostra={!attivo} cambia={(r) => { setEsito(undefined); scrivi({ ...st, r }) }} />
      </div>
      <div aria-live="polite">
        {attivo ? (
          <>
            {esito && <p className="mt-3.5 text-[16px] font-semibold text-red">{esito.quota >= 0.5 ? 'Quasi, qualcosa non torna ancora.' : 'Non è questa. Riprova.'}</p>}
            {aiuto && p.aiuto && <div className="mt-3 rounded-(--radius-scheda) bg-yellow-soft px-4 py-3"><Testo t={p.aiuto} className="!text-[16px]" /></div>}
          </>
        ) : (
          <div className={`mt-3 rounded-(--radius-scheda) px-4 py-3 ${st.fine === 'bene' ? 'bg-green-soft' : 'bg-yellow-soft'}`}><Testo t={p.perche} className="!text-[16px]" /></div>
        )}
      </div>
      {attivo && (
        <div className="mt-3.5 flex flex-wrap items-center gap-2.5">
          <button type="button" onClick={controlla} disabled={vuota(p, st.r)} className="btn btn-ink !px-5">Controlla</button>
          {p.aiuto && !aiuto && <button type="button" onClick={() => setAiuto(true)} className="btn"><Lightbulb size={17} aria-hidden /> Un aiuto</button>}
          <button type="button" onClick={() => scrivi({ ...st, fine: 'visto' })} className="btn"><Eye size={17} aria-hidden /> Mostra</button>
        </div>
      )}
    </Guscio>
  )
}

/* ------------------------------------------------------------- su carta */
/** Quello che c'era sul foglio, da spuntare guardando lo svolgimento. Vale fino a 8 punti. */
export function Spunte({ tipo, spunte, setSpunte, nome }: { tipo: TipoEsercizio; spunte: boolean[]; setSpunte: (x: boolean[]) => void; nome: string }) {
  return (
    <fieldset className="paper px-5 pb-4 pt-5 sm:px-6">
      <legend className="float-left w-full font-display text-[21px] font-semibold">{nome}</legend>
      <div className="clear-both grid gap-1 pt-2.5">
        {tipo.controlla.map((c, i) => (
          <label key={c} className="flex min-h-11 cursor-pointer items-center gap-3 py-1 text-[16.5px] leading-snug">
            <input type="checkbox" checked={spunte[i] ?? false} onChange={() => setSpunte(tipo.controlla.map((_, k) => (k === i ? !spunte[i] : (spunte[k] ?? false))))} className="h-5 w-5 shrink-0 accent-(--color-pine)" />
            {c}
          </label>
        ))}
      </div>
    </fieldset>
  )
}
export const puntiSpunte = (tipo: TipoEsercizio, spunte: boolean[]) => inOttavi(spunte.filter(Boolean).length, tipo.controlla.length)

/* ------------------------------------------------------ l'esercizio intero */
export interface Lavoro {
  carta: boolean
  passi: StatoPasso[]
  spunte: boolean[]
  visto: boolean // su carta, lo svolgimento è aperto
  segnato: boolean // il risultato è già nei progressi
}
export const nuovoLavoro = (s: Svolgimento, carta = false): Lavoro => ({ carta, passi: s.passi.map(() => ({ r: undefined, tentativi: 0, fine: null, quota: 0 })), spunte: [], visto: false, segnato: false })

interface Props {
  s: Svolgimento
  fam: Famiglia
  tipo: TipoEsercizio
  l: Lavoro
  setL: (f: (l: Lavoro) => Lavoro) => void
  onFine: (punti: number) => void
  dopo: React.ReactNode // che cosa si può fare alla fine
}
export function Guidato({ s, fam, tipo, l, setL, onFine, dopo }: Props) {
  const fatti = l.passi.filter((x) => x.fine).length
  const finito = l.carta ? l.visto && l.segnato : fatti === s.passi.length
  const presi = l.carta ? puntiSpunte(tipo, l.spunte) : voto(s, l.passi)
  const box = useAvanti<HTMLLIElement>(fatti)
  const fondo = useAvanti<HTMLDivElement>(finito ? 1 : 0)
  useEffect(() => {
    if (l.carta || !finito || l.segnato) return
    setL((q) => ({ ...q, segnato: true }))
    onFine(presi)
  }, [finito, l.carta, l.segnato, presi, onFine, setL])
  const scrivi = useCallback((i: number, x: StatoPasso) => setL((q) => ({ ...q, passi: q.passi.map((y, k) => (k === i ? x : y)) })), [setL])
  const intatto = !l.visto && !l.passi.some((x) => x.tentativi || x.fine)
  const modo = (carta: boolean, nome: string, I: typeof FileText) => (
    <button type="button" role="radio" aria-checked={l.carta === carta} onClick={() => setL((q) => ({ ...q, carta }))} className={`btn ${l.carta === carta ? 'btn-ink' : ''}`}><I size={18} aria-hidden /> {nome}</button>
  )
  return (
    <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      <div className="min-w-0 xl:sticky xl:top-5 xl:max-h-[calc(100dvh-40px)] xl:overflow-y-auto">
        <Consegna s={s} fam={fam} tipo={tipo} titolo="h1" />
        {intatto && (
          <div className="mt-4 flex flex-wrap gap-2.5" role="radiogroup" aria-label="Come vuoi farlo">
            {modo(false, 'Un passo alla volta', ListChecks)}
            {modo(true, 'Su un foglio', FileText)}
          </div>
        )}
      </div>
      <div className="grid min-w-0 grid-cols-1 gap-5">
        {!l.carta ? (
          <ol className="paper p-4 sm:p-6" aria-label="Passi">
            {s.passi.slice(0, fatti + 1).map((_, i) => <PassoGuidato key={i} s={s} i={i} st={l.passi[i]} scrivi={(x) => scrivi(i, x)} box={i === fatti ? box : undefined} />)}
          </ol>
        ) : !l.visto ? (
          <div className="paper p-5 sm:p-6">
            <h2 className="font-display text-[21px] font-semibold">Prendi un foglio</h2>
            <p className="mt-1.5 max-w-[58ch] text-[17px] leading-relaxed">Scrivi la soluzione su un foglio, poi confrontala con lo svolgimento.</p>
            <button type="button" onClick={() => setL((q) => ({ ...q, visto: true }))} className="btn btn-ink mt-4 !whitespace-normal"><Eye size={18} aria-hidden /> Ho finito, mostra lo svolgimento</button>
          </div>
        ) : (
          <>
            <Svolto s={s} />
            <Spunte tipo={tipo} spunte={l.spunte} setSpunte={(x) => !l.segnato && setL((q) => ({ ...q, spunte: x }))} nome="Che cosa c’era sul tuo foglio?" />
            {!l.segnato && <button type="button" onClick={() => { setL((q) => ({ ...q, segnato: true })); onFine(presi) }} className="btn btn-ink justify-self-start !px-5 !py-3">Segna {punti(presi)} punti su 8</button>}
          </>
        )}
        {finito && (
          <>
            <div ref={fondo} tabIndex={-1} className="paper p-5 outline-none sm:p-6">
              <h2 className="font-display text-[clamp(26px,5vw,34px)] font-semibold leading-tight">{punti(presi)} punti su 8</h2>
              <p className="mt-1 text-[16.5px]">{presi >= 7 ? 'All’esame sarebbe un esercizio pieno.' : presi >= 5 ? 'Buono.' : 'Leggi lo svolgimento, poi rifallo con altri dati.'}</p>
              <div className="mt-4 flex flex-wrap gap-2.5">{dopo}</div>
            </div>
            {!l.carta && <Svolto s={s} />}
          </>
        )}
      </div>
    </div>
  )
}

import { ChevronRight, Clock, FileText, Flag, ListChecks, LogOut, Printer, RefreshCw, RotateCcw, SkipForward } from 'lucide-react'
import { motion } from 'framer-motion'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { LinkDa } from '../components/Ritorna'
import { Testata } from '../components/Testata'
import { corso } from '../corsi/attivo'
import { useAccount } from '../lib/account'
import { hashStr } from '../lib/daily'
import { chiaveProva } from '../lib/documento'
import { chInk } from '../lib/palette'
import { useProgress } from '../lib/progress'
import { sospendi, useRipresa } from '../lib/ritorno'
import { puoStampare } from '../lib/pwa'
import { makeRng } from '../lib/rng'
import { PUNTI_SCRITTO, votoProva } from '../lib/voti'
import { CampoPasso, Testo } from './Campi'
import { correggi, inOttavi, punti, vuota } from './correggi'
import { useSegna } from './esiti'
import { componiProva, semeDi, type Scelta } from './genera'
import { Consegna, Guscio, Spunte, Svolto, puntiSpunte, useAvanti } from './Guidato'
import type { Passo, ProvaPronta, Risposta, Scritto } from './tipi'

/* La prova in corso sta sul dispositivo: due ore di lavoro non si perdono chiudendo la pagina per sbaglio. */
interface Foglio {
  r: Risposta[]
  n: number // passi già confermati
}
interface InCorso {
  seme: number
  pronta?: string
  carta: boolean
  fine: number | null // quando scade, niente se è senza orologio
  firma: number // se nel frattempo gli esercizi sono cambiati la prova non si può più riprendere
  fogli: Foglio[]
}
interface Finita {
  prova: InCorso
  spunte: boolean[][] // solo su carta
  salvata: boolean
}
const componi = (s: Scritto, seme: number, pronta?: string) => componiProva(s, seme, pronta ? s.prove.find((x) => x.id === pronta) : undefined)
const firmaDi = (es: Scelta[]) => hashStr(JSON.stringify(es.map((e) => [e.s.titolo, e.s.testo, e.s.passi.map((p) => p.t)])))
function leggi(s: Scritto, chiave: string): InCorso | null {
  try {
    const x = JSON.parse(localStorage.getItem(chiave) ?? 'null') as InCorso | null
    return x && Array.isArray(x.fogli) && x.fogli.length === 4 && firmaDi(componi(s, x.seme, x.pronta)) === x.firma ? x : null
  } catch {
    return null
  }
}
const puntiDi = (e: Scelta, f: Foglio) => inOttavi(e.s.passi.reduce((t, p, i) => t + p.punti * (vuota(p, f.r[i]) ? 0 : correggi(p, f.r[i]).quota), 0), 8)

const ore = (sec: number) => {
  const s = Math.max(0, sec)
  const [h, m, x] = [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60]
  return `${h ? `${h}:${String(m).padStart(2, '0')}` : m}:${String(x).padStart(2, '0')}`
}
function useOrologio(fine: number | null): number | null {
  const [ora, setOra] = useState(() => Date.now())
  useEffect(() => {
    if (!fine) return
    const t = window.setInterval(() => setOra(Date.now()), 1000)
    return () => window.clearInterval(t)
  }, [fine])
  return fine ? Math.ceil((fine - ora) / 1000) : null
}

/* ------------------------------------------------------------ in partenza */
function Scelte<T>({ nome, voci, v, cambia }: { nome: string; voci: { v: T; nome: string; nota: string; I: typeof Clock }[]; v: T; cambia: (v: T) => void }) {
  return (
    <fieldset>
      <legend className="mb-2.5 font-display text-[20px] font-semibold">{nome}</legend>
      <div className="grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label={nome}>
        {voci.map((x) => (
          <button key={x.nome} type="button" role="radio" aria-checked={x.v === v} onClick={() => cambia(x.v)} className={`flex items-start gap-3 rounded-(--radius-scheda) border-[1.5px] px-4 py-3.5 text-left transition-colors ${x.v === v ? 'border-pine bg-green-soft' : 'border-edge bg-white hover:bg-paper'}`}>
            <x.I size={21} className="mt-0.5 shrink-0" aria-hidden />
            <span>
              <span className="block text-[17px] font-semibold">{x.nome}</span>
              <span className="mt-0.5 block text-[15.5px] leading-snug text-ink-soft">{x.nota}</span>
            </span>
          </button>
        ))}
      </div>
    </fieldset>
  )
}
function Inizio({ s, comincia }: { s: Scritto; comincia: (carta: boolean, orologio: boolean, p?: ProvaPronta) => void }) {
  const { p } = useProgress()
  const [carta, setCarta] = useState(false)
  const [orologio, setOrologio] = useState(true)
  const ultime = p.exams.slice(-6).reverse()
  const anni = [...new Set(s.prove.map((x) => x.id.slice(0, 4)))]
  return (
    <div className="mx-auto max-w-4xl">
      <header className="rounded-(--radius-scheda) bg-(--t-verde) p-6 sm:p-8">
        <Testata titolo="Prova d’esame" oggetto="tocco" frasi={['Leggi tutte e quattro le consegne prima di cominciare. Parti da quella che sai fare meglio.', 'Se ti blocchi per dieci minuti, passa oltre e torna dopo.', 'Tieni gli ultimi minuti per ricontrollare i costi e i casi di base.']}>
          Quattro esercizi in due ore, dello stesso tipo e nello stesso ordine di quelli del compito. Ognuno vale {PUNTI_SCRITTO / 4} punti, e da 31 in su è 30 e lode.
        </Testata>
      </header>
      <div className="paper-flat mt-6 flex flex-col gap-6 p-5 sm:p-6">
        <Scelte nome="Come vuoi farla" v={carta} cambia={setCarta} voci={[{ v: false, nome: 'Qui, un passo alla volta', nota: 'Rispondi ai passi di ogni esercizio. La correzione arriva solo alla consegna.', I: ListChecks }, { v: true, nome: 'Su un foglio', nota: 'Vedi solo le consegne, come in aula. Alla fine ti correggi con gli svolgimenti.', I: FileText }]} />
        <Scelte nome="Tempo" v={orologio} cambia={setOrologio} voci={[{ v: true, nome: `${s.minuti} minuti`, nota: 'Come all’esame. Quando finisce il tempo la prova si consegna da sola.', I: Clock }, { v: false, nome: 'Senza orologio', nota: 'Per le prime volte, quando serve calma.', I: SkipForward }]} />
        <button type="button" onClick={() => comincia(carta, orologio)} className="btn btn-ink self-start !px-6 !py-3 text-lg">Comincia una prova nuova</button>
      </div>

      <section className="mt-11" aria-labelledby="passate">
        <h2 id="passate" className="font-display text-[clamp(25px,3.4vw,33px)] font-semibold">Sul modello delle prove passate</h2>
        <p className="mt-1.5 max-w-[66ch] text-[17px] leading-relaxed text-ink-soft">Hanno gli argomenti delle prove vere, con testi e dati nuovi. Ognuna resta sempre uguale, così puoi rifarla dopo qualche giorno e vedere quanto sei migliorato.</p>
        {anni.map((a) => (
          <div key={a} className="mt-6">
            <h3 className="font-display text-[21px] font-semibold">{a}</h3>
            <ul className="mt-2 overflow-hidden rounded-(--radius-scheda) border border-line bg-white">
              {s.prove.filter((x) => x.id.startsWith(a)).map((x) => {
                const m = p.best[`prova:${x.id}`]
                return (
                  <li key={x.id} className="border-b border-rule last:border-0">
                    <button type="button" onClick={() => comincia(carta, orologio, x)} className="group flex w-full items-center gap-4 px-4 py-3.5 text-left transition-colors hover:bg-paper">
                      <span className="grid min-w-0 flex-1 gap-x-5 gap-y-0.5 sm:grid-cols-[8.5rem_minmax(0,1fr)]">
                        <span className="text-[17px] font-semibold group-hover:underline">{x.nome.replace(` ${a}`, '')}</span>
                        <span className="text-[15.5px] leading-snug text-ink-soft">{x.nota}</span>
                      </span>
                      {m !== undefined && <span className="shrink-0 text-right text-[15.5px] font-semibold">{votoProva({ score: m, total: PUNTI_SCRITTO }).nome}</span>}
                      <ChevronRight size={21} className="shrink-0" aria-hidden />
                    </button>
                  </li>
                )
              })}
            </ul>
          </div>
        ))}
      </section>

      {ultime.length > 0 && (
        <section className="mt-11" aria-labelledby="ultime">
          <h2 id="ultime" className="font-display text-[clamp(25px,3.4vw,33px)] font-semibold">Le ultime che hai fatto</h2>
          <ul className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
            {ultime.map((e) => {
              const v = votoProva(e)
              return (
                <li key={e.date} className="paper-flat flex items-center gap-3.5 px-4 py-2.5">
                  <span className={`grid h-12 min-w-12 place-items-center rounded-xl px-2 font-display text-xl font-semibold ${v.v >= 18 ? 'bg-green-soft' : 'bg-red-soft'}`}>{v.lode ? '30L' : v.v}</span>
                  <span>
                    <span className="block font-semibold">{punti(e.score)} {e.total === PUNTI_SCRITTO ? `punti su ${e.total}` : `giuste su ${e.total}`}</span>
                    <span className="block text-[14.5px] text-ink-soft">{new Date(e.date).toLocaleDateString('it-IT', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
                  </span>
                </li>
              )
            })}
          </ul>
        </section>
      )}
      <p className="mt-10 text-[16.5px]">Hai poco tempo? C’è anche il <Link to="/esame?vista=brevi" className="link">ripasso a tempo</Link>, con esercizi brevi da tutti i capitoli.</p>
    </div>
  )
}

/* ---------------------------------------------------------------- in corso */
function PassoMuto({ p, i, r, fatto, box, conferma }: { p: Passo; i: number; r: Risposta; fatto: boolean; box?: React.RefObject<HTMLLIElement>; conferma: (r: Risposta) => void }) {
  const [bozza, setBozza] = useState<Risposta>(r)
  return (
    <Guscio n={i + 1} stato={fatto ? 'fatto' : 'aperto'} t={p.t} box={box}>
      <div className="mt-3">
        {fatto && vuota(p, r) ? <p className="text-[16px] text-ink-soft">Lasciato in bianco.</p> : <CampoPasso p={p} r={fatto ? r : bozza} fermo={fatto} cambia={setBozza} />}
      </div>
      {!fatto && (
        <div className="mt-3.5 flex flex-wrap items-center gap-2.5">
          <button type="button" onClick={() => conferma(bozza)} disabled={vuota(p, bozza)} className="btn btn-ink !px-5">Conferma</button>
          <button type="button" onClick={() => conferma(undefined)} className="btn"><SkipForward size={17} aria-hidden /> Lascia in bianco</button>
        </div>
      )}
    </Guscio>
  )
}
function Compito({ s, e, numero, f, setF, avanti }: { s: Scritto; e: Scelta; numero: number; f: Foglio; setF: (f: Foglio) => void; avanti?: () => void }) {
  const box = useAvanti<HTMLLIElement>(f.n)
  const passi = e.s.passi
  return (
    <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      <div className="min-w-0 xl:sticky xl:top-20 xl:max-h-[calc(100dvh-96px)] xl:overflow-y-auto"><Consegna s={e.s} fam={e.fam} tipo={s.tipi[e.fam.tipo - 1]} numero={numero} /></div>
      <div className="grid min-w-0 grid-cols-1 gap-4">
        <ol className="paper p-4 sm:p-6" aria-label="Passi">
          {passi.slice(0, f.n + 1).map((p, i) => (
            <PassoMuto key={i} p={p} i={i} r={f.r[i]} fatto={i < f.n} box={i === f.n ? box : undefined} conferma={(r) => setF({ r: passi.map((_, k) => (k === i ? r : f.r[k])), n: i + 1 })} />
          ))}
        </ol>
        {f.n < passi.length ? (
          <p className="px-1 text-[15.5px] text-ink-soft">Dopo la conferma non si torna indietro, perché il passo seguente può contenere la risposta. Un errore non rovina i passi dopo.</p>
        ) : (
          <div className="paper flex flex-wrap items-center justify-between gap-3 p-5">
            <p className="text-[17px] font-medium">Hai finito l’esercizio {numero}.</p>
            {avanti && <button type="button" onClick={avanti} className="btn btn-ink">Vai al prossimo <ChevronRight size={18} aria-hidden /></button>}
          </div>
        )}
      </div>
    </div>
  )
}
function InAula({ s, es, x, setX, consegna, lascia }: { s: Scritto; es: Scelta[]; x: InCorso; setX: (f: (x: InCorso) => InCorso) => void; consegna: () => void; lascia: () => void }) {
  const [i, setI] = useState(0)
  const resta = useOrologio(x.fine)
  const scaduto = resta !== null && resta <= 0
  useEffect(() => {
    if (scaduto) consegna()
  }, [scaduto, consegna])
  const poco = resta !== null && resta <= 600
  const avviso = resta === null ? '' : resta <= 600 ? 'Mancano meno di dieci minuti.' : resta <= 1800 ? 'Manca meno di mezz’ora.' : ''
  const chiedi = () => {
    const vuoti = x.carta ? 0 : es.filter((e, k) => x.fogli[k].n < e.s.passi.length).length
    if (vuoti && !window.confirm(`${vuoti === 1 ? 'Un esercizio non è finito' : `${vuoti} esercizi non sono finiti`}. Vuoi consegnare lo stesso?`)) return
    consegna()
  }
  return (
    <div>
      <div className="senza-stampa sticky top-[calc(66px+env(safe-area-inset-top))] z-20 mb-5 flex flex-wrap items-center gap-2.5 rounded-(--radius-scheda) border border-line bg-white/95 px-3 py-2.5 backdrop-blur lg:top-3">
        {resta !== null && (
          <span className={`inline-flex min-h-11 items-center gap-2 rounded-xl px-3 text-[19px] font-semibold tabular-nums ${poco ? 'bg-red text-white' : 'bg-paper'}`} role="timer" aria-live="off" aria-label={`Restano ${ore(resta)}`}>
            <Clock size={19} aria-hidden /> {ore(resta)}
          </span>
        )}
        <span className="sr-only" role="status">{avviso}</span>
        {!x.carta && (
          <div className="flex gap-1.5" role="group" aria-label="Esercizi">
            {es.map((e, k) => {
              const q = x.fogli[k].n / e.s.passi.length
              return (
                <button key={k} type="button" aria-current={k === i ? 'true' : undefined} onClick={() => { setI(k); window.scrollTo({ top: 0 }) }} aria-label={`Esercizio ${k + 1}, ${x.fogli[k].n} passi su ${e.s.passi.length}`} className={`relative h-11 w-11 overflow-hidden rounded-xl border-[1.5px] text-[17px] font-semibold ${k === i ? 'border-ink bg-yellow' : 'border-edge bg-white'}`}>
                  {k + 1}
                  <span className="absolute bottom-0 left-0 h-[5px]" style={{ width: `${q * 100}%`, background: chInk(e.fam.cap[0]) }} aria-hidden />
                </button>
              )
            })}
          </div>
        )}
        <span className={`ml-auto flex flex-wrap gap-2 ${x.carta ? '' : 'max-sm:hidden'}`}>
          {x.carta && puoStampare() && <button type="button" onClick={() => window.print()} className="btn btn-sm min-h-10 max-sm:hidden"><Printer size={16} aria-hidden /> Stampa</button>}
          <button type="button" onClick={lascia} className="btn btn-sm min-h-10" aria-label="Lascia la prova"><LogOut size={16} aria-hidden /> <span className="max-sm:sr-only">Lascia</span></button>
          <button type="button" onClick={chiedi} className="btn btn-sm btn-ink min-h-10"><Flag size={16} aria-hidden /> {x.carta ? 'Ho finito' : 'Consegna'}</button>
        </span>
      </div>
      {x.carta ? (
        <div className="mx-auto grid max-w-3xl grid-cols-1 gap-6">
          <h1 className="font-display text-[clamp(28px,4vw,38px)] font-semibold">Prova d’esame</h1>
          <p className="senza-stampa -mt-3 text-[17px] leading-relaxed">Scrivi tutto su un foglio. Quando hai finito trovi gli svolgimenti e ti correggi da solo.</p>
          {es.map((e, k) => <Consegna key={k} s={e.s} fam={e.fam} tipo={s.tipi[k]} numero={k + 1} />)}
        </div>
      ) : (
        <>
          <h1 className="sr-only">Prova d’esame</h1>
          <Compito key={i} s={s} e={es[i]} numero={i + 1} f={x.fogli[i]} setF={(f) => setX((q) => ({ ...q, fogli: q.fogli.map((y, k) => (k === i ? f : y)) }))} avanti={i < 3 ? () => { setI(i + 1); window.scrollTo({ top: 0 }) } : undefined} />
          {/* sul telefono la barra in alto tiene solo l'orologio e i quattro esercizi */}
          <div className="mt-6 flex justify-between gap-3 border-t border-line pt-5 sm:hidden">
            <button type="button" onClick={lascia} className="btn"><LogOut size={17} aria-hidden /> Lascia la prova</button>
            <button type="button" onClick={chiedi} className="btn btn-ink"><Flag size={17} aria-hidden /> Consegna</button>
          </div>
        </>
      )}
    </div>
  )
}

/* -------------------------------------------------------------- correzione */
const Barra = ({ x, c }: { x: number; c: string }) => (
  <span className="flex gap-[3px]" aria-hidden>
    {Array.from({ length: 8 }, (_, k) => (
      <span key={k} className="relative h-3.5 min-w-0 flex-1 overflow-hidden rounded-[3px] bg-paper-deep"><span className="absolute inset-y-0 left-0" style={{ width: `${Math.max(0, Math.min(1, x - k)) * 100}%`, background: c }} /></span>
    ))}
  </span>
)
function Correzione({ s, es, f, setF, salva, altra }: { s: Scritto; es: Scelta[]; f: Finita; setF: (g: (f: Finita) => Finita) => void; salva: (p: number[]) => void; altra: () => void }) {
  const presi = es.map((e, k) => (f.prova.carta ? puntiSpunte(s.tipi[k], f.spunte[k]) : puntiDi(e, f.prova.fogli[k])))
  const tot = presi.reduce((a, b) => a + b, 0)
  const v = votoProva({ score: tot, total: PUNTI_SCRITTO })
  const detto = useRef(false)
  useEffect(() => {
    if (f.prova.carta || f.salvata || detto.current) return
    detto.current = true
    salva(presi)
  })
  // si apre da sé l'esercizio andato peggio
  const peggio = f.prova.carta ? -1 : presi.indexOf(Math.min(...presi))
  return (
    <div className="mx-auto max-w-4xl">
      <motion.section initial={{ scale: 0.96, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="paper grid grid-cols-1 gap-x-9 gap-y-6 p-6 sm:grid-cols-[auto_minmax(0,1fr)] sm:p-8" aria-labelledby="voto">
        <div className="sm:text-center">
          <h1 id="voto" className="text-[16px] font-semibold text-ink-soft">{f.prova.carta && !f.salvata ? 'Voto finora' : 'Il tuo voto'}</h1>
          <p className="font-display text-[clamp(76px,15vw,112px)] font-semibold leading-none" aria-live="polite">{v.v}{v.lode && <span className="ml-1 align-super text-[0.36em]">e lode</span>}</p>
          <p className="mt-1 text-[16.5px] font-medium">{punti(tot)} punti su {PUNTI_SCRITTO}</p>
        </div>
        <div className="min-w-0">
          <p className="text-[17px] leading-relaxed">{f.prova.carta && !f.salvata ? 'Apri gli svolgimenti e segna che cosa c’era sul tuo foglio. Il voto si aggiorna da solo.' : v.v >= 27 ? 'Una prova molto buona. Guarda dove hai perso gli ultimi punti.' : v.v >= 18 ? 'La prova è passata. Rifai gli esercizi in cui hai perso più punti.' : 'Qui non basta ancora. Rileggi gli svolgimenti, poi rifai gli stessi esercizi con altri dati.'}</p>
          <ol className="mt-4 grid gap-3">
            {es.map((e, k) => (
              <li key={k} className="grid grid-cols-[minmax(0,1fr)_3.4rem] items-center gap-x-4 gap-y-1">
                <span className="text-[16px] font-medium leading-snug">{k + 1}. {e.s.titolo}</span>
                <span className="row-span-2 text-right font-display text-[21px] font-semibold">{punti(presi[k])}</span>
                <Barra x={presi[k]} c={chInk(e.fam.cap[0])} />
              </li>
            ))}
          </ol>
          <div className="mt-6 flex flex-wrap gap-2.5">
            {f.prova.carta && !f.salvata && <button type="button" onClick={() => salva(presi)} className="btn btn-ink">Registra il voto</button>}
            <button type="button" onClick={altra} className={`btn ${f.prova.carta && !f.salvata ? '' : 'btn-ink'}`}><RotateCcw size={17} aria-hidden /> Torna alle prove</button>
          </div>
        </div>
      </motion.section>
      <h2 className="mt-11 font-display text-[clamp(25px,3.4vw,33px)] font-semibold">Correzione</h2>
      <div className="mt-4 grid grid-cols-1 gap-4">
        {es.map((e, k) => {
          const fo = f.prova.fogli[k]
          return (
            <details key={k} open={k === peggio || undefined} className="group rounded-(--radius-scheda) border border-line bg-paper-deep/40">
              <summary className="flex min-h-14 cursor-pointer list-none items-center gap-3 px-4 py-3 text-[17.5px] font-semibold sm:px-5 [&::-webkit-details-marker]:hidden">
                <ChevronRight size={21} className="shrink-0 transition-transform group-open:rotate-90" aria-hidden />
                <span className="min-w-0 flex-1">{k + 1}. {e.s.titolo}</span>
                <span className="shrink-0 text-[16px]">{punti(presi[k])} su 8</span>
              </summary>
              <div className="grid grid-cols-1 gap-5 px-3 pb-4 sm:px-5 sm:pb-5">
                <Consegna s={e.s} fam={e.fam} tipo={s.tipi[k]} numero={k + 1} senzaTitolo />
                {!f.prova.carta && (
                  <ol className="paper p-4 sm:p-6" aria-label="Le tue risposte">
                    {e.s.passi.map((p, i) => {
                      const r = fo.r[i]
                      const c = correggi(p, r)
                      const niente = vuota(p, r)
                      return (
                        <Guscio key={i} n={i + 1} stato={!niente && c.quota === 1 ? 'bene' : 'fatto'} t={p.t}>
                          {niente && <p className="mt-2 text-[16px] font-semibold text-red">Senza risposta</p>}
                          <div className="mt-3"><CampoPasso p={p} r={r} fermo esito={c} mostra cambia={() => {}} /></div>
                          <div className={`mt-3 rounded-(--radius-scheda) px-4 py-3 ${!niente && c.quota === 1 ? 'bg-green-soft' : 'bg-yellow-soft'}`}><Testo t={p.perche} className="!text-[16px]" /></div>
                        </Guscio>
                      )
                    })}
                  </ol>
                )}
                <Svolto s={e.s} aperto={f.prova.carta} />
                {f.prova.carta && <Spunte tipo={s.tipi[k]} spunte={f.spunte[k]} setSpunte={(x) => !f.salvata && setF((g) => ({ ...g, spunte: g.spunte.map((y, j) => (j === k ? x : y)) }))} nome="Che cosa c’era sul tuo foglio?" />}
                <LinkDa nome="alla correzione" to={`/scritto/${e.fam.id}?v=${e.variante}&n=${(e.seme % 999983) + 1}`} className="btn justify-self-start !whitespace-normal"><RefreshCw size={17} aria-hidden /> Rifallo con altri dati</LinkDa>
              </div>
            </details>
          )
        })}
      </div>
    </div>
  )
}

/* ----------------------------------------------------------------- insieme */
const SOSPESA = 'prova-corretta'
export function ProvaScritta({ s }: { s: Scritto }) {
  const { conto } = useAccount()
  const { saveExam, setBest } = useProgress()
  const segna = useSegna()
  const chiave = chiaveProva(conto?.id ?? '', corso.scheda.id)
  const [x, setX] = useState<InCorso | null>(() => leggi(s, chiave))
  const ripresa = useRipresa<Finita>(SOSPESA)
  const [f, setF] = useState<Finita | null>(x ? null : (ripresa ?? null))
  useEffect(() => () => sospendi(SOSPESA, f ?? undefined), [f])
  useEffect(() => {
    try {
      if (x) localStorage.setItem(chiave, JSON.stringify(x))
      else localStorage.removeItem(chiave)
    } catch {
      /* memoria piena o spenta: la prova vale finché la pagina è aperta */
    }
  }, [x, chiave])
  const aperta = f?.prova ?? x
  const es = useMemo(() => (aperta ? componi(s, aperta.seme, aperta.pronta) : []), [s, aperta?.seme, aperta?.pronta]) // eslint-disable-line react-hooks/exhaustive-deps

  const comincia = (carta: boolean, orologio: boolean, pronta?: ProvaPronta) => {
    const seme = pronta ? semeDi(pronta) : makeRng().int(1, 1e9)
    const nuovi = componi(s, seme, pronta?.id)
    setF(null)
    setX({ seme, pronta: pronta?.id, carta, fine: orologio ? Date.now() + s.minuti * 60_000 : null, firma: firmaDi(nuovi), fogli: nuovi.map((e) => ({ r: e.s.passi.map(() => undefined), n: 0 })) })
    window.scrollTo({ top: 0 })
  }
  const viva = useRef(x)
  viva.current = x
  const consegna = useCallback(() => {
    if (!viva.current) return
    setF({ prova: viva.current, spunte: [[], [], [], []], salvata: false })
    setX(null)
    window.scrollTo({ top: 0 })
  }, [])
  const salva = (presi: number[]) => {
    if (!f || f.salvata) return
    const tot = presi.reduce((a, b) => a + b, 0)
    es.forEach((e, k) => segna(e.fam, e.variante, presi[k], true))
    saveExam(tot, PUNTI_SCRITTO)
    if (f.prova.pronta) setBest(`prova:${f.prova.pronta}`, tot)
    setF((g) => g && { ...g, salvata: true })
  }
  if (f) return <Correzione s={s} es={es} f={f} setF={(g) => setF((q) => q && g(q))} salva={salva} altra={() => { setF(null); window.scrollTo({ top: 0 }) }} />
  if (x)
    return (
      <InAula
        s={s}
        es={es}
        x={x}
        setX={(g) => setX((q) => q && g(q))}
        consegna={consegna}
        lascia={() => {
          if (!window.confirm('Vuoi lasciare la prova? Quello che hai scritto qui si cancella.')) return
          setX(null)
          window.scrollTo({ top: 0 })
        }}
      />
    )
  return <Inizio s={s} comincia={comincia} />
}

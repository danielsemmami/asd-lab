import { ArrowLeft, Check, ChevronDown, RotateCcw, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import { CountUp } from '../components/GameKit'
import { Md, inline } from '../components/Md'
import { domande } from './banca'
import { Caselle, Invito, PIENO, Ritratto, somma } from './pezzi'
import type { Mossa, Stato } from './rete'
import { argomento, resta } from './stato'

const TITOLI = { vinta: 'Hai vinto', persa: 'Stavolta ha vinto l’altro', pari: 'Pareggio' }

function Cella({ m, o }: { m?: Mossa; o: string[] }) {
  if (!m) return <span className="text-lead">non ha risposto</span>
  const [scelta, punti, ms] = m
  return (
    <span className="flex items-start gap-2">
      {punti > 0 ? <Check size={18} strokeWidth={3.2} className="mt-0.5 shrink-0 text-pine" aria-label="Giusta" /> : <X size={18} strokeWidth={3} className="mt-0.5 shrink-0 text-red" aria-label="Sbagliata" />}
      <span className="min-w-0">
        <span className="block">{scelta === null || scelta < 0 ? 'Tempo finito' : inline(o[scelta] ?? '')}</span>
        <span className="block text-[15px] text-ink-soft">{punti} punti{ms !== null && scelta !== -1 ? ` in ${Math.max(1, Math.round(ms / 1000))} ${Math.round(ms / 1000) <= 1 ? 'secondo' : 'secondi'}` : ''}</span>
      </span>
    </span>
  )
}

/** Le sette domande riguardate con calma, con le risposte di tutti e due. */
function Ripasso({ s }: { s: Stato }) {
  const nome = s.altro.nome ?? 'L’altro'
  return (
    <section className="mt-10" aria-labelledby="domande">
      <h2 id="domande" className="font-display text-[clamp(1.35rem,3.4vw,1.75rem)] font-semibold">Domanda per domanda</h2>
      <ol className="mt-4 grid gap-3">
        {s.domande!.map((id, k) => {
          const d = domande().get(id)
          if (!d) return null
          return (
            <li key={id} className="paper">
              <details className="group">
                <summary className="flex min-h-14 cursor-pointer list-none items-center gap-3 px-4 py-3 [&::-webkit-details-marker]:hidden">
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-paper-deep text-[15px] font-semibold">{k + 1}</span>
                  <span className="min-w-0 flex-1 text-[16.5px] leading-snug"><Md text={d.q} className="[&_p]:m-0" /></span>
                  <ChevronDown size={20} className="shrink-0 transition-transform group-open:rotate-180" aria-hidden />
                </summary>
                <div className="border-t border-line px-4 pb-4 pt-3 text-[16.5px]">
                  <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
                    <div><dt className="text-[15px] font-semibold">Tu</dt><dd className="mt-1"><Cella m={s.io.mosse[k]} o={d.o} /></dd></div>
                    {(s.altro.finito || s.stato !== 'aperta') && <div><dt className="text-[15px] font-semibold">{nome}</dt><dd className="mt-1"><Cella m={s.altro.mosse[k]} o={d.o} /></dd></div>}
                  </dl>
                  <div className="mt-4 rounded-(--radius-scheda) bg-green-soft p-3.5 leading-relaxed">
                    <p className="font-semibold">La risposta giusta è {inline(d.o[d.ok])}</p>
                    {d.why && <Md text={d.why} className="mt-1 [&_p]:m-0" />}
                  </div>
                </div>
              </details>
            </li>
          )
        })}
      </ol>
    </section>
  )
}

export function Finale({ s, rivincita, occupato }: { s: Stato; rivincita: () => void; occupato: boolean }) {
  const [mio, suo] = [somma(s.io.mosse), somma(s.altro.mosse)]
  const chiusa = s.stato !== 'aperta'
  const nome = s.altro.nome ?? (s.altro.c_e || s.stato === 'finita' ? 'account eliminato' : 'nessuno')
  const max = s.quante * PIENO
  const giocata = s.io.mosse.length > 0 || s.altro.mosse.length > 0
  const aspetta = !s.altro.c_e ? 'Il tuo avversario deve ancora arrivare. Troverà le stesse domande e i tuoi punti da battere.' : s.altro.iniziato ? `${nome} sta giocando adesso, è alla domanda ${Math.min(s.altro.fatte + 1, s.quante)} di ${s.quante}.` : `${nome} non ha ancora cominciato. Ha ${resta(s.scade)} di tempo, e il risultato lo trovi nella pagina delle sfide.`
  return (
    <div className="mx-auto max-w-4xl">
      <header className="rounded-(--radius-scheda) bg-(--t-notte) px-4 py-7 text-center sm:px-8 sm:py-10">
        <h1 className="font-display text-[clamp(28px,8vw,52px)] font-semibold leading-[1.1]" aria-live="polite">
          {s.stato === 'finita' && s.esito ? TITOLI[s.esito] : s.stato === 'aperta' ? 'La tua parte è fatta' : s.stato === 'scaduta' ? 'Tempo scaduto' : 'Sfida annullata'}
        </h1>
        <div className="mx-auto mt-6 grid max-w-2xl grid-cols-2 gap-5 sm:gap-10">
          {([['Tu', s.io.nome, mio, s.io.mosse], [nome, s.altro.nome, suo, s.altro.mosse]] as const).map(([et, chi, punti, mosse], i) => {
            const vedo = i === 0 || s.altro.finito || chiusa
            return (
              <div key={i} className="min-w-0">
                <Ritratto nome={chi} quota={!giocata ? 1 : vedo ? punti / max : 0} className="mx-auto h-[clamp(96px,27vw,168px)] w-[clamp(96px,27vw,168px)]" />
                <p className="mt-3 truncate text-[17px] font-semibold">{et}</p>
                {giocata && (
                  <>
                    <p className="font-display text-[clamp(32px,9vw,52px)] font-semibold leading-none tabular-nums">{vedo ? <CountUp to={punti} /> : '…'}</p>
                    <div className="mx-auto mt-3 max-w-60"><Caselle quante={s.quante} mosse={mosse} fatte={i === 1 ? s.altro.fatte : undefined} nome={et} /></div>
                  </>
                )}
              </div>
            )
          })}
        </div>
        <p className="mx-auto mt-6 max-w-[56ch] text-[17px] leading-relaxed">
          {s.stato === 'finita' ? (s.variazione === null ? 'Contro la stessa persona contano tre sfide al giorno, quindi questa non sposta la classifica.' : s.variazione === 0 ? 'In classifica restate dove eravate.' : `In classifica ${s.variazione > 0 ? 'guadagni' : 'perdi'} ${Math.abs(s.variazione)} punti.`) : s.stato === 'scaduta' ? 'In 48 ore l’altro non ha giocato, quindi la classifica non cambia.' : s.stato === 'rifiutata' ? 'Uno dei due ha rinunciato prima di giocare.' : aspetta}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          {chiusa && s.altro.nome && (
            <button type="button" onClick={rivincita} disabled={occupato} className="btn btn-ink !px-6 !py-3 text-lg">
              <RotateCcw size={18} aria-hidden /> {s.stato === 'finita' ? 'Rivincita' : 'Sfida di nuovo'}
            </button>
          )}
          <Link to="/sfide" className={`btn !py-3 text-lg ${chiusa ? '' : 'btn-ink'}`}><ArrowLeft size={18} aria-hidden /> Tutte le sfide</Link>
        </div>
      </header>
      {!chiusa && s.mia && !s.altro.c_e && s.modo === 'link' && <div className="mt-5"><Invito corso={s.corso} id={s.id} /></div>}
      <p className="mt-5 text-[16px] text-ink-soft">Argomento della sfida, {argomento(s.capitoli).toLowerCase()}.</p>
      {s.domande && s.io.mosse.length > 0 && <Ripasso s={s} />}
    </div>
  )
}

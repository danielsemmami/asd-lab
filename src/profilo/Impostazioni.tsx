import { Check, ChevronDown, Cloud, CloudOff, KeyRound, LifeBuoy, LogOut, MonitorSmartphone, RefreshCw, Trash2, type LucideIcon } from 'lucide-react'
import { useState } from 'react'
import { Campo, CodiceRecupero, Errore, FRASI } from '../components/Campi'
import { useSync } from '../components/Sync'
import { salvataggio, useAccount } from '../lib/account'
import { Problema } from '../lib/cloud'
import { problemaPassword } from '../lib/password'

/** Un modulo che chiede la password e poi fa una cosa sola. */
function Delicata({ verbo, icona: Icona, tono = '', nuova = false, fai, nome }: { verbo: string; icona: typeof KeyRound; tono?: string; nuova?: boolean; fai: (attuale: string, nuova: string) => Promise<void>; nome: string }) {
  const [a, setA] = useState('')
  const [b, setB] = useState('')
  const [provato, setProvato] = useState(false)
  const [errore, setErrore] = useState('')
  const [occupato, setOccupato] = useState(false)
  const eb = nuova ? problemaPassword(b, nome) : ''
  return (
    <form
      noValidate
      className="mt-4 flex max-w-md flex-col gap-4"
      onSubmit={async (e) => {
        e.preventDefault()
        setProvato(true)
        setErrore('')
        if (!a || eb) {
          const modulo = e.currentTarget
          requestAnimationFrame(() => modulo.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus())
          return
        }
        setOccupato(true)
        try {
          await fai(a, b)
          setA('')
          setB('')
          setProvato(false)
        } catch (x) {
          const tipo = x instanceof Problema ? x.tipo : 'altro'
          setErrore(tipo === 'credenziali' ? 'La password attuale non è questa.' : FRASI[tipo])
        } finally {
          setOccupato(false)
        }
      }}
    >
      <input type="text" name="username" autoComplete="username" value={nome} readOnly hidden />
      <Campo etichetta="Password attuale" type="password" autoComplete="current-password" value={a} onChange={(e) => setA(e.target.value)} errore={provato && !a ? 'Scrivi la password.' : ''} />
      {nuova && <Campo etichetta="Password nuova" type="password" autoComplete="new-password" value={b} onChange={(e) => setB(e.target.value)} errore={provato ? eb : ''} aiuto="Almeno 10 caratteri." />}
      {errore && <Errore>{errore}</Errore>}
      <button disabled={occupato} className={`btn self-start ${tono}`}>
        <Icona size={17} /> {verbo}
      </button>
    </form>
  )
}

interface Riga {
  icona: LucideIcon
  tinta: string
  titolo: string
  testo: string
}
function Intestazione({ icona: Icona, tinta, titolo, testo }: Riga) {
  return (
    <>
      <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-[14px] ${tinta}`} aria-hidden>
        <Icona size={21} />
      </span>
      <span className="min-w-0 flex-1 basis-56">
        <span className="block font-display text-[20px] font-semibold leading-tight sm:text-[22px]">{titolo}</span>
        <span className="mt-1 block max-w-[62ch] text-[16px] leading-snug text-ink-soft">{testo}</span>
      </span>
    </>
  )
}
const RIGA = 'flex min-h-20 items-center gap-4 px-4 py-4 sm:px-6'

/** Una voce che si apre toccandola. La freccia dice che sotto c'è altro. */
function Voce({ children, ...riga }: Riga & { children: React.ReactNode }) {
  return (
    <details className="group">
      <summary className={`${RIGA} cursor-pointer list-none transition-colors hover:bg-paper/70 [&::-webkit-details-marker]:hidden`}>
        <Intestazione {...riga} />
        <ChevronDown size={22} className="shrink-0 text-ink-soft transition-transform group-open:rotate-180" aria-hidden />
      </summary>
      <div className="px-4 pb-6 sm:pl-21 sm:pr-6">{children}</div>
    </details>
  )
}

/** Un computer lasciato aperto da qualche parte si chiude da qui. */
function Altrove({ chiudi }: { chiudi: () => Promise<void> }) {
  const [stato, setStato] = useState<'' | 'corso' | 'fatto' | 'male'>('')
  return (
    <div className="flex flex-wrap items-center gap-3 max-sm:pl-15">
      <button
        disabled={stato === 'corso'}
        onClick={() => {
          setStato('corso')
          chiudi().then(() => setStato('fatto'), () => setStato('male'))
        }}
        className="btn"
      >
        <LogOut size={17} aria-hidden /> Esci dagli altri dispositivi
      </button>
      <span role="status" className={`flex items-center gap-1 font-medium empty:absolute ${stato === 'male' ? 'text-red' : 'text-green-deep'}`}>
        {stato === 'fatto' && <><Check size={17} strokeWidth={3} aria-hidden /> Fatto, entro un’ora dovranno rientrare</>}
        {stato === 'male' && 'Non ha funzionato. Controlla la rete e riprova.'}
      </span>
    </div>
  )
}

/** Salvataggio, password, codice di recupero, cancellazione. */
export function Impostazioni() {
  const { conto, esci, esciAltrove, cambiaPassword, nuovoCodice, elimina } = useAccount()
  const sync = useSync()
  const [fatto, setFatto] = useState('')
  const [codice, setCodice] = useState('')
  const [uscita, setUscita] = useState(false)
  if (!conto) return null
  const ok = sync.fase === 'salvato'
  const male = sync.fase === 'rete' || sync.fase === 'errore'
  return (
    <div className="max-w-3xl">
      <section className={`flex flex-wrap items-center gap-x-4 gap-y-3 rounded-2xl border-[1.5px] border-line px-5 py-4 ${male ? 'bg-orange-soft' : 'bg-green-soft'}`} aria-label="Salvataggio">
        {male ? <CloudOff size={26} className="shrink-0" /> : <Cloud size={26} className="shrink-0" />}
        <p role="status" className="min-w-0 flex-1 basis-52 text-[17px] font-medium leading-snug">
          {ok ? `Ultimo salvataggio alle ${new Date(sync.quando).toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' })}.` : male ? 'Ora non c’è connessione. Continua pure, salviamo tutto appena torna.' : 'Stiamo salvando.'}
        </p>
        <button onClick={() => void salvataggio.ora?.()} className="btn btn-sm">
          <RefreshCw size={15} /> Salva adesso
        </button>
      </section>
      <button
        disabled={uscita}
        onClick={() => {
          setUscita(true)
          void esci()
        }}
        className="btn btn-ink mb-8 mt-5"
      >
        <LogOut size={18} /> Esci da questo dispositivo
      </button>

      <div className="paper divide-y divide-line overflow-hidden">
        <Voce icona={KeyRound} tinta="bg-yellow-soft" titolo="Cambia password" testo="Dopo il cambio dovrai rientrare anche sugli altri dispositivi.">
          <Delicata verbo="Cambia la password" icona={KeyRound} nuova nome={conto.nome} fai={async (a, b) => (await cambiaPassword(a, b), setFatto('Password cambiata.'))} />
          <p role="status" className="mt-3 font-medium text-green-deep">
            {fatto}
          </p>
        </Voce>
        <section className={`${RIGA} flex-wrap`}>
          <Intestazione icona={MonitorSmartphone} tinta="bg-sky" titolo="Altri dispositivi" testo="Hai lasciato l’account aperto su un computer non tuo? Chiudilo da qui." />
          <Altrove chiudi={esciAltrove} />
        </section>
        <Voce icona={LifeBuoy} tinta="bg-green-soft" titolo="Codice di recupero" testo="Ti fa rientrare se dimentichi la password. Se ne crei uno nuovo, quello vecchio smette di funzionare.">
          {codice ? (
            <div className="mt-4 max-w-md">
              <CodiceRecupero codice={codice} nome={conto.nome} />
            </div>
          ) : (
            <Delicata verbo="Crea un codice nuovo" icona={KeyRound} nome={conto.nome} fai={async (a) => setCodice(await nuovoCodice(a))} />
          )}
        </Voce>
        <Voce icona={Trash2} tinta="bg-red-soft" titolo="Elimina l’account" testo="Il nome, la password e tutti i progressi vengono cancellati subito. Dopo non si può tornare indietro.">
          <Delicata verbo="Elimina per sempre" icona={Trash2} tono="!bg-red !text-white" nome={conto.nome} fai={(a) => elimina(a)} />
        </Voce>
      </div>
      <p className="mt-6 flex flex-wrap gap-x-6 text-[15.5px] font-semibold">
        <a href="./privacy.html" className="link inline-flex min-h-11 items-center">Privacy</a>
        <a href="./condizioni.html" className="link inline-flex min-h-11 items-center">Condizioni d’uso</a>
      </p>
    </div>
  )
}

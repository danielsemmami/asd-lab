import { Cloud, CloudOff, KeyRound, LogOut, RefreshCw, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Campo, CodiceRecupero, Errore, FRASI } from '../components/Campi'
import { useSync } from '../components/Sync'
import { salvataggio, useAccount } from '../lib/account'
import { Problema } from '../lib/cloud'
import { problemaPassword } from '../lib/password'

const H2 = 'font-display text-[clamp(22px,3vw,30px)] font-semibold'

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
        if (!a || eb) return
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

function Voce({ titolo, testo, children }: { titolo: string; testo: string; children: React.ReactNode }) {
  return (
    <details className="group border-t border-line py-5">
      <summary className="cursor-pointer list-none">
        <span className={`${H2} underline-offset-4 group-hover:underline`}>{titolo}</span>
        <span className="mt-1 block max-w-[62ch] text-[16.5px] text-ink-soft">{testo}</span>
      </summary>
      {children}
    </details>
  )
}

export default function Account() {
  const { conto, esci, cambiaPassword, nuovoCodice, elimina } = useAccount()
  const sync = useSync()
  const [fatto, setFatto] = useState('')
  const [codice, setCodice] = useState('')
  const [uscita, setUscita] = useState(false)
  if (!conto) return null
  const ok = sync.fase === 'salvato'
  const male = sync.fase === 'rete' || sync.fase === 'errore'
  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="break-words font-display text-[clamp(34px,6.4vw,54px)] font-semibold leading-[1.12]">{conto.nome}</h1>
      <section className={`mt-6 flex flex-wrap items-center gap-x-4 gap-y-3 rounded-2xl border-[1.5px] border-line px-5 py-4 ${male ? 'bg-orange-soft' : 'bg-green-soft'}`} aria-label="Salvataggio">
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
        className="btn btn-ink mb-10 mt-6"
      >
        <LogOut size={18} /> Esci da questo dispositivo
      </button>

      <Voce titolo="Cambia password" testo="Dopo il cambio dovrai rientrare anche sugli altri dispositivi.">
        <Delicata verbo="Cambia la password" icona={KeyRound} nuova nome={conto.nome} fai={async (a, b) => (await cambiaPassword(a, b), setFatto('Password cambiata.'))} />
        <p role="status" className="mt-3 font-medium text-green-deep">
          {fatto}
        </p>
      </Voce>
      <Voce titolo="Codice di recupero" testo="Ti fa rientrare se dimentichi la password. Se ne crei uno nuovo, quello vecchio smette di funzionare.">
        {codice ? (
          <div className="mt-4 max-w-md">
            <CodiceRecupero codice={codice} nome={conto.nome} />
          </div>
        ) : (
          <Delicata verbo="Crea un codice nuovo" icona={KeyRound} nome={conto.nome} fai={async (a) => setCodice(await nuovoCodice(a))} />
        )}
      </Voce>
      <Voce titolo="Elimina l’account" testo="Il nome, la password e tutti i progressi vengono cancellati subito. Dopo non si può tornare indietro.">
        <Delicata verbo="Elimina per sempre" icona={Trash2} tono="!bg-red !text-white" nome={conto.nome} fai={(a) => elimina(a)} />
      </Voce>
    </div>
  )
}

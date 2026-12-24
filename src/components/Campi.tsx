import { Check, Copy, Download, Eye, EyeOff } from 'lucide-react'
import { useId, useState } from 'react'
import type { Guasto } from '../lib/cloud'

export const FRASI: Record<Guasto, string> = {
  rete: 'Non c’è connessione, o il servizio non risponde. Riprova tra poco.',
  credenziali: 'Nome o password sbagliati.',
  preso: 'Questo nome è già di qualcuno. Se sei tu, entra, altrimenti scegline un altro.',
  debole: 'Questa password è troppo facile da indovinare, oppure è uguale a prima.',
  troppi: 'Ci sono stati troppi tentativi. Aspetta cinque minuti e riprova.',
  sessione: 'La sessione è scaduta. Esci ed entra di nuovo.',
  assente: 'Questa parte non è ancora attiva. Riprova più avanti.',
  altro: 'Qualcosa non ha funzionato dalla nostra parte. Riprova tra qualche minuto.',
}

export function Campo({ etichetta, aiuto, errore, ...input }: { etichetta: string; aiuto?: string; errore?: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  const id = useId()
  const [vedi, setVedi] = useState(false)
  const segreto = input.type === 'password'
  const sotto = errore || aiuto
  return (
    <div>
      <label htmlFor={id} className="block text-[16px] font-semibold">
        {etichetta}
      </label>
      <span className="relative mt-1.5 block">
        <input {...input} id={id} type={segreto && vedi ? 'text' : input.type} aria-invalid={!!errore} aria-describedby={sotto ? `${id}-a` : undefined} spellCheck={false} autoCapitalize="none" autoCorrect="off" className={`field w-full !py-3 !text-[18px] font-medium ${segreto ? '!pr-14' : ''} ${errore ? '!border-red' : ''}`} />
        {segreto && (
          <button type="button" onClick={() => setVedi(!vedi)} aria-label={vedi ? 'Nascondi la password' : 'Mostra la password'} aria-pressed={vedi} className="absolute inset-y-0 right-1 grid w-12 place-items-center text-ink-soft hover:text-ink">
            {vedi ? <EyeOff size={21} /> : <Eye size={21} />}
          </button>
        )}
      </span>
      {sotto && (
        <p id={`${id}-a`} className={`mt-1.5 text-[15px] leading-snug ${errore ? 'font-medium text-red' : 'text-ink-soft'}`}>
          {sotto}
        </p>
      )}
    </div>
  )
}

export const Errore = ({ children }: { children: React.ReactNode }) => (
  <p role="alert" className="rounded-xl border-[1.5px] border-line bg-red-soft px-4 py-3 text-[16px] font-medium leading-snug">
    {children}
  </p>
)

/** Il codice che permette di cambiare password se la si dimentica: si vede una volta sola. */
export function CodiceRecupero({ codice, nome }: { codice: string; nome: string }) {
  const [detto, setDetto] = useState('')
  const testo = `Mathsterclass\nNome utente  ${nome}\nCodice di recupero  ${codice}\n\nCon questo codice puoi scegliere una password nuova se dimentichi la tua. Vale una volta sola.\n`
  const salva = () => {
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([testo], { type: 'text/plain' }))
    a.download = 'mathsterclass-codice-di-recupero.txt'
    a.click()
    window.setTimeout(() => URL.revokeObjectURL(a.href), 4000)
    setDetto('File salvato')
  }
  return (
    <div>
      <p data-codice className="select-all rounded-xl border-[1.5px] border-dashed border-line bg-yellow-soft px-3 py-4 text-center font-mono text-[clamp(17px,5.2vw,24px)] font-semibold tracking-wide">
        {codice}
      </p>
      <div className="mt-3 flex flex-wrap items-center gap-2.5">
        <button type="button" onClick={() => navigator.clipboard.writeText(codice).then(() => setDetto('Copiato'), salva)} className="btn">
          <Copy size={17} /> Copia
        </button>
        <button type="button" onClick={salva} className="btn">
          <Download size={17} /> Salva un file
        </button>
        <span role="status" className="flex items-center gap-1 text-[15.5px] font-medium text-green-deep">
          {detto && <Check size={17} strokeWidth={3} />} {detto}
        </span>
      </div>
    </div>
  )
}

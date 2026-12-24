import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft } from 'lucide-react'
import { useMemo, useRef, useState } from 'react'
import { Campo, CodiceRecupero, Errore, FRASI, Forza } from '../components/Campi'
import { CurvaNome } from '../components/CurvaNome'
import { Insegna } from '../components/Marchio'
import { useAccount } from '../lib/account'
import { Problema, configurato } from '../lib/cloud'
import { problemaNome, problemaPassword } from '../lib/password'
import { caricaProgressi } from '../lib/progress'

type Modo = 'crea' | 'entra' | 'recupera'
const VERBO: Record<Modo, string> = { crea: 'Crea l’account', entra: 'Entra', recupera: 'Cambia la password' }
const LINGUETTE = [['entra', 'Accedi'], ['crea', 'Registrati']] as const

function giaEntrato() {
  return Object.keys(localStorage).some((k) => k.startsWith('asd-lab-progress-v1:')) || !!localStorage.getItem('asd-lab-nome')
}
// col dito la tastiera coprirebbe subito metà pagina
const colMouse = () => window.matchMedia('(pointer: fine)').matches

export default function Accesso() {
  const { registra, entra, recupera, avviso } = useAccount()
  const [modo, setModo] = useState<Modo>(() => (avviso || giaEntrato() ? 'entra' : 'crea'))
  const [nome, setNome] = useState(() => localStorage.getItem('asd-lab-nome') ?? '')
  const [password, setPassword] = useState('')
  const [codice, setCodice] = useState('')
  const [accetto, setAccetto] = useState(false)
  const [provato, setProvato] = useState(false)
  const [errore, setErrore] = useState('')
  const [occupato, setOccupato] = useState(false)
  const [fatto, setFatto] = useState<{ codice: string; continua: () => Promise<void> } | null>(null)
  const [conNome] = useState(!!nome)
  const modulo = useRef<HTMLFormElement>(null)
  const qui = useMemo(() => caricaProgressi().xp, [])

  const nuova = modo !== 'entra'
  const eNome = problemaNome(nome)
  const ePassword = nuova ? problemaPassword(password, nome) : password ? '' : 'Scrivi la password.'
  const eCodice = modo === 'recupera' && codice.replace(/[^0-9a-z]/gi, '').length !== 20 ? 'Il codice ha 20 tra lettere e numeri.' : ''

  const cambia = (m: Modo) => {
    setModo(m)
    setErrore('')
    setProvato(false)
    setPassword('')
  }
  const invia = async (e: React.FormEvent) => {
    e.preventDefault()
    setProvato(true)
    setErrore('')
    if (eNome || ePassword || eCodice || (modo === 'crea' && !accetto)) {
      // chi non vede la pagina deve arrivare subito al campo da correggere
      requestAnimationFrame(() => modulo.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus())
      return
    }
    setOccupato(true)
    try {
      if (modo === 'entra') await entra(nome, password)
      else {
        const r = modo === 'crea' ? await registra(nome, password) : await recupera(nome, codice, password)
        if (r.codice) setFatto(r)
        else await r.continua()
      }
      localStorage.setItem('asd-lab-nome', nome)
    } catch (x) {
      const tipo = x instanceof Problema ? x.tipo : 'altro'
      setErrore(modo === 'recupera' && tipo === 'credenziali' ? 'Il nome e il codice non corrispondono. Un codice già usato non vale più.' : FRASI[tipo])
    } finally {
      setOccupato(false)
    }
  }

  return (
    <div className="grid min-h-dvh grid-cols-1 grid-rows-[auto_1fr] bg-black lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:grid-rows-1">
      <header className="flex flex-col overflow-hidden px-6 pb-6 pt-[max(1.4rem,env(safe-area-inset-top))] text-white lg:px-14 lg:py-12">
        <Insegna className="self-center text-[31px] lg:self-start lg:text-[42px]" />
        <CurvaNome nome={nome} className="mx-auto mt-5 h-[clamp(150px,25dvh,240px)] w-full max-w-[640px] lg:my-auto lg:h-[min(66dvh,620px)]" />
      </header>

      <main className="flex flex-col justify-start rounded-t-[30px] bg-white px-6 pb-[max(1.75rem,env(safe-area-inset-bottom))] pt-7 sm:px-10 lg:justify-center lg:rounded-l-[40px] lg:rounded-tr-none lg:px-16 lg:py-12">
        <div className="mx-auto w-full max-w-[420px]">
          <AnimatePresence mode="wait" initial={false}>
            {fatto ? (
              <motion.section key="codice" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }}>
                <h1 className="font-display text-[32px] font-semibold leading-tight">Salva questo codice</h1>
                <p className="mb-5 mt-2.5 text-[17px] leading-relaxed text-ink-soft">Serve a rientrare se dimentichi la password. Lo vedi solo adesso.</p>
                <CodiceRecupero codice={fatto.codice} nome={nome} />
                <button disabled={occupato} onClick={() => (setOccupato(true), void fatto.continua())} className="btn btn-yellow mt-7 w-full !py-3.5 text-[19px]">
                  L’ho salvato, entro
                </button>
              </motion.section>
            ) : (
              <motion.form key="modulo" ref={modulo} noValidate onSubmit={invia} exit={{ opacity: 0, x: -30 }} transition={{ duration: 0.16 }}>
                <h1 className={modo === 'recupera' ? 'font-display text-[32px] font-semibold leading-tight' : 'sr-only'}>{modo === 'recupera' ? 'Password nuova' : modo === 'crea' ? 'Registrati a Mathsterclass' : 'Accedi a Mathsterclass'}</h1>
                {modo !== 'recupera' && (
                  <div role="group" aria-label="Hai già un account?" className="grid grid-cols-2 rounded-2xl bg-paper-deep p-1">
                    {LINGUETTE.map(([m, t]) => (
                      <button key={m} type="button" aria-pressed={modo === m} onClick={() => modo !== m && cambia(m)} className={`relative min-h-12 rounded-xl text-[17px] font-semibold transition-colors ${modo === m ? 'text-ink' : 'text-ink-soft hover:text-ink'}`}>
                        {modo === m && <motion.span layoutId="linguetta" className="absolute inset-0 rounded-xl bg-white shadow-[0_1px_4px_rgb(0_0_0/0.16)]" transition={{ type: 'spring', stiffness: 480, damping: 36 }} />}
                        <span className="relative">{t}</span>
                      </button>
                    ))}
                  </div>
                )}
                <div className="mt-6 flex flex-col gap-5">
                  {avviso && !errore && (
                    <p role="status" className="rounded-xl bg-yellow-soft px-4 py-3 text-[16px] font-medium leading-snug">
                      {avviso}
                    </p>
                  )}
                  {!configurato && <Errore>Questa copia non è collegata a nessun database. Vedi “Account” nel README.</Errore>}
                  <Campo etichetta="Nome utente" name="username" autoComplete="username" maxLength={24} autoFocus={!conNome && colMouse()} value={nome} onChange={(e) => setNome(e.target.value.toLowerCase().trim())} errore={(provato || /[^a-z0-9_]/.test(nome)) && eNome ? eNome : ''} aiuto={modo === 'crea' && !nome ? 'Da 3 a 20 lettere, numeri o _' : ''} />
                  {modo === 'recupera' && <Campo etichetta="Codice di recupero" name="codice" autoComplete="off" value={codice} onChange={(e) => setCodice(e.target.value)} errore={provato ? eCodice : ''} />}
                  <div>
                    <Campo
                      key={modo}
                      etichetta={modo === 'recupera' ? 'Password nuova' : 'Password'}
                      name="password"
                      type="password"
                      autoComplete={nuova ? 'new-password' : 'current-password'}
                      autoFocus={conNome && colMouse()}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      errore={provato ? ePassword : ''}
                      aiuto={nuova ? (password ? ePassword : 'Almeno 10 caratteri') : ''}
                      azione={
                        modo === 'entra' && (
                          <button type="button" onClick={() => cambia('recupera')} className="tocco-largo text-[15px] font-medium text-ink-soft underline decoration-line decoration-2 underline-offset-4 hover:text-ink">
                            Dimenticata?
                          </button>
                        )
                      }
                    />
                    {nuova && password && !ePassword && <Forza password={password} nome={nome} />}
                  </div>
                  {modo === 'crea' && (
                    <div>
                      <label className="flex min-h-11 cursor-pointer items-center gap-3 text-[16px] leading-snug">
                        <input type="checkbox" checked={accetto} onChange={(e) => setAccetto(e.target.checked)} aria-invalid={provato && !accetto} aria-describedby={provato && !accetto ? 'serve-accetto' : undefined} className="h-6 w-6 shrink-0 accent-black" />
                        <span>
                          Ho almeno 14 anni e accetto le <a href="./condizioni.html" target="_blank" className="font-semibold text-ink underline decoration-line decoration-2 underline-offset-4">condizioni d’uso</a>
                        </span>
                      </label>
                      {provato && !accetto && <p id="serve-accetto" className="mt-1 text-[15.5px] font-medium text-red">Serve la tua conferma per creare l’account.</p>}
                    </div>
                  )}
                  {errore && <Errore>{errore}</Errore>}
                  <button disabled={occupato || !configurato} className="btn btn-yellow w-full !py-3.5 text-[19px]">
                    {occupato ? 'Un momento…' : VERBO[modo]}
                  </button>
                </div>
                {modo === 'crea' && qui > 0 && <p className="mt-4 text-center text-[15.5px] font-medium">I tuoi {qui} XP passano nell’account.</p>}
                {modo !== 'recupera' && (
                  <p className="mt-5 text-center text-[14px] leading-relaxed text-ink-soft">
                    {modo === 'crea' && 'Niente email e niente pubblicità. Puoi cancellare tutto quando vuoi. '}
                    Come trattiamo i dati è scritto nella <a href="./privacy.html" target="_blank" className="font-semibold text-ink underline decoration-line decoration-2 underline-offset-4">privacy</a>.
                  </p>
                )}
                {modo === 'recupera' && (
                  <button type="button" onClick={() => cambia('entra')} className="mt-4 inline-flex min-h-11 items-center gap-2 font-semibold">
                    <ArrowLeft size={18} aria-hidden /> Torna all’accesso
                  </button>
                )}
              </motion.form>
            )}
          </AnimatePresence>
        </div>
      </main>
    </div>
  )
}

import { AnimatePresence, motion } from 'framer-motion'
import { useMemo, useState } from 'react'
import { Campo, CodiceRecupero, Errore, FRASI } from '../components/Campi'
import { Logo } from '../components/Layout'
import { NomeBst, alberoDi } from '../components/NomeBst'
import { useAccount } from '../lib/account'
import { NOME, Problema, configurato } from '../lib/cloud'
import { problemaNome, problemaPassword } from '../lib/password'
import { caricaProgressi } from '../lib/progress'

type Modo = 'crea' | 'entra' | 'recupera'
const TITOLO: Record<Modo, string> = { crea: 'Crea il tuo account', entra: 'Entra', recupera: 'Password nuova' }
const VERBO: Record<Modo, string> = { crea: 'Crea l’account', entra: 'Entra', recupera: 'Cambia la password' }

function giaEntrato() {
  return Object.keys(localStorage).some((k) => k.startsWith('asd-lab-progress-v1:')) || !!localStorage.getItem('asd-lab-nome')
}

export default function Accesso() {
  const { registra, entra, recupera, avviso } = useAccount()
  const [modo, setModo] = useState<Modo>(() => (avviso || giaEntrato() ? 'entra' : 'crea'))
  const [nome, setNome] = useState(() => localStorage.getItem('asd-lab-nome') ?? '')
  const [password, setPassword] = useState('')
  const [codice, setCodice] = useState('')
  const [provato, setProvato] = useState(false)
  const [errore, setErrore] = useState('')
  const [occupato, setOccupato] = useState(false)
  const [fatto, setFatto] = useState<{ codice: string; continua: () => Promise<void> } | null>(null)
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
    if (eNome || ePassword || eCodice) return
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
      setErrore(modo === 'recupera' && tipo === 'credenziali' ? 'Nome o codice non corrispondono. Un codice già usato non vale più.' : FRASI[tipo])
    } finally {
      setOccupato(false)
    }
  }

  const { ordine, altezza } = useMemo(() => alberoDi(nome), [nome])
  const didascalia = !nome ? 'Scrivi il nome: ogni lettera si inserisce in un albero binario di ricerca.' : altezza === ordine.length - 1 && ordine.length > 3 ? `Altezza ${altezza} con ${ordine.length} nodi: è degenerato in una lista.` : `${ordine.length} nodi, altezza ${altezza}. In visita simmetrica: ${ordine.join('\u00a0')}`

  return (
    <div className="grid min-h-dvh grid-cols-1 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
      <aside className="relative flex flex-col overflow-hidden border-ink bg-violet px-5 pb-4 pt-[max(1rem,env(safe-area-inset-top))] text-white max-lg:border-b-2 lg:border-r-2 lg:px-12 lg:py-9">
        <div className="flex items-center gap-3">
          <Logo size={44} />
          <span className="font-display text-[26px] font-black leading-none" style={{ fontStretch: '125%' }}>
            ASD Lab
          </span>
        </div>
        <NomeBst nome={NOME.test(nome) || !/[^a-z0-9_]/.test(nome) ? nome.slice(0, 20) : ''} className="mx-auto mt-2 h-[clamp(120px,21dvh,190px)] w-full max-w-[620px] lg:my-auto lg:h-[min(56dvh,520px)]" />
        <p className="mt-2 text-[15px] font-semibold leading-snug lg:text-[17px]">{didascalia}</p>
      </aside>

      <main className="flex flex-col justify-center px-5 pb-[max(2rem,env(safe-area-inset-bottom))] pt-7 sm:px-10 lg:px-16">
        <div className="mx-auto w-full max-w-[440px]">
          <AnimatePresence mode="wait" initial={false}>
            {fatto ? (
              <motion.section key="codice" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }}>
                <h1 className="font-display text-[clamp(30px,5vw,44px)] font-black">Salva questo codice</h1>
                <p className="mb-5 mt-3 text-[17px] leading-relaxed text-ink-soft">Se dimentichi la password, è l’unico modo per rientrare: non abbiamo la tua email. Mettilo dove tieni le password. Non lo rivedrai.</p>
                <CodiceRecupero codice={fatto.codice} nome={nome} />
                <button disabled={occupato} onClick={() => (setOccupato(true), void fatto.continua())} className="btn btn-pink mt-7 w-full !py-3.5 text-[19px]">
                  L’ho salvato, entra
                </button>
              </motion.section>
            ) : (
              <motion.form key="modulo" noValidate onSubmit={invia} exit={{ opacity: 0, x: -30 }} transition={{ duration: 0.16 }}>
                <h1 className="font-display text-[clamp(32px,5.4vw,50px)] font-black leading-[0.95]">{TITOLO[modo]}</h1>
                <p className="mt-3 text-[17px] leading-relaxed text-ink-soft">
                  {modo === 'crea' && 'ASD Lab serve a studiare gli algoritmi con animazioni, esercizi e giochi. Con un account ritrovi i progressi, le carte e il piano d’esame sul PC e sul telefono.'}
                  {modo === 'entra' && 'Con il tuo account, su qualunque dispositivo.'}
                  {modo === 'recupera' && 'Scrivi il codice di recupero che hai salvato e scegli una password nuova.'}
                </p>
                <div className="mt-6 flex flex-col gap-5">
                  {avviso && !errore && (
                    <p role="status" className="rounded-xl border-2 border-ink bg-yellow-soft px-4 py-3 text-[16px] font-semibold leading-snug">
                      {avviso}
                    </p>
                  )}
                  {!configurato && <Errore>Questa copia non è collegata a nessun database. Vedi “Account” nel README.</Errore>}
                  <Campo etichetta="Nome utente" name="username" autoComplete="username" maxLength={24} value={nome} onChange={(e) => setNome(e.target.value.toLowerCase().trim())} errore={(provato || /[^a-z0-9_]/.test(nome)) && eNome ? eNome : ''} aiuto={modo === 'crea' ? 'Da 3 a 20 lettere, numeri o _. Un soprannome va benissimo.' : ''} />
                  {modo === 'recupera' && <Campo etichetta="Codice di recupero" name="codice" autoComplete="off" value={codice} onChange={(e) => setCodice(e.target.value)} errore={provato ? eCodice : ''} />}
                  <Campo key={modo} etichetta={modo === 'recupera' ? 'Password nuova' : 'Password'} name="password" type="password" autoComplete={nuova ? 'new-password' : 'current-password'} value={password} onChange={(e) => setPassword(e.target.value)} errore={provato ? ePassword : ''} aiuto={nuova ? (password ? ePassword || 'Va bene.' : 'Almeno 10 caratteri. Tre parole a caso funzionano meglio dei simboli.') : ''} />
                  {errore && <Errore>{errore}</Errore>}
                  <button disabled={occupato || !configurato} className="btn btn-pink w-full !py-3.5 text-[19px]">
                    {occupato ? 'Un momento' : VERBO[modo]}
                  </button>
                </div>
                {modo === 'crea' && qui > 0 && <p className="mt-4 text-[15.5px] font-semibold">I {qui} XP già raccolti su questo dispositivo passano nel tuo account.</p>}
                <div className="mt-6 flex flex-wrap gap-x-6 gap-y-1 border-t-2 border-ink pt-4 text-[16px]">
                  {modo !== 'crea' && (
                    <button type="button" onClick={() => cambia('crea')} className="min-h-11 font-bold underline decoration-2 underline-offset-4">
                      Crea un account
                    </button>
                  )}
                  {modo !== 'entra' && (
                    <button type="button" onClick={() => cambia('entra')} className="min-h-11 font-bold underline decoration-2 underline-offset-4">
                      Ho già un account
                    </button>
                  )}
                  {modo === 'entra' && (
                    <button type="button" onClick={() => cambia('recupera')} className="min-h-11 font-bold underline decoration-2 underline-offset-4">
                      Password dimenticata
                    </button>
                  )}
                </div>
                {modo === 'crea' && <p className="mt-3 text-[14.5px] leading-relaxed text-ink-soft">Nel database restano il nome, un’impronta della password da cui non si risale all’originale e i tuoi progressi. Nessuna email. Puoi eliminare tutto quando vuoi.</p>}
              </motion.form>
            )}
          </AnimatePresence>
        </div>
      </main>
    </div>
  )
}

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { EMAIL, Problema, SESSIONE, auth, chiama, configurato, tipoErrore } from './cloud'
import { cancellaLocali, copieLocali, dalDocumento, scriviLocale, unisciTutti } from './documento'
import { caricaProgressi, chiaveProgressi } from './progress'
import { merge } from './unione'

/*
  Per entrare la prima volta serve la rete; poi il dispositivo ricorda chi sei e
  l'app si apre anche senza. La sessione si rinnova da sola: se è stata chiusa
  altrove (password cambiata, account eliminato) si torna alla schermata d'accesso.
*/
export interface Conto {
  id: string
  nome: string
}
const CONTO = 'asd-lab-conto'

function ricordato(): Conto | null {
  try {
    const c = JSON.parse(localStorage.getItem(CONTO) ?? 'null')
    return c && typeof c.id === 'string' && typeof c.nome === 'string' && localStorage.getItem(SESSIONE) ? { id: c.id, nome: c.nome } : null
  } catch {
    return null
  }
}
const scrivi = (k: string, v: unknown) => {
  try {
    localStorage.setItem(k, JSON.stringify(v))
  } catch {
    /* spazio pieno o memoria disattivata: si resta dentro finché la pagina è aperta */
  }
}

export interface Riga {
  dati: unknown
  versione: number
}

/** Unisce ciò che c'è nell'account, sul dispositivo e i progressi raccolti prima degli account. */
async function prepara(id: string) {
  const riga = await chiama<Riga | null>('leggi_progressi').catch(() => null)
  const tutti = riga ? unisciTutti(copieLocali(id), dalDocumento(riga.dati)) : copieLocali(id)
  if (localStorage.getItem(chiaveProgressi())) {
    tutti.asd = merge(tutti.asd, { ...caricaProgressi(), azzerato: tutti.asd.azzerato })
    localStorage.removeItem(chiaveProgressi())
  }
  for (const [corso, p] of Object.entries(tutti)) scriviLocale(id, corso, p)
}

/** Salvataggio in corso nella pagina: Sync lo registra qui, così "Esci" può aspettarlo. */
export const salvataggio: { ora: (() => Promise<boolean>) | null } = { ora: null }

interface Ctx {
  conto: Conto | null
  avviso: string
  /** Crea l'account e restituisce il codice di recupero; si entra con `continua`. */
  registra: (nome: string, password: string) => Promise<{ codice: string; continua: () => Promise<void> }>
  entra: (nome: string, password: string) => Promise<void>
  recupera: (nome: string, codice: string, nuova: string) => Promise<{ codice: string; continua: () => Promise<void> }>
  cambiaPassword: (vecchia: string, nuova: string) => Promise<void>
  nuovoCodice: (password: string) => Promise<string>
  /** Chiude le sessioni rimaste aperte altrove, per esempio su un computer condiviso. Il loro permesso già dato scade entro un'ora. */
  esciAltrove: () => Promise<void>
  esci: () => Promise<void>
  elimina: (password: string) => Promise<void>
}
const AccountCtx = createContext<Ctx | null>(null)

async function accedi(nome: string, password: string): Promise<Conto> {
  const { data, error } = await auth.signInWithPassword({ email: nome + EMAIL, password })
  if (error) throw new Problema(tipoErrore(error))
  return { id: data.user.id, nome }
}

export function AccountProvider({ children }: { children: React.ReactNode }) {
  const [conto, setConto] = useState<Conto | null>(ricordato)
  const [avviso, setAvviso] = useState('')
  const ref = useRef(conto)
  ref.current = conto

  const dentro = useCallback(async (c: Conto) => {
    await prepara(c.id)
    scrivi(CONTO, c)
    setAvviso('')
    setConto(c)
  }, [])
  const fuori = useCallback((perche = '') => {
    localStorage.removeItem(CONTO)
    setAvviso(perche)
    setConto(null)
  }, [])

  useEffect(() => {
    if (!configurato) return
    const { data } = auth.onAuthStateChange((evento) => {
      if (evento === 'SIGNED_OUT' && ref.current) fuori('È passato un po’ di tempo e devi rientrare. I tuoi progressi sono al loro posto.')
    })
    // un'altra scheda è uscita, o è entrata con un account diverso
    const on = (e: StorageEvent) => {
      if (e.key === CONTO) setConto(ricordato())
    }
    window.addEventListener('storage', on)
    return () => {
      data.subscription.unsubscribe()
      window.removeEventListener('storage', on)
    }
  }, [fuori])

  const azioni = useMemo(() => {
    const conferma = async (password: string) => {
      const c = ref.current
      if (!c) throw new Problema('sessione')
      const x = await accedi(c.nome, password)
      if (x.id !== c.id) throw new Problema('sessione')
      return c
    }
    return {
      async registra(nome: string, password: string) {
        const { data, error } = await auth.signUp({ email: nome + EMAIL, password })
        if (error) throw new Problema(tipoErrore(error))
        if (!data.user || !data.session) throw new Problema('altro')
        const c = { id: data.user.id, nome }
        return { codice: await chiama<string>('nuovo_recupero').catch(() => ''), continua: () => dentro(c) }
      },
      async entra(nome: string, password: string) {
        await dentro(await accedi(nome, password))
      },
      async recupera(nome: string, codice: string, nuova: string) {
        if (!(await chiama<boolean>('recupera_conto', { nome, codice, nuova }, true))) throw new Problema('credenziali')
        const c = await accedi(nome, nuova)
        return { codice: await chiama<string>('nuovo_recupero').catch(() => ''), continua: () => dentro(c) }
      },
      async cambiaPassword(vecchia: string, nuova: string) {
        await conferma(vecchia)
        const { error } = await auth.updateUser({ password: nuova, current_password: vecchia })
        if (error) throw new Problema(tipoErrore(error))
        await auth.signOut({ scope: 'others' })
      },
      async nuovoCodice(password: string) {
        await conferma(password)
        return chiama<string>('nuovo_recupero')
      },
      async esciAltrove() {
        const { error } = await auth.signOut({ scope: 'others' })
        if (error) throw new Problema(tipoErrore(error))
      },
      async esci() {
        const c = ref.current
        const salvato = await (salvataggio.ora?.() ?? Promise.resolve(false)).catch(() => false)
        ref.current = null
        await auth.signOut({ scope: 'local' }).catch(() => {})
        localStorage.removeItem(SESSIONE)
        // se non è arrivato tutto nell'account, la copia resta qui per il prossimo accesso
        if (c && salvato) cancellaLocali(c.id)
        fuori(salvato ? '' : 'L’account è chiuso, ma mancava la connessione. Gli ultimi progressi sono su questo dispositivo e li salviamo appena rientri.')
      },
      async elimina(password: string) {
        const c = await conferma(password)
        await chiama('elimina_conto')
        ref.current = null
        await auth.signOut({ scope: 'local' }).catch(() => {})
        localStorage.removeItem(SESSIONE)
        cancellaLocali(c.id)
        fuori('Account eliminato, insieme ai progressi.')
      },
    }
  }, [dentro, fuori])

  return <AccountCtx.Provider value={{ conto, avviso, ...azioni }}>{children}</AccountCtx.Provider>
}

export function useAccount() {
  const c = useContext(AccountCtx)
  if (!c) throw new Error('AccountProvider mancante')
  return c
}


import { AuthClient } from '@supabase/auth-js'
import config from '../../supabase/config.json'

/*
  Accesso e database (Supabase). La chiave qui è quella pubblica: da sola non legge
  niente, perché ogni riga è protetta dalle regole in supabase/schema.sql.
  L'app non compone mai SQL: chiama funzioni del database passando i valori a parte.
*/
const URL_BASE: string = import.meta.env.VITE_SUPABASE_URL || config.url
const CHIAVE: string = import.meta.env.VITE_SUPABASE_KEY || config.chiave
export const SESSIONE = 'asd-lab-sessione'
export const configurato = Boolean(URL_BASE && CHIAVE)

export const auth = new AuthClient({
  url: `${URL_BASE || 'https://manca.invalid'}/auth/v1`,
  headers: { apikey: CHIAVE },
  storageKey: SESSIONE,
  persistSession: true,
  autoRefreshToken: configurato,
  detectSessionInUrl: false,
})

export const EMAIL = '@danielsemmami.github.io' // solo un'etichetta richiesta da Supabase: nessun messaggio parte
export const NOME = /^[a-z0-9_]{3,20}$/

export type Guasto = 'rete' | 'credenziali' | 'preso' | 'debole' | 'troppi' | 'sessione' | 'altro'
export class Problema extends Error {
  constructor(public tipo: Guasto) {
    super(tipo)
  }
}

export function tipoErrore(e: { name?: string; code?: string; status?: number }): Guasto {
  if (e.status === 429 || e.code === 'over_request_rate_limit') return 'troppi'
  if (e.code === 'invalid_credentials' || e.code === 'current_password_invalid') return 'credenziali'
  if (e.code === 'user_already_exists' || e.code === 'email_exists') return 'preso'
  if (e.code === 'weak_password' || e.code === 'same_password') return 'debole'
  if (e.name === 'AuthSessionMissingError' || e.status === 401 || e.status === 403) return 'sessione'
  if (e.name === 'AuthRetryableFetchError' || e.name === 'TypeError' || e.name === 'TimeoutError' || e.name === 'AbortError') return 'rete'
  return 'altro'
}

export async function chiama<T>(funzione: string, dati: Record<string, unknown> = {}, pubblica = false): Promise<T> {
  let token = ''
  if (!pubblica) {
    const { data, error } = await auth.getSession()
    if (error) throw new Problema(tipoErrore(error))
    if (!data.session) throw new Problema('sessione')
    token = data.session.access_token
  }
  const body = JSON.stringify(dati)
  let res: Response
  try {
    res = await fetch(`${URL_BASE}/rest/v1/rpc/${funzione}`, {
      method: 'POST',
      headers: { apikey: CHIAVE, 'content-type': 'application/json', ...(token && { authorization: `Bearer ${token}` }) },
      body,
      keepalive: body.length < 60000, // arriva in fondo anche se la pagina si chiude
      signal: AbortSignal.timeout(15000),
    })
  } catch {
    throw new Problema('rete')
  }
  if (!res.ok) throw new Problema(res.status >= 500 ? 'rete' : tipoErrore({ status: res.status }))
  return (await res.json().catch(() => null)) as T
}

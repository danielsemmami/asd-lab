import { chiama } from '../lib/cloud'

/** Una mossa: risposta data (null se non si può ancora sapere, -1 se è scaduto il tempo), punti, millisecondi. */
export type Mossa = [scelta: number | null, punti: number, ms: number | null]

/** La sfida vista da chi chiede, come la descrive `privato.vista` in supabase/schema.sql. */
export interface Stato {
  id: string
  corso: string
  modo: 'caso' | 'nome' | 'link'
  capitoli: number[]
  stato: 'invito' | 'aperta' | 'finita' | 'scaduta' | 'rifiutata'
  quante: number
  secondi: number
  mia: boolean // l'ha lanciata chi guarda
  scade: string
  domande: string[] | null // solo dopo aver cominciato
  esito: 'vinta' | 'persa' | 'pari' | null
  variazione: number | null
  io: { nome: string; iniziato: boolean; finito: boolean; aperta_ms: number | null; mosse: Mossa[] }
  altro: { nome: string | null; c_e: boolean; iniziato: boolean; finito: boolean; fatte: number; mosse: Mossa[] }
}

export interface Riassunto {
  id: string
  corso: string
  modo: Stato['modo']
  stato: 'aperta' | 'finita' | 'scaduta'
  capitoli: number[]
  mia: boolean
  creata: string
  scade: string
  chiusa: string | null
  altro: string | null
  iniziato: boolean
  finito: boolean
  suo_iniziato: boolean
  suo_finito: boolean
  miei: number | null
  suoi: number | null
  esito: Stato['esito']
}
export interface Punteggio {
  punti: number
  giocate: number
  vinte: number
  pari: number
}
export interface Mie {
  in_classifica: boolean
  riceve_inviti: boolean
  punti: Record<string, Punteggio>
  sfide: Riassunto[]
}
export interface Classifica {
  primi: { nome: string; punti: number; giocate: number; vinte: number; io: boolean }[]
  posto: number
}

export const crea = (materia: string, tipo: Stato['modo'], avversario?: string, argomenti: number[] = []) => chiama<string>('sfida_crea', { materia, tipo, argomenti, ...(avversario ? { avversario } : {}) })
export const apri = (quale: string, parti = false) => chiama<Stato>('sfida_apri', { quale, parti })
export const rispondi = (quale: string, numero: number, risposta: number) => chiama<Stato>('sfida_rispondi', { quale, numero, risposta })
export const lascia = (quale: string) => chiama<boolean>('sfida_lascia', { quale })
export const mie = () => chiama<Mie>('sfide_mie')
export const classifica = (materia: string) => chiama<Classifica>('sfide_classifica', { materia })
export const preferenze = (inClassifica: boolean, inviti: boolean) => chiama<null>('sfide_preferenze', { classifica: inClassifica, inviti })

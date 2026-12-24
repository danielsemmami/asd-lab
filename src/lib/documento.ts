import { CORSI, PRIMO } from '../corsi/indice'
import { caricaProgressi, chiaveProgressi, emptyProgress, type Progress } from './progress'
import { daSalvare, merge, ripulisci, uguali } from './unione'

/*
  Nel database ogni account ha un documento solo. I dati di Algoritmi stanno in
  cima, com'è sempre stato da quando era l'unico corso, e quelli degli altri corsi
  sotto `corsi`. Un corso che questa versione dell'app non conosce ancora (l'altro
  dispositivo è più aggiornato) viene riportato così com'è, senza perderlo.
*/
export type Tutti = Record<string, Progress>
const oggetto = (x: unknown): x is Record<string, unknown> => !!x && typeof x === 'object' && !Array.isArray(x)

export function dalDocumento(raw: unknown): Tutti {
  const out: Tutti = {}
  if (!oggetto(raw)) return out
  out[PRIMO] = ripulisci(raw, emptyProgress)
  const altri = oggetto(raw.corsi) ? raw.corsi : {}
  for (const c of CORSI) if (c.id !== PRIMO && Object.hasOwn(altri, c.id)) out[c.id] = ripulisci(altri[c.id], emptyProgress)
  return out
}

export function nelDocumento(tutti: Tutti, vecchio: unknown): Record<string, unknown> {
  const prima = oggetto(vecchio) && oggetto(vecchio.corsi) ? vecchio.corsi : {}
  const corsi: Record<string, unknown> = {}
  for (const [k, v] of Object.entries(prima)) if (!CORSI.some((c) => c.id === k)) corsi[k] = v
  for (const c of CORSI) {
    const p = tutti[c.id]
    if (c.id !== PRIMO && p && !uguali(daSalvare(p), daSalvare(emptyProgress))) corsi[c.id] = daSalvare(p)
  }
  return { ...daSalvare(tutti[PRIMO] ?? emptyProgress), ...(Object.keys(corsi).length > 0 && { corsi }) }
}

export const unisciTutti = (a: Tutti, b: Tutti): Tutti => Object.fromEntries(CORSI.map((c) => [c.id, a[c.id] && b[c.id] ? merge(a[c.id], b[c.id]) : (a[c.id] ?? b[c.id] ?? emptyProgress)]))

/** Le copie sul dispositivo, corso per corso. */
export const copieLocali = (conto: string): Tutti => Object.fromEntries(CORSI.map((c) => [c.id, caricaProgressi(conto, c.id)]))
export function scriviLocale(conto: string, corso: string, p: Progress) {
  try {
    localStorage.setItem(chiaveProgressi(conto, corso), JSON.stringify(p))
  } catch {
    /* spazio pieno o memoria disattivata */
  }
}
/** Dove sta sul dispositivo la prova d'esame lasciata a metà. */
export const chiaveProva = (conto: string, corso: string) => `mathsterclass:prova:${corso}:${conto}`
export const cancellaLocali = (conto: string) =>
  CORSI.forEach((c) => {
    localStorage.removeItem(chiaveProgressi(conto, c.id))
    localStorage.removeItem(chiaveProva(conto, c.id))
  })

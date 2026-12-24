import { perCorso } from '../corsi/attivo'
import { dayKey, type Carta, type Progress } from './progress'

/*
  Carte da ripassare con le scatole di Leitner: ogni volta che la sai la carta
  passa alla scatola dopo e torna più tardi, se la sbagli ricomincia da capo.
*/
export interface Card {
  id: string // `capitolo:indice`
  ch: number
  front: string
  back: string
}
export const carteDelCorso = perCorso<Card[]>((c) => Object.values(c.lessons).flatMap((l) => l.cards.map(([front, back], i) => ({ id: `${l.n}:${i}`, ch: l.n, front, back }))))

export const WAIT = [0, 1, 3, 7, 16, 35] // giorni di attesa per scatola
export const KNOWN = 3 // da questa scatola in poi la carta è imparata

export function addDays(day: string, n: number): string {
  const d = new Date(`${day}T12:00:00Z`)
  d.setUTCDate(d.getUTCDate() + n)
  return d.toISOString().slice(0, 10)
}
export const daysBetween = (a: string, b: string) => Math.round((Date.parse(`${b}T12:00:00Z`) - Date.parse(`${a}T12:00:00Z`)) / 86400000)

export type Grade = 0 | 1 | 2 // non la sapevo, così così, la sapevo
export function grade(prev: Carta | undefined, g: Grade, day: string, exam = ''): Carta {
  const b = g === 0 ? 0 : g === 1 ? Math.max(1, Math.min(prev?.b ?? 0, 2)) : Math.min(5, (prev?.b ?? 0) + 1)
  let due = addDays(day, g === 1 ? 1 : WAIT[b])
  // con un esame in vista nessuna carta torna dopo: al più tardi il giorno prima
  if (exam && daysBetween(day, exam) > 1 && due >= exam) due = addDays(exam, -1)
  return { b, due, t: day }
}

const deck = (ch?: number) => (ch ? carteDelCorso().filter((c) => c.ch === ch) : carteDelCorso())
export const dueCards = (p: Progress, day: string, ch?: number) => deck(ch).filter((c) => p.carte[c.id] && p.carte[c.id].due <= day)
export const newCards = (p: Progress, ch?: number) => deck(ch).filter((c) => !p.carte[c.id])

/** Capitoli già cominciati: le carte nuove arrivano da lì. */
export const startedChapters = (p: Progress) => new Set(Object.keys(p.lette).map((k) => Number(k.split(':')[0])))

export const NEW_PER_SESSION = 8
/** Una seduta: prima quelle scadute, poi qualche carta nuova. */
export function session(p: Progress, day: string, ch?: number): Card[] {
  const due = dueCards(p, day, ch).sort((a, b) => p.carte[a.id].b - p.carte[b.id].b)
  if (ch) {
    const list = [...due, ...newCards(p, ch)]
    return list.length ? list : deck(ch) // tutto a posto: ripasso libero
  }
  const st = startedChapters(p)
  const fresh = newCards(p)
  const first = fresh.filter((c) => st.has(c.ch))
  return [...due, ...(first.length ? first : fresh).slice(0, NEW_PER_SESSION)]
}
export const known = (p: Progress, ch?: number) => deck(ch).filter((c) => (p.carte[c.id]?.b ?? 0) >= KNOWN).length

/* Le domande a scelta multipla usano le stesse scatole, con una chiave che comincia per "q:". */
export const chiaveQ = (id: string) => `q:${id}`
export const eQuesito = (k: string) => k.startsWith('q:')
/** Da passare a `patch`: segna una o più domande come sapute o sbagliate. */
export const segnaQuesiti = (esiti: [id: string, ok: boolean][]) => (p: Progress): Partial<Progress> => ({
  carte: { ...p.carte, ...Object.fromEntries(esiti.map(([id, ok]) => [chiaveQ(id), grade(p.carte[chiaveQ(id)], ok ? 2 : 0, dayKey(), p.esame)])) },
})

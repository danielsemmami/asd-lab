import { algorithms, chapters } from '../content/chapters'
import { MYSTERIES } from '../content/mystery'
import { generators, gensForChapter } from '../exercises'
import type { Exercise, Generator } from '../exercises/types'
import { hashStr } from './daily'
import type { Progress } from './progress'
import { dayKey } from './progress'
import { makeRng } from './rng'
import type { Rng } from './types'

export interface Q {
  gen: Generator
  ex: Exercise
}

/* ------------------------------------------------------------- catalogo */
export type FormatId = 'settimana' | 'mistero' | 'bug' | 'pezzi' | 'pila' | 'fantasma' | 'lampo' | 'indovina' | 'verofalso' | 'tombola' | 'duello' | 'scala' | 'dimostra'

export interface Format {
  id: FormatId
  name: string
  desc: string
  minutes: 2 | 5 | 15
  ink: string
  on: string // testo sopra l'inchiostro
  to: string
  unit: [string, string] // unità del record, singolare e plurale
}

export const FORMATS: Format[] = [
  { id: 'duello', name: 'Testa a testa', desc: 'Si gioca in due sullo stesso telefono, uno di fronte all’altro. Il punto va a chi risponde giusto per primo.', minutes: 5, ink: '#ff3d9a', on: '#1d1b4b', to: '/arena/duello', unit: ['partita', 'partite'] },
  { id: 'tombola', name: 'Tombola dei costi', desc: 'Il banco chiama un’operazione e tu segni quanto costa, se ce l’hai sulla cartella. Si vince con ambo, terna, quaterna e tombola.', minutes: 5, ink: '#ffd60a', on: '#1d1b4b', to: '/arena/tombola', unit: ['punto', 'punti'] },
  { id: 'bug', name: 'Caccia al bug', desc: 'C’è un errore in una riga dello pseudocodice. Devi trovarla e scegliere come correggerla.', minutes: 5, ink: '#dc2434', on: '#fff', to: '/arena/bug', unit: ['punto', 'punti'] },
  { id: 'pila', name: 'La pila', desc: 'Se rispondi giusto la pila cresce, se sbagli perdi tre fogli. La partita finisce quando non ne resta nessuno.', minutes: 15, ink: '#7445e8', on: '#fff', to: '/arena/pila', unit: ['foglio', 'fogli'] },
  { id: 'pezzi', name: 'Codice a pezzi', desc: 'Le righe di un algoritmo sono mescolate e vanno rimesse in ordine. Nei livelli più difficili ce n’è qualcuna sbagliata, da lasciare fuori.', minutes: 5, ink: '#0a6fd6', on: '#fff', to: '/arena/pezzi', unit: ['risolto', 'risolti'] },
  { id: 'scala', name: 'Scala di crescita', desc: 'Metti le funzioni in ordine, da quella che cresce più piano a quella che cresce più in fretta. Alcune crescono allo stesso modo e vanno sullo stesso gradino.', minutes: 5, ink: '#00a35c', on: '#1d1b4b', to: '/arena/scala', unit: ['funzione', 'funzioni'] },
  { id: 'dimostra', name: 'Dimostrazioni a pezzi', desc: 'I passi di una dimostrazione sono mescolati e qualcuno è falso. Trova quelli buoni e mettili in ordine.', minutes: 5, ink: '#ff6a2b', on: '#1d1b4b', to: '/arena/dimostra', unit: ['dimostrazione', 'dimostrazioni'] },
  { id: 'fantasma', name: 'Contro il fantasma', desc: 'Fai otto esercizi e provi a battere il tuo tempo migliore. Ogni errore costa 15 secondi.', minutes: 5, ink: '#009aa1', on: '#fff', to: '/arena/fantasma', unit: ['vittoria', 'vittorie'] },
  { id: 'lampo', name: 'Complessità lampo', desc: 'Hai un minuto per dire quanto costano più algoritmi che puoi. Le risposte giuste di fila valgono di più.', minutes: 2, ink: '#ff3d9a', on: '#1d1b4b', to: '/giochi/lampo', unit: ['punto', 'punti'] },
  { id: 'mistero', name: 'Algoritmo misterioso', desc: 'Ci sono cinque indizi per capire di che algoritmo si parla, e ogni indizio che scopri ti costa un punto.', minutes: 2, ink: '#1d1b4b', on: '#fff', to: '/arena/mistero', unit: ['punto', 'punti'] },
  { id: 'indovina', name: 'Indovina l’ordinamento', desc: 'Vedi delle barre che si ordinano e devi capire quale algoritmo le sta spostando.', minutes: 2, ink: '#ff6a2b', on: '#1d1b4b', to: '/giochi/indovina', unit: ['punto', 'punti'] },
  { id: 'verofalso', name: 'Vero o falso a raffica', desc: 'Hai 45 secondi. Trascina a destra le frasi vere e a sinistra quelle false.', minutes: 2, ink: '#00a35c', on: '#1d1b4b', to: '/giochi/verofalso', unit: ['punto', 'punti'] },
]
export const formatById = Object.fromEntries(FORMATS.map((f) => [f.id, f])) as Record<FormatId, Format>

/* ------------------------------------------------- estrazione esercizi */
/** `n` esercizi da un insieme di generatori, senza ripetere un tipo finché si può. */
export function drawSet(r: Rng, pool: Generator[], n: number): Q[] {
  const out: Q[] = []
  let bag: Generator[] = []
  while (out.length < n) {
    if (!bag.length) bag = r.shuffle(pool)
    const gen = bag.pop()!
    out.push({ gen, ex: gen.gen(r) })
  }
  return out
}

/* ------------------------------------------------- sfida della settimana */
export interface WeekTheme {
  id: string
  name: string
  desc: string
  chapters: number[]
  ink: string
  on: string
  minutes: number
  lives: number
  level?: number // difficoltà minima
}

export const WEEK_THEMES: WeekTheme[] = [
  { id: 'alberi', name: 'Settimana degli alberi', desc: 'Inserimenti, rotazioni e cancellazioni su BST, AVL e heap.', chapters: [5, 6, 8], ink: '#7445e8', on: '#fff', minutes: 20, lives: 3 },
  { id: 'grafi', name: 'Settimana dei grafi', desc: 'Visite, alberi ricoprenti e cammini minimi.', chapters: [11, 12, 13, 14], ink: '#00a35c', on: '#1d1b4b', minutes: 25, lives: 3 },
  { id: 'costi', name: 'Settimana dei costi', desc: 'Notazione asintotica e ricorrenze, con poco tempo.', chapters: [1, 2], ink: '#ff3d9a', on: '#1d1b4b', minutes: 12, lives: 3 },
  { id: 'ordine', name: 'Settimana degli ordinamenti', desc: 'Array da ordinare a mano, pivot, stabilità e qualche domanda sugli heap.', chapters: [3, 8], ink: '#ff6a2b', on: '#1d1b4b', minutes: 18, lives: 3 },
  { id: 'chiavi', name: 'Settimana delle chiavi', desc: 'Dizionari, tabelle hash e insiemi disgiunti.', chapters: [4, 7, 9], ink: '#0a6fd6', on: '#fff', minutes: 18, lives: 3 },
  { id: 'tecniche', name: 'Settimana delle tecniche', desc: 'Greedy, divide-et-impera e tabelle di programmazione dinamica.', chapters: [2, 10], ink: '#009aa1', on: '#fff', minutes: 25, lives: 3 },
  { id: 'dura', name: 'Settimana senza sconti', desc: 'Esercizi difficili da tutti i capitoli, con un solo errore ammesso.', chapters: chapters.map((c) => c.n), ink: '#dc2434', on: '#fff', minutes: 30, lives: 2, level: 3 },
]
export const WEEK_COUNT = 10

/** Lunedì della settimana che contiene `d` (YYYY-MM-DD): fa da chiave. */
export function weekKey(d = new Date()): string {
  const x = new Date(d.getFullYear(), d.getMonth(), d.getDate())
  x.setDate(x.getDate() - ((x.getDay() + 6) % 7))
  return dayKey(x)
}
export function daysLeftInWeek(d = new Date()) {
  return 7 - ((d.getDay() + 6) % 7)
}
export function weekTheme(key = weekKey()): WeekTheme {
  // giorni dall'epoca (UTC, quindi insensibile all'ora legale) / 7: i temi si alternano tutti
  const n = Math.floor(Date.parse(`${key}T00:00:00Z`) / 86400000 / 7)
  return WEEK_THEMES[((n % WEEK_THEMES.length) + WEEK_THEMES.length) % WEEK_THEMES.length]
}
export function weekSet(key = weekKey()): Q[] {
  const t = weekTheme(key)
  const pool = generators.filter((g) => t.chapters.includes(g.chapter) && g.level >= (t.level ?? 1))
  return drawSet(makeRng(hashStr(`settimana-${key}`)), pool, WEEK_COUNT)
}

/* -------------------------------------------------- algoritmo misterioso */
export function dailyMystery(day = dayKey()) {
  return makeRng(hashStr(`mistero-${day}`)).pick(MYSTERIES)
}
export const mysteryKey = (day = dayKey()) => `mistero:${day}` // flag: punti + 1 (1 = non indovinato)

/* ------------------------------------------------------ prove e libretto */
export const PROVA_COUNT = 6
export const PROVA_MINUTES = 15
export const provaSet = (ch: number, r: Rng = makeRng()): Q[] => drawSet(r, gensForChapter(ch), PROVA_COUNT)

/** Voto in trentesimi; la lode vuole tutto giusto entro metà del tempo. */
export function provaVoto(okCount: number, secondsLeft: number): { v: number; lode: boolean } {
  const v = Math.round((okCount / PROVA_COUNT) * 30)
  return { v, lode: okCount === PROVA_COUNT && secondsLeft >= (PROVA_MINUTES * 60) / 2 }
}
export function librettoStats(p: Progress) {
  const votes = Object.values(p.libretto)
  const n = votes.length
  const avg = n ? votes.reduce((s, x) => s + x.v, 0) / n : 0
  return { n, avg, lodi: votes.filter((x) => x.lode).length, base: Math.round((avg * 110) / 30) }
}

/* ------------------------------------------------------ missioni del giorno */
export interface Mission {
  id: string
  text: string
  goal: number
  value: number
  to: string
  xp: number
}

type MissionDef = Omit<Mission, 'value'> & { get: (p: Progress, day: string) => number }

export function dailyMissions(p: Progress, day = dayKey()): Mission[] {
  const r = makeRng(hashStr(`missioni-${day}`))
  const c = r.pick(chapters)
  const a = r.pick(algorithms.filter((x) => x.important))
  const f = r.pick(FORMATS.filter((x) => x.id !== 'mistero' && x.id !== 'duello'))
  const t = (q: Progress) => (q.today.day === day ? q.today : null)
  const goalOk = r.pick([8, 10, 12])
  const goalCombo = r.pick([4, 5, 6])
  const slots: MissionDef[][] = [
    [{ id: `cap${c.n}`, text: `Tre esercizi giusti di ${c.short}`, goal: 3, to: `/esercizi?cap=${c.n}`, xp: 40, get: (q) => t(q)?.ch[c.n] ?? 0 }],
    [
      { id: 'ok', text: `${goalOk} risposte giuste in tutto`, goal: goalOk, to: '/esercizi', xp: 40, get: (q) => t(q)?.ok ?? 0 },
      { id: 'carte', text: 'Dieci carte ripassate', goal: 10, to: '/carte', xp: 40, get: (q) => t(q)?.games.carta ?? 0 },
      { id: 'combo', text: `Una serie di ${goalCombo} giuste di fila`, goal: goalCombo, to: '/esercizi', xp: 50, get: (q) => t(q)?.combo ?? 0 },
      { id: 'mosse', text: `Cinque mosse giuste in "Prova tu", per esempio con ${a.name}`, goal: 5, to: `/algoritmo/${a.id}?vista=prova`, xp: 40, get: (q) => t(q)?.moves ?? 0 },
    ],
    [
      { id: `gioco:${f.id}`, text: `Una partita a ${f.name}`, goal: 1, to: f.to, xp: 30, get: (q) => t(q)?.games[f.id] ?? 0 },
      { id: 'leggi', text: 'Due sezioni di teoria lette', goal: 2, to: `/studia/${c.n}`, xp: 30, get: (q) => t(q)?.games.lettura ?? 0 },
      { id: 'prova', text: 'Una prova del libretto, anche se rifiuti il voto', goal: 1, to: '/libretto', xp: 50, get: (q) => t(q)?.games.prova ?? 0 },
      { id: 'mistero', text: 'L’algoritmo misterioso di oggi', goal: 1, to: '/arena/mistero', xp: 30, get: (q, d) => ((q.flags[mysteryKey(d)] ?? 0) > 1 ? 1 : 0) },
    ],
  ]
  return slots.map((s) => {
    const { get, ...m } = r.pick(s)
    return { ...m, value: Math.min(m.goal, get(p, day)) }
  })
}
export const missionKey = (day: string, id: string) => `missione:${day}:${id}`

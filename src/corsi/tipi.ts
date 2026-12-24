import type { ComponentType } from 'react'
import type { LucideIcon } from 'lucide-react'
import type { Exercise, Generator } from '../exercises/types'
import type { Lesson } from '../lesson/tipi'
import type { Format, WeekTheme } from '../lib/arena'
import type { Progress } from '../lib/progress'
import type { Algorithm, Rng } from '../lib/types'
import type { Scritto } from '../scritto/tipi'

/*
  Un corso è un insieme di contenuti (capitoli, lezioni, esercizi, giochi) più il
  suo aspetto. Il motore dell'app non sa quale corso sta mostrando: legge tutto da
  qui. Per aggiungerne uno si scrive una cartella accanto alle altre e una riga in
  `indice.ts`.
*/
export interface Chapter {
  n: number
  title: string
  short: string
  hook: string // perché ti serve
  tool?: string
}

/** Colori di un capitolo. */
export interface Tinta {
  ink: string // pieno
  ink2: string // d'accompagnamento
  soft: string // fondo appena colorato
}

/** Affermazione per "vero o falso": [capitolo, testo, vera?, perché]. */
export type Fact = [number, string, boolean, string]

/** Domanda a scelta multipla con una sola risposta giusta. L'id non cambia mai: è la stessa nel database delle sfide. */
export interface Quesito {
  id: string
  ch: number
  q: string
  o: string[]
  ok: number
  why: string
  da?: string // da dove viene, per esempio "giugno 2024"
  nota?: string // quando la risposta ufficiale è discussa
}

export interface Bug {
  algo: string
  ok: string
  ko: string
  alt: [string, string]
  why: string
}
export interface Mystery {
  algo: string
  clues: [string, string, string, string, string]
}
/** Righe consecutive che si possono scambiare senza cambiare il risultato. */
export interface Free {
  lines: string[]
  before?: [number, number][]
}
export interface Puzzle {
  id: string
  algo: string
  fn: string
  name: string
  level: 1 | 2 | 3
  free?: Free[]
}
export interface Proof {
  id: string
  ch: number
  title: string
  t: string // enunciato
  steps: string[]
  free: number[][] // gruppi di passi consecutivi in ordine libero
  fakes: [string, string][] // [passo falso, perché è falso]
}

export interface Achievement {
  id: string
  title: string
  desc: string
  icon: string // nome icona lucide
  goal: number
  got: (p: Progress, streak: number) => number // si sblocca quando arriva a goal
}

/** Domanda da rispondere in pochi secondi, per il testa a testa. */
export interface DomandaLampo {
  id: string
  q: string
  math: boolean // il testo usa $…$
  opts: string[] // TeX se math, altrimenti testo
  ok: number
  why: string
}

export type Q = { gen: Generator; ex: Exercise }

export interface VoceMenu {
  to: string
  nome: string
  icona: LucideIcon
  tinta: string
  extra?: string // altre parole con cui trovarla nella ricerca
}

export interface FormatoEsame {
  titolo?: string
  quante: number
  minuti: number
  scelteQuante: number[]
  scelteMinuti: number[]
  intro: string
  /** Prove già composte, sempre uguali. */
  compiti?: { id: string; nome: string; nota: string; domande: () => Q[] }[]
  componi: (r: Rng, quante: number, capitoli: number[]) => Q[]
}

/** Quello che serve per elencare un corso senza caricarne i contenuti. */
export interface SchedaCorso {
  id: string // anche il primo pezzo dell'indirizzo, #/asd/…
  nome: string
  breve: string
  descrizione: string
  capitoli: number
  colori: { fondo: string; segno: string; testo: string }
  figura: ComponentType<{ className?: string }>
}

export interface Corso {
  scheda: SchedaCorso
  chapters: Chapter[]
  algorithms: Algorithm[]
  generators: Generator[]
  lessons: Record<number, Lesson>
  facts: Fact[]
  quesiti: Quesito[]
  edges: [number, number][] // a → b: per il capitolo b serve il capitolo a
  tinte: Record<number, Tinta>
  bugs: Bug[]
  puzzles: Puzzle[]
  proofs: Proof[]
  mysteries: Mystery[]
  formati: Format[]
  settimane: WeekTheme[]
  /** Gruppi di capitoli, per i giochi in cui si sceglie un argomento. */
  aree: { id: string; nome: string; ch: number[] }[]
  traguardi: Achievement[]
  esame: FormatoEsame
  /** Gli esercizi del compito scritto, per i corsi in cui la prova si svolge su carta. */
  scritto?: Scritto
  /** Una domanda veloce propria del corso, sui capitoli dati (tutti se non ce ne sono). */
  lampo: (r: Rng, capitoli: number[], usate: Set<string>) => DomandaLampo | null
  /** Nei testi le formule stanno tra $…$ ('dollari') oppure sono scritte in chiaro e vengono riconosciute ('chiaro'). */
  testi: 'dollari' | 'chiaro'
  /** Come sono scritti gli algoritmi: rientro in spazi e parola che apre una funzione. */
  codice: { rientro: number; apre: string; python?: boolean }
  parole: { algoritmo: string; algoritmi: string; Algoritmi: string } // "metodo", "metodi"…
  laboratori: { id: string; nome: string; ch: number[]; label?: Record<number, string> }[]
  menu: VoceMenu[] // pagine proprie del corso
  principale: VoceMenu // il bottone in cima al menu
  /** Altre cose da trovare con la ricerca. */
  altreVoci: { nome: string; tipo: string; to: string; extra?: string }[]
  figure: Record<string, ComponentType>
  giochi: Record<string, { el: ComponentType; wide?: boolean }>
  rotte: { path: string; el: ComponentType }[]
  Home: ComponentType
  Copertina: ComponentType<{ n: number; basso?: boolean; className?: string }>
  ArteFormato: ComponentType<{ id: string; play?: boolean }>
  Anteprima: ComponentType<{ id: string }>
  /** Per modificare i dati di un algoritmo con le mani, al posto dei campi di testo. */
  Dati?: ComponentType<{ algo: Algorithm; input: Record<string, unknown>; cambia: (i: Record<string, unknown>) => void }>
  Gioco?: { di: (algo: string) => { id: string; c: string } | null | undefined; El: ComponentType<{ id: string }> }
}

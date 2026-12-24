import type { Rng, View } from '../lib/types'

/*
  Un esercizio da compito scritto, svolto un passo alla volta. Il testo è quello che
  si troverebbe sul foglio, i passi sono i punti che una soluzione deve contenere.
*/
export interface Nodo {
  k: number | string
  s?: Nodo
  d?: Nodo
}
interface Base {
  t: string // la richiesta
  punti: number
  aiuto?: string
  perche: string // perché la risposta è quella
}
export interface RigaCelle {
  nome: string
  ok: string[]
  dati?: boolean[] // celle già scritte
}
export type Passo = Base &
  (
    | { k: 'scelta'; opz: string[]; ok: number }
    | { k: 'molte'; opz: string[]; ok: number[] }
    | { k: 'numero'; ok: number }
    | { k: 'fila'; ok: (string | number)[]; insieme?: boolean; segnaposto?: string } // valori in ordine, o in un ordine qualsiasi
    | { k: 'celle'; righe: RigaCelle[]; colonne?: string[]; angolo?: string; tasti?: string[]; opz?: string[]; allaLettera?: boolean } // tabella da riempire
    | { k: 'liste'; ok: string[][] } // le liste di una tabella con concatenamento
    | { k: 'albero'; ok: Nodo; chiavi: (number | string)[]; parti?: Nodo; inOrdine?: boolean; ruota?: boolean; visite?: { pre: (number | string)[]; post: (number | string)[] }; ricerca?: boolean }
    | { k: 'codice'; righe: string[]; buchi: Buco[] } // [[0]] segna il primo buco
    | { k: 'ricorrenza'; nome: string; ok: [a: string, argomento: string, resto: string]; argomenti: string[]; resti: string[] }
  )
export interface Buco {
  opz: string[]
  ok: number
}
export type Tipo = 1 | 2 | 3 | 4

export interface Svolgimento {
  titolo: string
  testo: string // la consegna
  codice?: string[]
  figura?: View
  passi: Passo[]
  soluzione: string // lo svolgimento completo, come andrebbe scritto
}
export interface Famiglia {
  id: string
  tipo: Tipo
  nome: string
  cap: number[] // capitoli da sapere, il primo è quello principale
  algo?: string
  varianti: ((r: Rng) => Svolgimento)[]
}
export interface TipoEsercizio {
  n: Tipo
  nome: string
  descrizione: string
  minuti: number
  controlla: string[] // quello che chi corregge cerca, per chi svolge su carta
}
export interface ProvaPronta {
  id: string
  nome: string
  nota: string
  schema: [string, string, string, string] // «famiglia:variante» per ognuno dei quattro esercizi
}
export interface Scritto {
  tipi: TipoEsercizio[]
  famiglie: Famiglia[]
  prove: ProvaPronta[]
  minuti: number
}

export type Risposta = string | string[] | string[][] | Nodo | null | undefined
export interface Esito {
  quota: number // da 0 a 1
  segni?: boolean[] | (boolean | null)[][] // pezzo per pezzo, null dove non c'era niente da scrivere
}

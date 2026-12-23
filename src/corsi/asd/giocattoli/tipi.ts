import type { Umore } from '../../../components/Guida'

export interface Partita {
  seme: number
  /** Cresce di uno ogni volta che si chiede un consiglio. */
  aiuto: number
  dici: (testo: string, umore?: Umore) => void
  /** Partita perfetta, non si poteva fare meglio. */
  vinto: (testo: string) => void
  /** Partita finita, ma c'era un modo migliore. */
  finito: (testo: string) => void
}

export type GiocoId = 'fila' | 'porte' | 'strada' | 'dischi' | 'zaino' | 'albero' | 'ponti' | 'gocce' | 'resto' | 'tratto'

export interface Gioco {
  id: GiocoId
  nome: string
  corto: string
  /** Cosa si deve fare, in una riga. */
  invito: string
  /** L'algoritmo che lo risolve sempre. */
  algo: string
  /** Colore della scena. */
  c: string
}

export const GIOCHI: Gioco[] = [
  { id: 'fila', nome: 'Metti in ordine', corto: 'Ordine', invito: 'Metti le colonne dalla più bassa alla più alta con meno scambi che puoi. Trascinane una sopra un’altra.', algo: 'selection-sort', c: '#a9d2ec' },
  { id: 'porte', nome: 'Dietro quale porta', corto: 'Porte', invito: 'I numeri dietro le porte crescono da sinistra a destra. Trova quello giusto aprendone meno che puoi.', algo: 'binary-search', c: '#f6d1ae' },
  { id: 'strada', nome: 'La strada più corta', corto: 'Percorso', invito: 'Porta il pacchetto da A a H nel minor tempo. Tocca il nodo dove andare, i numeri sono millisecondi.', algo: 'dijkstra', c: '#c2e3bd' },
  { id: 'dischi', nome: 'La torre da spostare', corto: 'Torre', invito: 'Porta tutta la torre sull’ultimo palo. Si muove un disco alla volta e uno grande non sta mai sopra uno piccolo.', algo: 'hanoi', c: '#d6cff2' },
  { id: 'zaino', nome: 'Cosa metto nello zaino', corto: 'Zaino', invito: 'Riempi lo zaino senza superare il peso. Vince chi porta via più valore.', algo: 'knapsack', c: '#f7dd95' },
  { id: 'albero', nome: 'Un posto per ogni numero', corto: 'Albero', invito: 'I numeri più piccoli vanno a sinistra, i più grandi a destra. Tocca il punto dove inserire il nuovo nodo.', algo: 'bst-insert', c: '#d1e5f4' },
  { id: 'ponti', nome: 'Una rete per tutti', corto: 'Rete', invito: 'Collega tutte le città con il cavo spendendo il meno possibile. Tocca un tratto per posarlo e toccalo ancora per toglierlo.', algo: 'kruskal', c: '#a9d2ec' },
  { id: 'gocce', nome: 'Unisci le gocce', corto: 'Gocce', invito: 'Unisci le gocce due alla volta finché ne resta una. Ogni unione costa quanto pesa la goccia che nasce.', algo: 'huffman', c: '#f5c9d3' },
  { id: 'resto', nome: 'Dammi il resto', corto: 'Resto', invito: 'Dai il resto giusto usando meno pezzi che puoi.', algo: 'resto', c: '#b1e0da' },
  { id: 'tratto', nome: 'Il tratto più ricco', corto: 'Tratto', invito: 'Trascina il dito su numeri vicini e trova il gruppo che insieme dà la somma più alta.', algo: 'max-subarray', c: '#f7dd95' },
]
export const giocoById = Object.fromEntries(GIOCHI.map((g) => [g.id, g])) as Record<GiocoId, Gioco>
/** Il giochino che insegna un algoritmo, se c'è. Più algoritmi possono condividere lo stesso. */
const PARENTI: Record<string, GiocoId> = { 'insertion-sort': 'fila', prim: 'ponti', 'bst-search': 'albero', imbianchino: 'resto' }
export const giocoDi = (algo: string): Gioco | undefined => GIOCHI.find((g) => g.algo === algo) ?? giocoById[PARENTI[algo]]
export const chiaveGioco = (id: GiocoId) => `gioco:${id}`

/** Sul telefono alcune scene cambiano forma per restare grandi. */
export const stretto = () => typeof window !== 'undefined' && window.matchMedia('(max-width: 640px)').matches

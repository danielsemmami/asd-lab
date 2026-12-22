import type { Umore } from '../components/Paperella'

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

export type GiocoId = 'papere' | 'porte' | 'strada' | 'dischi' | 'zaino' | 'albero' | 'ponti' | 'gocce' | 'resto' | 'tratto'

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
  { id: 'papere', nome: 'Papere in fila', corto: 'Papere', invito: 'Mettile in fila dalla più piccola alla più grande. Trascinane una sopra un’altra e si scambiano di posto.', algo: 'selection-sort', c: '#8fd3f4' },
  { id: 'porte', nome: 'Dietro quale porta', corto: 'Porte', invito: 'I numeri dietro le porte crescono da sinistra a destra. Trova quello giusto aprendone meno che puoi.', algo: 'binary-search', c: '#ffc795' },
  { id: 'strada', nome: 'La strada più corta', corto: 'Strada', invito: 'Porta la papera da casa allo stagno. Tocca il posto dove andare, i numeri sono i minuti di cammino.', algo: 'dijkstra', c: '#b3e79c' },
  { id: 'dischi', nome: 'La torre da spostare', corto: 'Torre', invito: 'Porta tutta la torre sull’ultimo palo. Si muove un disco alla volta e uno grande non sta mai sopra uno piccolo.', algo: 'hanoi', c: '#d6c8fc' },
  { id: 'zaino', nome: 'Cosa metto nello zaino', corto: 'Zaino', invito: 'Riempi lo zaino senza superare il peso. Vince chi porta via più valore.', algo: 'knapsack', c: '#ffdf80' },
  { id: 'albero', nome: 'Un ramo per ogni mela', corto: 'Albero', invito: 'I numeri più piccoli vanno a sinistra, i più grandi a destra. Tocca il punto dove appendere la mela.', algo: 'bst-insert', c: '#bfe6fa' },
  { id: 'ponti', nome: 'Un ponte tra le isole', corto: 'Ponti', invito: 'Collega tutte le isole spendendo il meno possibile. Tocca un ponte per costruirlo e toccalo ancora per toglierlo.', algo: 'kruskal', c: '#79c8ec' },
  { id: 'gocce', nome: 'Unisci le gocce', corto: 'Gocce', invito: 'Unisci le gocce due alla volta finché ne resta una. Ogni unione costa quanto pesa la goccia che nasce.', algo: 'huffman', c: '#ffb8ca' },
  { id: 'resto', nome: 'Dammi il resto', corto: 'Resto', invito: 'Dai il resto giusto usando meno pezzi che puoi.', algo: 'resto', c: '#9be6da' },
  { id: 'tratto', nome: 'Il tratto più ricco', corto: 'Tratto', invito: 'Trascina il dito su numeri vicini e trova il gruppo che insieme dà la somma più alta.', algo: 'max-subarray', c: '#ffdf80' },
]
export const giocoById = Object.fromEntries(GIOCHI.map((g) => [g.id, g])) as Record<GiocoId, Gioco>
/** Il giochino che insegna un algoritmo, se c'è. Più algoritmi possono condividere lo stesso. */
const PARENTI: Record<string, GiocoId> = { 'insertion-sort': 'papere', prim: 'ponti', 'bst-search': 'albero', imbianchino: 'resto' }
export const giocoDi = (algo: string): Gioco | undefined => GIOCHI.find((g) => g.algo === algo) ?? giocoById[PARENTI[algo]]
export const chiaveGioco = (id: GiocoId) => `gioco:${id}`

/** Sul telefono alcune scene cambiano forma per restare grandi. */
export const stretto = () => typeof window !== 'undefined' && window.matchMedia('(max-width: 640px)').matches

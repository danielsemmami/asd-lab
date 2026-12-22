import type { Algorithm } from '../lib/types'
import { binarySearch, sortingAlgorithms } from '../algorithms/sorting'
import { structureAlgorithms } from '../algorithms/structures'
import { treeAlgorithms } from '../algorithms/trees'
import { hashAlgorithms } from '../algorithms/hash'
import { heapAlgorithms } from '../algorithms/heap'
import { ufAlgorithms } from '../algorithms/unionfind'
import { techniqueAlgorithms } from '../algorithms/techniques'
import { graphAlgorithms } from '../algorithms/graphs'

export const algorithms: Algorithm[] = [binarySearch, ...sortingAlgorithms, ...structureAlgorithms, ...treeAlgorithms, ...hashAlgorithms, ...heapAlgorithms, ...ufAlgorithms, ...techniqueAlgorithms, ...graphAlgorithms]
export const algoById = Object.fromEntries(algorithms.map((a) => [a.id, a]))

export interface Chapter {
  n: number
  title: string
  short: string
  hook: string // perché ti serve
  tool?: 'growth' | 'master' | 'graph-repr'
}

export const chapters: Chapter[] = [
  {
    n: 1,
    title: 'Notazione asintotica e complessità',
    short: 'Asintotica',
    hook: 'Due programmi fanno la stessa cosa, ma uno finisce subito e l’altro non finisce più. Qui impari a capirlo prima ancora di farli partire.',
    tool: 'growth',
  },
  {
    n: 2,
    title: 'Equazioni di ricorrenza',
    short: 'Ricorrenze',
    hook: 'Certi algoritmi risolvono un problema chiamando sé stessi su un pezzo più piccolo, come una foglia di felce fatta di tante foglioline. Ecco come si calcola quanto costano.',
    tool: 'master',
  },
  {
    n: 3,
    title: 'Algoritmi di ordinamento',
    short: 'Ordinamento',
    hook: 'Sette modi per mettere in fila dei numeri, da quello che useresti con le carte in mano fino ai più veloci.',
  },
  {
    n: 4,
    title: 'Strutture dati elementari',
    short: 'Strutture base',
    hook: 'Una pila di piatti, una coda alla cassa, una rubrica. Sono i modi più semplici per tenere insieme dei dati.',
  },
  {
    n: 5,
    title: 'Alberi e alberi binari di ricerca',
    short: 'Alberi e BST',
    hook: 'I dati si possono appendere ai rami di un albero. Per trovarne uno parti dalla radice e scegli ogni volta se andare a sinistra o a destra.',
  },
  {
    n: 6,
    title: 'Alberi AVL',
    short: 'AVL',
    hook: 'Un albero che cresce tutto da una parte diventa lento. Questi se ne accorgono e si raddrizzano da soli.',
  },
  {
    n: 7,
    title: 'Tabelle hash',
    short: 'Hash',
    hook: 'Come una parete di cassette della posta. Dal nome si capisce subito qual è quella giusta, anche se a volte due lettere finiscono nella stessa.',
  },
  {
    n: 8,
    title: 'Heap e code di priorità',
    short: 'Heap',
    hook: 'Una piramide con l’elemento più grande sempre in cima. Serve quando vuoi sapere subito a chi tocca.',
  },
  {
    n: 9,
    title: 'Strutture Union-Find',
    short: 'Union-Find',
    hook: 'Tante isole che pian piano si uniscono, e un modo veloce per sapere se due di loro sono già collegate.',
  },
  {
    n: 10,
    title: 'Tecniche algoritmiche',
    short: 'Tecniche',
    hook: 'Tre modi di affrontare un problema. Puoi dividerlo, prendere ogni volta la scelta che sembra migliore oppure ricordarti i conti già fatti.',
  },
  {
    n: 11,
    title: 'Grafi',
    short: 'Grafi',
    hook: 'Città e strade, persone e amicizie. Quando contano i collegamenti tra le cose, si disegna un grafo.',
    tool: 'graph-repr',
  },
  {
    n: 12,
    title: 'Visite di grafi',
    short: 'Visite',
    hook: 'Un grafo si può esplorare allargandosi come le onde in uno stagno, oppure seguendo un sentiero fino in fondo.',
  },
  {
    n: 13,
    title: 'Minimum Spanning Tree',
    short: 'MST',
    hook: 'Come portare la corrente a tutte le case di un paese usando meno cavo possibile.',
  },
  {
    n: 14,
    title: 'Cammini minimi',
    short: 'Cammini minimi',
    hook: 'La strada più corta da un posto a un altro, quella che ti serve quando chiedi indicazioni al navigatore.',
  },
]

export const chapterAlgos = (n: number) => algorithms.filter((a) => a.chapter === n)

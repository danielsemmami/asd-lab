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
    hook: 'Come si misura quanto costa un algoritmo, con O, Ω e Θ.',
    tool: 'growth',
  },
  {
    n: 2,
    title: 'Equazioni di ricorrenza',
    short: 'Ricorrenze',
    hook: 'Come si calcola il costo di un algoritmo ricorsivo.',
    tool: 'master',
  },
  {
    n: 3,
    title: 'Algoritmi di ordinamento',
    short: 'Ordinamento',
    hook: 'Sette algoritmi da saper fare a mano, con i loro costi e la stabilità.',
  },
  {
    n: 4,
    title: 'Strutture dati elementari',
    short: 'Strutture base',
    hook: 'Dizionari, liste, pile, code e array dinamici.',
  },
  {
    n: 5,
    title: 'Alberi e alberi binari di ricerca',
    short: 'Alberi e BST',
    hook: 'Come si visita un albero, e come si cerca, si inserisce e si cancella in un BST.',
  },
  {
    n: 6,
    title: 'Alberi AVL',
    short: 'AVL',
    hook: 'Alberi di ricerca che restano bassi grazie alle rotazioni.',
  },
  {
    n: 7,
    title: 'Tabelle hash',
    short: 'Hash',
    hook: 'Dizionari in tempo medio costante, e cosa succede con le collisioni.',
  },
  {
    n: 8,
    title: 'Heap e code di priorità',
    short: 'Heap',
    hook: 'FixHeap, Heapify, HeapSort e code di priorità per Dijkstra e Prim.',
  },
  {
    n: 9,
    title: 'Strutture Union-Find',
    short: 'Union-Find',
    hook: 'Gruppi che si possono solo unire. Kruskal li usa per evitare i cicli.',
  },
  {
    n: 10,
    title: 'Tecniche algoritmiche',
    short: 'Tecniche',
    hook: 'Divide-et-impera, greedy e programmazione dinamica, con gli esempi classici.',
  },
  {
    n: 11,
    title: 'Grafi',
    short: 'Grafi',
    hook: 'Che cos’è un grafo e come si tiene in memoria.',
    tool: 'graph-repr',
  },
  {
    n: 12,
    title: 'Visite di grafi',
    short: 'Visite',
    hook: 'BFS e DFS, che ritrovi dentro molti altri algoritmi.',
  },
  {
    n: 13,
    title: 'Minimum Spanning Tree',
    short: 'MST',
    hook: 'Collegare tutti i vertici spendendo il meno possibile, con Kruskal e con Prim.',
  },
  {
    n: 14,
    title: 'Cammini minimi',
    short: 'Cammini minimi',
    hook: 'Quando usare Dijkstra, Bellman-Ford o Floyd-Warshall.',
  },
]

export const chapterAlgos = (n: number) => algorithms.filter((a) => a.chapter === n)

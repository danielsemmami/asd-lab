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
    hook: 'Il linguaggio con cui si misura ogni algoritmo del corso.',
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
    hook: 'Il capitolo più amato dagli esercizi d’esame: stati intermedi, costi, stabilità.',
  },
  {
    n: 4,
    title: 'Strutture dati elementari',
    short: 'Strutture base',
    hook: 'Dizionari, liste, pile e code: i mattoni di tutto il resto.',
  },
  {
    n: 5,
    title: 'Alberi e alberi binari di ricerca',
    short: 'Alberi e BST',
    hook: 'Visite, BST, predecessori e cancellazioni: si disegnano a ogni esame.',
  },
  {
    n: 6,
    title: 'Alberi AVL',
    short: 'AVL',
    hook: 'Come garantire altezza logaritmica con quattro rotazioni.',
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
    hook: 'Insiemi disgiunti: il motore nascosto di Kruskal.',
  },
  {
    n: 10,
    title: 'Tecniche algoritmiche',
    short: 'Tecniche',
    hook: 'Divide-et-impera, greedy, programmazione dinamica: riconoscerle è metà dell’esame.',
  },
  {
    n: 11,
    title: 'Grafi',
    short: 'Grafi',
    hook: 'Definizioni e rappresentazioni prima di visitarli.',
    tool: 'graph-repr',
  },
  {
    n: 12,
    title: 'Visite di grafi',
    short: 'Visite',
    hook: 'BFS e DFS: la base di quasi tutti gli algoritmi su grafi.',
  },
  {
    n: 13,
    title: 'Minimum Spanning Tree',
    short: 'MST',
    hook: 'Due algoritmi greedy, due regole che li giustificano.',
  },
  {
    n: 14,
    title: 'Cammini minimi',
    short: 'Cammini minimi',
    hook: 'Dijkstra, Bellman-Ford, Floyd-Warshall: quando usare quale.',
  },
]

export const chapterAlgos = (n: number) => algorithms.filter((a) => a.chapter === n)

import type { ProvaPronta, Scritto } from '../../../scritto/tipi'
import { famiglieCosto } from './costo'
import { famiglieGrafi } from './grafi'
import { famiglieListe } from './listeAlberi'
import { famiglieOrdinamento } from './ordinamento'
import { famiglieStrutture } from './strutture'
import { famiglieTecniche } from './tecniche'

/*
  Le prove passate ridotte alla loro forma. Di ognuna si tengono gli argomenti dei
  quattro esercizi, nell'ordine in cui erano. I dati e i testi sono nuovi.
*/
const P = (giorno: string, nota: string, ...schema: ProvaPronta['schema']): ProvaPronta => ({
  id: giorno,
  nome: new Date(`${giorno}T12:00:00`).toLocaleDateString('it-IT', { day: 'numeric', month: 'long', year: 'numeric' }),
  nota,
  schema,
})
const prove: ProvaPronta[] = [
  P('2026-09-10', 'pila o coda, tabella hash, i massimi con un heap, tappa obbligata', 'costo-strutture:3', 'hash:0', 'heap:2', 'ampiezza:3'),
  P('2026-07-29', 'chiamata su 2ⁿ, QuickSort modificato, heapify, componenti fortemente connesse', 'costo-ricorsivo:3', 'ordinamento:6', 'heap:0', 'ampiezza:4'),
  P('2026-07-02', 'ciclo che raddoppia, albero dalle visite, somma in un intervallo, vicini entro una distanza', 'costo-ricorsivo:4', 'visite:0', 'dinamica:3', 'pesati:1'),
  P('2026-06-16', 'logaritmo di una potenza, liste ordinate, estrazioni da un heap, disequazioni', 'costo-ciclo:6', 'liste:1', 'heap:1', 'profondita:0'),
  P('2026-02-04', 'ricerche in un albero, AVL, elemento in comune, viaggio con tappe', 'costo-strutture:0', 'avl:0', 'divide:4', 'pesati:2'),
  P('2026-01-09', 'ciclo che triplica, valori ripetuti, zaino a mano, grafo connesso', 'costo-ricorsivo:4', 'ordinamento:2', 'zaino:0', 'ampiezza:2'),
  P('2025-09-16', 'ciclo che raddoppia, valori ripetuti, un punto in cui sale, Floyd-Warshall a mano', 'costo-ricorsivo:4', 'ordinamento:2', 'divide:3', 'a-mano:4'),
  P('2025-07-14', 'input che cala di 1, albero dalle visite, zaino, ordinamento topologico', 'costo-ricorsivo:2', 'visite:0', 'dinamica:0', 'profondita:1'),
  P('2025-06-30', 'ciclo fino alla radice, due numeri con somma data, heapify, disequazioni', 'costo-ricorsivo:5', 'ordinamento:5', 'heap:0', 'profondita:0'),
  P('2025-06-05', 'serie armonica, tabella hash, i massimi con un heap, distanza fra due vertici', 'costo-ciclo:5', 'hash:0', 'heap:2', 'ampiezza:1'),
  P('2025-01-30', 'due ricorrenze, array quasi ordinato, conteggio in O(log n), DFS a mano', 'costo-ricorsivo:0', 'ordinamento:1', 'divide:0', 'a-mano:1'),
  P('2025-01-16', 'ciclo fino a log n, parola palindroma, somma con pochi numeri, ciclo di lunghezza K', 'costo-ciclo:1', 'liste:2', 'dinamica:0', 'profondita:3'),
  P('2024-09-03', 'ciclo fino a n², albero allo specchio, zaino a mano, pesi negativi', 'costo-ricorsivo:7', 'alberi:0', 'zaino:0', 'pesati:4'),
  P('2024-07-11', 'ricerche in un array, AVL sbilanciato, Huffman, ciclo in un grafo', 'costo-strutture:0', 'avl:1', 'huffman:0', 'profondita:0'),
  P('2024-06-25', 'inserimenti in un albero, tabella hash, conteggio in O(log n), pedaggi', 'costo-strutture:0', 'hash:0', 'divide:0', 'pesati:0'),
  P('2024-06-10', 'chiamata su una somma, visita con una pila, zaino, BFS a mano', 'costo-ricorsivo:6', 'alberi:7', 'dinamica:0', 'a-mano:0'),
  P('2024-01-24', 'numero di dimezzamenti, albero dalle visite, zaino, vertici raggiungibili', 'costo-ciclo:4', 'visite:0', 'dinamica:0', 'ampiezza:2'),
  P('2024-01-10', 'input che cala di 1, albero che è una lista, ricerca binaria modificata, cammino minimo', 'costo-ricorsivo:2', 'alberi:1', 'divide:1', 'ampiezza:1'),
  P('2023-09-06', 'chiamata su n⁴, tabella hash, pila con due limiti, componente più grande', 'costo-ricorsivo:1', 'hash:0', 'dinamica:1', 'profondita:2'),
  P('2023-07-25', 'caso ottimo e pessimo, AVL, somma con più numeri, minimo albero di copertura', 'costo-casi:0', 'avl:0', 'dinamica:0', 'copertura:0'),
  P('2023-06-28', 'ciclo che raddoppia, chiavi da togliere, conteggio in O(log n), vertici a distanza D', 'costo-ciclo:2', 'liste:0', 'divide:0', 'ampiezza:0'),
  P('2023-06-07', 'numero di divisioni, scelta dell’ordinamento, somma esatta, fortemente connessi', 'costo-ciclo:3', 'ordinamento:0', 'dinamica:0', 'ampiezza:4'),
]

export const scritto: Scritto = {
  minuti: 120,
  tipi: [
    { n: 1, nome: 'Costo di un algoritmo', descrizione: 'Due funzioni, una che chiama l’altra. Si parte da quella che non ne chiama altre, si scrive la ricorrenza e si risolve.', minuti: 25, controlla: ['Ho analizzato prima la funzione che non ne chiama altre', 'Ho scritto tutte e due le ricorrenze, con il caso base', 'Ho calcolato α e β, oppure ho iterato fino al caso base', 'Ho sommato i costi delle chiamate dentro i cicli', 'Il risultato finale è lo stesso'] },
    { n: 2, nome: 'Strutture dati e ordinamento', descrizione: 'Una struttura da eseguire a mano, un algoritmo su liste o alberi, oppure la scelta dell’ordinamento più adatto.', minuti: 25, controlla: ['Ho spiegato a parole l’idea o ogni passaggio', 'Lo stato finale, o lo pseudocodice, è equivalente', 'Ho gestito i casi vuoti e quelli al bordo', 'Ho analizzato il caso ottimo e quello pessimo'] },
    { n: 3, nome: 'Tecniche algoritmiche e heap', descrizione: 'Quasi sempre programmazione dinamica, divide et impera oppure un heap. Bisogna progettare un algoritmo o riempire una tabella.', minuti: 35, controlla: ['Ho detto quale tecnica uso e perché', 'Ho definito i sottoproblemi, o come si divide l’input', 'La formula ricorsiva ha tutti i casi, anche quelli di base', 'Lo pseudocodice è completo e restituisce la cosa giusta', 'Ho calcolato il costo'] },
    { n: 4, nome: 'Grafi', descrizione: 'Un problema da riconoscere come una visita, un cammino minimo o un albero di copertura, e poi un algoritmo da adattare.', minuti: 35, controlla: ['Ho detto quale algoritmo adatto e perché', 'Ho spiegato che cosa cambia rispetto alla versione classica', 'Lo pseudocodice inizializza e marca i vertici nel punto giusto', 'Ho trattato il caso in cui la risposta non esiste', 'Ho calcolato il costo con le liste di adiacenza'] },
  ],
  famiglie: [...famiglieCosto, ...famiglieStrutture, ...famiglieListe, ...famiglieOrdinamento, ...famiglieTecniche, ...famiglieGrafi],
  prove,
}

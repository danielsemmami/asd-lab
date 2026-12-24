import type { Format, WeekTheme } from '../../../lib/arena'
import { chapters } from './chapters'

export const FORMATS: Format[] = [
  { id: 'duello', name: 'Testa a testa', desc: 'In due su un telefono solo. Il punto va a chi tocca per primo la risposta giusta.', minutes: 5, ink: '#ee829c', on: '#15213a', to: '/arena/duello', unit: ['partita', 'partite'] },
  { id: 'tombola', name: 'Tombola dei costi', desc: 'Si chiamano gli algoritmi, sulla cartella ci sono i costi.', minutes: 5, ink: '#f7bf3c', on: '#15213a', to: '/arena/tombola', unit: ['punto', 'punti'] },
  { id: 'bug', name: 'Caccia al bug', desc: 'Trova la riga sbagliata e correggila.', minutes: 5, ink: '#d03a28', on: '#fff', to: '/arena/bug', unit: ['punto', 'punti'] },
  { id: 'pila', name: 'La pila', desc: 'Le risposte giuste aggiungono fogli, gli errori li fanno cadere.', minutes: 15, ink: '#7550cf', on: '#fff', to: '/arena/pila', unit: ['foglio', 'fogli'] },
  { id: 'pezzi', name: 'Codice a pezzi', desc: 'Rimetti in ordine le righe di un algoritmo.', minutes: 5, ink: '#1c73b3', on: '#fff', to: '/arena/pezzi', unit: ['risolto', 'risolti'] },
  { id: 'scala', name: 'Scala di crescita', desc: 'Metti le funzioni in fila, dalla più lenta alla più veloce.', minutes: 5, ink: '#6fc27a', on: '#15213a', to: '/arena/scala', unit: ['funzione', 'funzioni'] },
  { id: 'dimostra', name: 'Dimostrazioni a pezzi', desc: 'Rimetti in ordine i passi e scarta quelli falsi.', minutes: 5, ink: '#f29c55', on: '#15213a', to: '/arena/dimostra', unit: ['dimostrazione', 'dimostrazioni'] },
  { id: 'fantasma', name: 'Contro il fantasma', desc: 'Otto esercizi contro il tuo tempo migliore.', minutes: 5, ink: '#4fc0b5', on: '#fff', to: '/arena/fantasma', unit: ['vittoria', 'vittorie'] },
  { id: 'lampo', name: 'Complessità lampo', desc: 'Un minuto per abbinare algoritmi e costi.', minutes: 2, ink: '#ee829c', on: '#15213a', to: '/giochi/lampo', unit: ['punto', 'punti'] },
  { id: 'mistero', name: 'Algoritmo misterioso', desc: 'Cinque indizi. Meno ne usi, più punti prendi.', minutes: 2, ink: '#15213a', on: '#fff', to: '/arena/mistero', unit: ['punto', 'punti'] },
  { id: 'indovina', name: 'Indovina l’ordinamento', desc: 'Quale algoritmo sta spostando le barre?', minutes: 2, ink: '#f29c55', on: '#15213a', to: '/giochi/indovina', unit: ['punto', 'punti'] },
  { id: 'verofalso', name: 'Vero o falso', desc: 'A destra se è vera, a sinistra se è falsa.', minutes: 2, ink: '#6fc27a', on: '#15213a', to: '/arena/verofalso', unit: ['punto', 'punti'] },
]
export const WEEK_THEMES: WeekTheme[] = [
  { id: 'alberi', name: 'Settimana degli alberi', desc: 'BST, AVL e heap da costruire e ruotare.', chapters: [5, 6, 8], ink: '#7550cf', on: '#fff', minutes: 20, lives: 3 },
  { id: 'grafi', name: 'Settimana dei grafi', desc: 'Visite, alberi ricoprenti e cammini minimi.', chapters: [11, 12, 13, 14], ink: '#6fc27a', on: '#15213a', minutes: 25, lives: 3 },
  { id: 'costi', name: 'Settimana dei costi', desc: 'O, Ω, Θ e ricorrenze.', chapters: [1, 2], ink: '#ee829c', on: '#15213a', minutes: 12, lives: 3 },
  { id: 'ordine', name: 'Settimana degli ordinamenti', desc: 'Ordinamenti a mano, pivot e heap.', chapters: [3, 8], ink: '#f29c55', on: '#15213a', minutes: 18, lives: 3 },
  { id: 'chiavi', name: 'Settimana delle chiavi', desc: 'Dizionari, tabelle hash e insiemi.', chapters: [4, 7, 9], ink: '#1c73b3', on: '#fff', minutes: 18, lives: 3 },
  { id: 'tecniche', name: 'Settimana delle tecniche', desc: 'Divide et impera, greedy e programmazione dinamica.', chapters: [2, 10], ink: '#4fc0b5', on: '#fff', minutes: 25, lives: 3 },
  { id: 'dura', name: 'Settimana in salita', desc: 'Gli esercizi più difficili di tutti i capitoli. Puoi sbagliarne uno solo.', chapters: chapters.map((c) => c.n), ink: '#d03a28', on: '#fff', minutes: 30, lives: 2, level: 3 },
]

import type { Format, WeekTheme } from '../../../lib/arena'
import { chapters } from './chapters'

export const FORMATS: Format[] = [
  { id: 'duello', name: 'Testa a testa', desc: 'Per due persone e un telefono solo, messo in mezzo al tavolo. Prende il punto chi tocca per primo la risposta giusta.', minutes: 5, ink: '#ee829c', on: '#15213a', to: '/arena/duello', unit: ['partita', 'partite'] },
  { id: 'tombola', name: 'Tombola dei costi', desc: 'Come la tombola di Natale, ma al posto dei numeri si chiamano gli algoritmi e sulla cartella ci sono i loro costi.', minutes: 5, ink: '#f7bf3c', on: '#15213a', to: '/arena/tombola', unit: ['punto', 'punti'] },
  { id: 'bug', name: 'Caccia al bug', desc: 'In questo algoritmo c’è una riga sbagliata. Leggilo con calma, trovala e scegli come correggerla.', minutes: 5, ink: '#d03a28', on: '#fff', to: '/arena/bug', unit: ['punto', 'punti'] },
  { id: 'pila', name: 'La pila', desc: 'Ogni risposta giusta aggiunge dei fogli alla tua pila, ogni errore ne fa cadere qualcuno. Quanto riesci a farla alta?', minutes: 15, ink: '#7550cf', on: '#fff', to: '/arena/pila', unit: ['foglio', 'fogli'] },
  { id: 'pezzi', name: 'Codice a pezzi', desc: 'Le righe di un algoritmo si sono mescolate, come i pezzi di un puzzle. Rimettile in ordine e attenzione a quelle che non c’entrano.', minutes: 5, ink: '#1c73b3', on: '#fff', to: '/arena/pezzi', unit: ['risolto', 'risolti'] },
  { id: 'scala', name: 'Scala di crescita', desc: 'C’è chi cresce piano e chi corre via. Metti le funzioni sui gradini giusti, dalla più lenta alla più veloce.', minutes: 5, ink: '#6fc27a', on: '#15213a', to: '/arena/scala', unit: ['funzione', 'funzioni'] },
  { id: 'dimostra', name: 'Dimostrazioni a pezzi', desc: 'Una dimostrazione è un ragionamento fatto di tanti passi. Qui sono mescolati e qualcuno è falso, sta a te ricostruirlo.', minutes: 5, ink: '#f29c55', on: '#15213a', to: '/arena/dimostra', unit: ['dimostrazione', 'dimostrazioni'] },
  { id: 'fantasma', name: 'Contro il fantasma', desc: 'Corri contro la tua ultima corsa. Otto esercizi, e accanto a te c’è il fantasma della tua corsa migliore.', minutes: 5, ink: '#4fc0b5', on: '#fff', to: '/arena/fantasma', unit: ['vittoria', 'vittorie'] },
  { id: 'lampo', name: 'Complessità lampo', desc: 'Un minuto per abbinare gli algoritmi al loro costo. Va bene anche mentre aspetti l’autobus.', minutes: 2, ink: '#ee829c', on: '#15213a', to: '/giochi/lampo', unit: ['punto', 'punti'] },
  { id: 'mistero', name: 'Algoritmo misterioso', desc: 'Un indovinello con cinque indizi. Meno ne usi per capire di chi si parla, più punti prendi.', minutes: 2, ink: '#15213a', on: '#fff', to: '/arena/mistero', unit: ['punto', 'punti'] },
  { id: 'indovina', name: 'Indovina l’ordinamento', desc: 'Delle barre si stanno mettendo in ordine da sole. Riesci a capire quale algoritmo le sta spostando?', minutes: 2, ink: '#f29c55', on: '#15213a', to: '/giochi/indovina', unit: ['punto', 'punti'] },
  { id: 'verofalso', name: 'Vero o falso', desc: 'Una frase alla volta su una carta. A destra se è vera, a sinistra se è falsa.', minutes: 2, ink: '#6fc27a', on: '#15213a', to: '/arena/verofalso', unit: ['punto', 'punti'] },
]
export const WEEK_THEMES: WeekTheme[] = [
  { id: 'alberi', name: 'Settimana degli alberi', desc: 'Si parla di alberi. Farai crescere, ruotare e potare BST, AVL e heap.', chapters: [5, 6, 8], ink: '#7550cf', on: '#fff', minutes: 20, lives: 3 },
  { id: 'grafi', name: 'Settimana dei grafi', desc: 'Si va in giro per grafi, tra visite, alberi ricoprenti e strade più corte.', chapters: [11, 12, 13, 14], ink: '#6fc27a', on: '#15213a', minutes: 25, lives: 3 },
  { id: 'costi', name: 'Settimana dei costi', desc: 'Quanto costa un algoritmo? Ti aspettano O, Ω, Θ e qualche ricorrenza.', chapters: [1, 2], ink: '#ee829c', on: '#15213a', minutes: 12, lives: 3 },
  { id: 'ordine', name: 'Settimana degli ordinamenti', desc: 'Numeri da mettere in fila a mano, pivot da scegliere e qualche domanda sugli heap.', chapters: [3, 8], ink: '#f29c55', on: '#15213a', minutes: 18, lives: 3 },
  { id: 'chiavi', name: 'Settimana delle chiavi', desc: 'Come si ritrova una cosa in mezzo a tante altre, con dizionari, tabelle hash e insiemi.', chapters: [4, 7, 9], ink: '#1c73b3', on: '#fff', minutes: 18, lives: 3 },
  { id: 'tecniche', name: 'Settimana delle tecniche', desc: 'Dividere un problema, scegliere al volo o ricordarsi i conti già fatti.', chapters: [2, 10], ink: '#4fc0b5', on: '#fff', minutes: 25, lives: 3 },
  { id: 'dura', name: 'Settimana in salita', desc: 'Gli esercizi più difficili di tutti i capitoli. Puoi sbagliarne uno solo.', chapters: chapters.map((c) => c.n), ink: '#d03a28', on: '#fff', minutes: 30, lives: 2, level: 3 },
]

import type { Format, WeekTheme } from '../../../lib/arena'
import { chapters } from './capitoli'

/* Giochi del corso. Quelli con id in `giochi` di index.tsx sono solo di questo corso, gli altri vanno bene per tutti. */
export const FORMATI: Format[] = [
  { id: 'golf', name: 'Golf in discesa', desc: 'La pallina segue la discesa più ripida, tu scegli quanto forte tirare.', minutes: 5, ink: '#0a7ea4', on: '#fff', to: '/arena/golf', unit: ['punto', 'punti'] },
  { id: 'domino', name: 'Domino di matrici', desc: 'Metti le matrici in fila in modo che il prodotto si possa fare.', minutes: 5, ink: '#f0b429', on: '#1b2230', to: '/arena/domino', unit: ['punto', 'punti'] },
  { id: 'zero', name: 'Caccia allo zero', desc: 'Trova dove si annulla una curva nascosta, meglio della bisezione.', minutes: 2, ink: '#cf2a63', on: '#fff', to: '/arena/zero', unit: ['punto', 'punti'] },
  { id: 'occhio', name: 'Retta a occhio', desc: 'Metti la retta fra i punti e confrontala con quella dei minimi quadrati.', minutes: 2, ink: '#2f8f63', on: '#fff', to: '/arena/occhio', unit: ['punto', 'punti'] },
  { id: 'fette', name: 'Taglia la matrice', desc: 'Scegli la riga di NumPy che prende le caselle accese.', minutes: 2, ink: '#5a5cab', on: '#fff', to: '/arena/fette', unit: ['punto', 'punti'] },
  { id: 'immagini', name: 'Che cosa è successo?', desc: 'La stessa immagine prima e dopo. Che cosa l’ha cambiata?', minutes: 2, ink: '#f29c55', on: '#1b2230', to: '/arena/immagini', unit: ['punto', 'punti'] },
  { id: 'bit', name: 'Interruttori', desc: 'Componi il numero in base 2 prima che finisca il tempo.', minutes: 2, ink: '#4fc0b5', on: '#1b2230', to: '/arena/bit', unit: ['punto', 'punti'] },
  { id: 'duello', name: 'Testa a testa', desc: 'In due su un telefono solo. Il punto va a chi tocca per primo la risposta giusta.', minutes: 5, ink: '#ee829c', on: '#1b2230', to: '/arena/duello', unit: ['partita', 'partite'] },
  { id: 'bug', name: 'Caccia al bug', desc: 'Trova la riga di Python sbagliata e correggila.', minutes: 5, ink: '#d03a28', on: '#fff', to: '/arena/bug', unit: ['punto', 'punti'] },
  { id: 'pezzi', name: 'Codice a pezzi', desc: 'Rimetti in ordine le righe di un metodo.', minutes: 5, ink: '#1c73b3', on: '#fff', to: '/arena/pezzi', unit: ['risolto', 'risolti'] },
  { id: 'dimostra', name: 'Dimostrazioni a pezzi', desc: 'Rimetti in ordine i passi e scarta quelli falsi.', minutes: 5, ink: '#f29c55', on: '#1b2230', to: '/arena/dimostra', unit: ['ricostruita', 'ricostruite'] },
  { id: 'pila', name: 'La pila', desc: 'Le risposte giuste aggiungono fogli, gli errori li fanno cadere.', minutes: 15, ink: '#7550cf', on: '#fff', to: '/arena/pila', unit: ['foglio', 'fogli'] },
  { id: 'fantasma', name: 'Contro il fantasma', desc: 'Otto esercizi contro il tuo tempo migliore.', minutes: 5, ink: '#4fc0b5', on: '#1b2230', to: '/arena/fantasma', unit: ['vittoria', 'vittorie'] },
  { id: 'mistero', name: 'Metodo misterioso', desc: 'Cinque indizi. Meno ne usi, più punti prendi.', minutes: 2, ink: '#1b2230', on: '#fff', to: '/arena/mistero', unit: ['punto', 'punti'] },
  { id: 'verofalso', name: 'Vero o falso', desc: 'A destra se è vera, a sinistra se è falsa.', minutes: 2, ink: '#6fc27a', on: '#1b2230', to: '/arena/verofalso', unit: ['punto', 'punti'] },
]
export const SETTIMANE: WeekTheme[] = [
  { id: 'macchina', name: 'Settimana delle cifre', desc: 'Numeri finiti, errori e NumPy.', chapters: [1, 2], ink: '#0a7ea4', on: '#fff', minutes: 18, lives: 3 },
  { id: 'matrici', name: 'Settimana delle matrici', desc: 'Norme, fattorizzazioni e sistemi triangolari.', chapters: [4, 5, 7], ink: '#5a5cab', on: '#fff', minutes: 25, lives: 3 },
  { id: 'dati', name: 'Settimana dei dati', desc: 'Rette, residui e modelli.', chapters: [3, 8, 9], ink: '#2f8f63', on: '#fff', minutes: 22, lives: 3 },
  { id: 'iterazioni', name: 'Settimana dei passi', desc: 'Bisezione, Newton e gradiente.', chapters: [10, 11], ink: '#cf2a63', on: '#fff', minutes: 20, lives: 3 },
  { id: 'svd', name: 'Settimana dei valori singolari', desc: 'SVD, ellissi e immagini compresse.', chapters: [4, 6], ink: '#7550cf', on: '#fff', minutes: 20, lives: 3 },
  { id: 'movimento', name: 'Settimana di Eulero e dei filtri', desc: 'Metodo di Eulero e filtri sulle immagini.', chapters: [12, 13], ink: '#f29c55', on: '#1b2230', minutes: 18, lives: 3 },
  { id: 'dura', name: 'Settimana in salita', desc: 'Esercizi non facili da tutti i capitoli. Puoi sbagliarne uno solo.', chapters: chapters.map((c) => c.n), ink: '#d03a28', on: '#fff', minutes: 30, lives: 2, level: 2 },
]

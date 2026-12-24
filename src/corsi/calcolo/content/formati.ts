import type { Format, WeekTheme } from '../../../lib/arena'
import { chapters } from './capitoli'

/* Giochi del corso. Quelli con id in `giochi` di index.tsx sono solo di questo corso, gli altri vanno bene per tutti. */
export const FORMATI: Format[] = [
  { id: 'golf', name: 'Golf in discesa', desc: 'La pallina rotola sempre dove la pendenza è più forte. Tu scegli quanto forte tirare. Cinque buche, dalla conca tranquilla alla valle a banana.', minutes: 5, ink: '#0a7ea4', on: '#fff', to: '/arena/golf', unit: ['punto', 'punti'] },
  { id: 'domino', name: 'Domino di matrici', desc: 'Ogni tessera è una matrice con le sue dimensioni. Mettile in fila in modo che il prodotto si possa fare. Girare una tessera vuol dire trasporla.', minutes: 5, ink: '#f0b429', on: '#1b2230', to: '/arena/domino', unit: ['punto', 'punti'] },
  { id: 'zero', name: 'Caccia allo zero', desc: 'La curva è nascosta. Tocca l’asse, scopri il segno in quel punto e trova dove si annulla con meno tentativi della bisezione.', minutes: 2, ink: '#cf2a63', on: '#fff', to: '/arena/zero', unit: ['punto', 'punti'] },
  { id: 'occhio', name: 'Retta a occhio', desc: 'Trascina la retta in mezzo ai punti finché ti sembra la migliore. Poi si scopre quella dei minimi quadrati e quanto ci sei andato vicino.', minutes: 2, ink: '#2f8f63', on: '#fff', to: '/arena/occhio', unit: ['punto', 'punti'] },
  { id: 'fette', name: 'Taglia la matrice', desc: 'Una matrice, alcune caselle accese e novanta secondi. Scegli la riga di NumPy che prende proprio quelle.', minutes: 2, ink: '#5a5cab', on: '#fff', to: '/arena/fette', unit: ['punto', 'punti'] },
  { id: 'immagini', name: 'Che cosa è successo?', desc: 'Prima e dopo della stessa immagine. Devi capire quale nucleo è passato di lì, o quanti valori singolari sono rimasti.', minutes: 2, ink: '#f29c55', on: '#1b2230', to: '/arena/immagini', unit: ['punto', 'punti'] },
  { id: 'bit', name: 'Interruttori', desc: 'Sette interruttori e un numero da comporre in base 2 prima che finisca il tempo. Dopo un po’ arrivano anche le cifre dopo la virgola.', minutes: 2, ink: '#4fc0b5', on: '#1b2230', to: '/arena/bit', unit: ['punto', 'punti'] },
  { id: 'duello', name: 'Testa a testa', desc: 'Per due persone e un telefono solo, messo in mezzo al tavolo. Prende il punto chi tocca per primo la risposta giusta.', minutes: 5, ink: '#ee829c', on: '#1b2230', to: '/arena/duello', unit: ['partita', 'partite'] },
  { id: 'bug', name: 'Caccia al bug', desc: 'In questo metodo c’è una riga di Python sbagliata. Leggilo con calma, trovala e scegli come correggerla.', minutes: 5, ink: '#d03a28', on: '#fff', to: '/arena/bug', unit: ['punto', 'punti'] },
  { id: 'pezzi', name: 'Codice a pezzi', desc: 'Le righe di un metodo si sono mescolate. Rimettile in ordine e attenzione a quelle che non c’entrano.', minutes: 5, ink: '#1c73b3', on: '#fff', to: '/arena/pezzi', unit: ['risolto', 'risolti'] },
  { id: 'dimostra', name: 'Dimostrazioni a pezzi', desc: 'Dimostrazioni e svolgimenti, un passo per carta. Sono mescolati e qualcuno è falso, sta a te ricostruirli.', minutes: 5, ink: '#f29c55', on: '#1b2230', to: '/arena/dimostra', unit: ['ricostruita', 'ricostruite'] },
  { id: 'pila', name: 'La pila', desc: 'Ogni risposta giusta aggiunge dei fogli alla tua pila, ogni errore ne fa cadere qualcuno. Quanto riesci a farla alta?', minutes: 15, ink: '#7550cf', on: '#fff', to: '/arena/pila', unit: ['foglio', 'fogli'] },
  { id: 'fantasma', name: 'Contro il fantasma', desc: 'Corri contro la tua ultima corsa. Otto esercizi, e accanto a te c’è il fantasma della tua corsa migliore.', minutes: 5, ink: '#4fc0b5', on: '#1b2230', to: '/arena/fantasma', unit: ['vittoria', 'vittorie'] },
  { id: 'mistero', name: 'Metodo misterioso', desc: 'Un indovinello con cinque indizi. Meno ne usi per capire di chi si parla, più punti prendi.', minutes: 2, ink: '#1b2230', on: '#fff', to: '/arena/mistero', unit: ['punto', 'punti'] },
  { id: 'verofalso', name: 'Vero o falso', desc: 'Una frase alla volta su una carta. A destra se è vera, a sinistra se è falsa.', minutes: 2, ink: '#6fc27a', on: '#1b2230', to: '/arena/verofalso', unit: ['punto', 'punti'] },
]
export const SETTIMANE: WeekTheme[] = [
  { id: 'macchina', name: 'Settimana delle cifre', desc: 'Numeri con poche cifre, somme che perdono pezzi e righe di NumPy da leggere.', chapters: [1, 2], ink: '#0a7ea4', on: '#fff', minutes: 18, lives: 3 },
  { id: 'matrici', name: 'Settimana delle matrici', desc: 'Norme, fattorizzazioni e sistemi triangolari da risolvere a mano.', chapters: [4, 5, 7], ink: '#5a5cab', on: '#fff', minutes: 25, lives: 3 },
  { id: 'dati', name: 'Settimana dei dati', desc: 'Punti da approssimare, rette, residui e modelli che imparano a memoria.', chapters: [3, 8, 9], ink: '#2f8f63', on: '#fff', minutes: 22, lives: 3 },
  { id: 'iterazioni', name: 'Settimana dei passi', desc: 'Si parte da un punto e ci si avvicina, con la bisezione, con Newton e con il gradiente.', chapters: [10, 11], ink: '#cf2a63', on: '#fff', minutes: 20, lives: 3 },
  { id: 'svd', name: 'Settimana dei valori singolari', desc: 'Raggi, ellissi e immagini compresse. Tutto quello che si vede dentro una matrice.', chapters: [4, 6], ink: '#7550cf', on: '#fff', minutes: 20, lives: 3 },
  { id: 'movimento', name: 'Settimana di Eulero e dei filtri', desc: 'Soluzioni a pezzettini dritti, passi troppo lunghi e nuclei da applicare.', chapters: [12, 13], ink: '#f29c55', on: '#1b2230', minutes: 18, lives: 3 },
  { id: 'dura', name: 'Settimana in salita', desc: 'Esercizi non facili da tutti i capitoli. Puoi sbagliarne uno solo.', chapters: chapters.map((c) => c.n), ink: '#d03a28', on: '#fff', minutes: 30, lives: 2, level: 2 },
]

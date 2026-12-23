import type { Chapter, Tinta } from '../../tipi'

export const chapters: Chapter[] = [
  { n: 1, title: 'Numeri finiti ed errori', short: 'Errori', hook: 'Un computer tiene solo poche cifre e butta via il resto. Qui si impara a fare i conti come li fa lui e a capire quando il risultato non vale più niente.', tool: 'macchina' },
  { n: 2, title: 'Python e NumPy', short: 'NumPy', hook: 'Metà delle domande mostra due righe di codice e chiede che cosa stampano. Fette, forme, assi e prodotti si imparano guardandoli.', tool: 'forme' },
  { n: 3, title: 'Dati, modelli e perdita', short: 'Modelli', hook: 'Che cosa vuol dire che un programma impara, e con quale numero si misura quanto si sbaglia.' },
  { n: 4, title: 'Norme, matrici e autovalori', short: 'Norme', hook: 'Una matrice allunga, gira e schiaccia i vettori. Le norme dicono quanto, gli autovalori dicono in quali direzioni.', tool: 'trasforma' },
  { n: 5, title: 'Fattorizzazioni LU e Cholesky', short: 'LU', hook: 'L’eliminazione di Gauss con un quaderno accanto, dove si annota ogni passaggio per non doverlo rifare.' },
  { n: 6, title: 'SVD e componenti principali', short: 'SVD', hook: 'Ogni matrice è una rotazione, uno stiramento e un’altra rotazione. Tenendo solo gli stiramenti più grandi si comprimono le immagini.', tool: 'comprimi' },
  { n: 7, title: 'Sistemi lineari e condizionamento', short: 'Sistemi', hook: 'Risolvere un sistema in due passate, e soprattutto sapere quante cifre del risultato sono vere.' },
  { n: 8, title: 'Minimi quadrati', short: 'Minimi quadrati', hook: 'Troppe equazioni e poche incognite. Nessuna soluzione le accontenta tutte, quindi si cerca quella che sbaglia di meno.' },
  { n: 9, title: 'Regressione e regolarizzazione', short: 'Regressione', hook: 'Far passare una curva fra i punti senza seguire anche il rumore. Fino a che grado conviene spingersi?', tool: 'curva' },
  { n: 10, title: 'Equazioni non lineari', short: 'Zeri', hook: 'Tre modi per trovare dove una funzione vale zero. Uno è lento e sicuro, uno è elegante, uno è velocissimo quando parte bene.', tool: 'zeri' },
  { n: 11, title: 'Ottimizzazione numerica', short: 'Gradiente', hook: 'Scendere in una valle nella nebbia, sentendo solo la pendenza sotto i piedi. È così che si addestrano i modelli.', tool: 'discesa' },
  { n: 12, title: 'Equazioni differenziali', short: 'Eulero', hook: 'Di una curva si conosce solo la pendenza in ogni punto. Un passo dritto alla volta la si ridisegna tutta.', tool: 'campo' },
  { n: 13, title: 'Immagini e problemi inversi', short: 'Immagini', hook: 'Una foto è una matrice di numeri. Un filtro la sfoca o ne trova i bordi, e tornare indietro è molto più difficile.', tool: 'filtri' },
]

/** a → b: per il capitolo b serve il capitolo a. */
export const edges: [number, number][] = [
  [1, 7],
  [2, 3],
  [2, 13],
  [3, 9],
  [4, 5],
  [4, 6],
  [5, 7],
  [4, 7],
  [6, 8],
  [7, 8],
  [8, 9],
  [1, 10],
  [4, 11],
  [10, 11],
  [10, 12],
  [11, 13],
  [6, 13],
]

/* Un colore per famiglia di capitoli. Sul colore pieno ci sta il testo bianco. */
const MARE: Tinta = { ink: '#14758c', ink2: '#f4c54a', soft: '#d6eef3' }
const TERRA: Tinta = { ink: '#a5561a', ink2: '#0d3b45', soft: '#fbe6d5' }
const COBALTO: Tinta = { ink: '#2460a8', ink2: '#f4c54a', soft: '#dbe7f6' }
const ROSA: Tinta = { ink: '#cf2a63', ink2: '#0d3b45', soft: '#fbdce5' }
const VIOLA: Tinta = { ink: '#5a5cab', ink2: '#f4c54a', soft: '#e2e2f5' }
const BOSCO: Tinta = { ink: '#1a7a55', ink2: '#cf2a63', soft: '#d6efe2' }
export const tinte: Record<number, Tinta> = { 1: MARE, 2: MARE, 3: TERRA, 4: COBALTO, 5: COBALTO, 6: COBALTO, 7: COBALTO, 8: ROSA, 9: ROSA, 10: VIOLA, 11: VIOLA, 12: BOSCO, 13: BOSCO }

export const aree = [
  { id: 'numeri', nome: 'Numeri e codice', ch: [1, 2] },
  { id: 'modelli', nome: 'Dati e modelli', ch: [3, 8, 9] },
  { id: 'matrici', nome: 'Matrici', ch: [4, 5, 6, 7] },
  { id: 'iterativi', nome: 'Metodi iterativi', ch: [10, 11] },
  { id: 'applicazioni', nome: 'Curve e immagini', ch: [12, 13] },
]

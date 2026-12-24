/** I laboratori del corso. `cap` serve a prendere i colori e il disegno del capitolo. */
export interface Lab {
  id: string
  nome: string
  cap: number
  ch: number[]
  desc: string
  parti?: { id: string; nome: string }[]
}
export const LABORATORI: Lab[] = [
  { id: 'macchina', nome: 'Costruisci una macchina', cap: 1, ch: [1], desc: 'Scegli base, cifre ed esponenti, e guarda quali numeri esistono davvero. Poi dai alla tua macchina due formule uguali e scopri che non danno lo stesso risultato.', parti: [{ id: 'retta', nome: 'I numeri che esistono' }, { id: 'formule', nome: 'Due formule uguali' }] },
  { id: 'trasforma', nome: 'Trascina una matrice', cap: 4, ch: [4, 6, 7], desc: 'Le colonne sono due frecce da spostare. Il piano si deforma mentre le muovi, con gli autovettori, i valori singolari e tutte le norme.' },
  { id: 'comprimi', nome: 'Comprimi una foto', cap: 6, ch: [6], desc: 'Prendi una tua foto e tieni solo i valori singolari più grandi. Vedi quanti ne bastano per riconoscerla e quanta memoria risparmi.' },
  { id: 'curva', nome: 'Una curva fra i punti', cap: 9, ch: [3, 8, 9], desc: 'Metti dei punti sul foglio, alza il grado e guarda la curva che comincia a imparare a memoria. Poi calmala con la regolarizzazione.' },
  { id: 'zeri', nome: 'Trova lo zero', cap: 10, ch: [10], desc: 'Scrivi una funzione e scegli il metodo. Bisezione, Newton, secanti e punto fisso, un passo alla volta, con la tabella accanto.' },
  { id: 'discesa', nome: 'Scendi a valle', cap: 11, ch: [11], desc: 'Tocca la mappa e lascia scendere il gradiente. Cambia il passo, aggiungi inerzia o rumore, scrivi una funzione tua.' },
  { id: 'campo', nome: 'Segui la pendenza', cap: 12, ch: [12], desc: 'Scrivi un’equazione differenziale e vedi il suo campo di pendenze. Eulero la segue a passi dritti, e tu decidi quanto lunghi.' },
  { id: 'filtri', nome: 'Inventa un filtro', cap: 13, ch: [13], desc: 'Nove numeri da scrivere in un quadrato. L’immagine cambia subito, e toccando un pixel vedi il conto che lo ha prodotto.' },
]

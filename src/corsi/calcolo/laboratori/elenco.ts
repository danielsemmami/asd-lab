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
  { id: 'macchina', nome: 'Costruisci una macchina', cap: 1, ch: [1], desc: 'Scegli base, cifre ed esponenti e guarda quali numeri esistono.', parti: [{ id: 'retta', nome: 'I numeri che esistono' }, { id: 'formule', nome: 'Due formule uguali' }] },
  { id: 'trasforma', nome: 'Trascina una matrice', cap: 4, ch: [4, 6, 7], desc: 'Sposta le colonne e il piano si deforma, con autovettori e valori singolari.' },
  { id: 'comprimi', nome: 'Comprimi una foto', cap: 6, ch: [6], desc: 'Quanti valori singolari servono per riconoscere una foto?' },
  { id: 'curva', nome: 'Una curva fra i punti', cap: 9, ch: [3, 8, 9], desc: 'Alza il grado finché la curva impara a memoria, poi regolarizza.' },
  { id: 'zeri', nome: 'Trova lo zero', cap: 10, ch: [10], desc: 'Bisezione, Newton, secanti e punto fisso su una funzione tua.' },
  { id: 'discesa', nome: 'Scendi a valle', cap: 11, ch: [11], desc: 'Discesa del gradiente con passo, inerzia e rumore.' },
  { id: 'campo', nome: 'Segui la pendenza', cap: 12, ch: [12], desc: 'Un’equazione differenziale, il suo campo e i passi di Eulero.' },
  { id: 'filtri', nome: 'Inventa un filtro', cap: 13, ch: [13], desc: 'Nove numeri che cambiano un’immagine.' },
]

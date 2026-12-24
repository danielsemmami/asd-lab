import { FiguraAsd, FiguraCalcolo } from './figure'
import type { Corso, SchedaCorso } from './tipi'

/** I corsi dell'app. I contenuti di ciascuno si scaricano solo quando lo si apre. */
export const CORSI: (SchedaCorso & { carica: () => Promise<Corso> })[] = [
  {
    id: 'asd',
    nome: 'Algoritmi e strutture dati',
    breve: 'Algoritmi',
    descrizione: 'Ordinamenti, alberi, tabelle hash, grafi e programmazione dinamica.',
    capitoli: 14,
    colori: { fondo: '#15213a', segno: '#f7bf3c', testo: '#ffffff' },
    figura: FiguraAsd,
    carica: () => import('./asd').then((m) => m.asd),
  },
  {
    id: 'calcolo',
    nome: 'Calcolo numerico',
    breve: 'Calcolo numerico',
    descrizione: 'Errori, matrici, minimi quadrati, zeri, gradiente ed equazioni differenziali.',
    capitoli: 13,
    colori: { fondo: '#0d3b45', segno: '#f4c54a', testo: '#ffffff' },
    figura: FiguraCalcolo,
    carica: () => import('./calcolo').then((m) => m.calcolo),
  },
]
export const schedaDi = (id: string) => CORSI.find((c) => c.id === id)
export const PRIMO = CORSI[0].id

import { FiguraAsd, FiguraCalcolo } from './figure'
import type { Corso, SchedaCorso } from './tipi'

/** I corsi dell'app. I contenuti di ciascuno si scaricano solo quando lo si apre. */
export const CORSI: (SchedaCorso & { carica: () => Promise<Corso> })[] = [
  {
    id: 'asd',
    nome: 'Algoritmi e strutture dati',
    breve: 'Algoritmi',
    descrizione: 'Ordinare, cercare, attraversare grafi. Gli algoritmi si guardano lavorare e poi si rifanno a mano, un passo alla volta.',
    capitoli: 14,
    colori: { fondo: '#15213a', segno: '#f7bf3c', testo: '#ffffff' },
    figura: FiguraAsd,
    carica: () => import('./asd').then((m) => m.asd),
  },
  {
    id: 'calcolo',
    nome: 'Calcolo numerico',
    breve: 'Calcolo numerico',
    descrizione: 'Numeri finiti, matrici, minimi quadrati, discesa del gradiente. Ogni formula ha una figura da muovere e un pezzo di Python da leggere.',
    capitoli: 13,
    colori: { fondo: '#0d3b45', segno: '#f4c54a', testo: '#ffffff' },
    figura: FiguraCalcolo,
    carica: () => import('./calcolo').then((m) => m.calcolo),
  },
]
export const schedaDi = (id: string) => CORSI.find((c) => c.id === id)
export const PRIMO = CORSI[0].id

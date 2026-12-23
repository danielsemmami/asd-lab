import { asd } from '../asd'
import { schedaDi } from '../indice'
import type { Corso } from '../tipi'
import { algorithms } from './algorithms'
import { Copertina } from './componenti/Copertina'
import { aree, chapters, edges, tinte } from './content/capitoli'
import { LEZIONI } from './content/lezioni'
import { FIGURE } from './figure'

export const calcolo: Corso = {
  ...asd,
  scheda: schedaDi('calcolo')!,
  chapters,
  algorithms,
  edges,
  tinte,
  aree,
  lessons: Object.fromEntries(LEZIONI.map((l) => [l.n, l])),
  figure: FIGURE,
  testi: 'dollari',
  codice: { rientro: 4, apre: 'def ', python: true },
  parole: { algoritmo: 'metodo', algoritmi: 'metodi', Algoritmi: 'Metodi' },
  Dati: undefined,
  Gioco: undefined,
  Copertina,
}

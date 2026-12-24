import { FlaskConical, ListChecks, Palette, PlayCircle, Sigma } from 'lucide-react'
import { lazy } from 'react'
import { algoDi } from '../attivo'
import { schedaDi } from '../indice'
import type { Corso } from '../tipi'
import { algorithms } from './algorithms'
import { Anteprima } from './componenti/Anteprima'
import { Copertina } from './componenti/Copertina'
import { ArteFormato } from './componenti/Locandine'
import { BUGS } from './content/bugs'
import { aree, chapters, edges, tinte } from './content/capitoli'
import { FATTI } from './content/fatti'
import { FORMATI, SETTIMANE } from './content/formati'
import { LEZIONI } from './content/lezioni'
import { MISTERI } from './content/misteri'
import { PUZZLE } from './content/puzzle'
import { PROVE, PROVE_APPUNTI, QUESITI } from './content/quesiti'
import { RAGIONAMENTI } from './content/ragionamenti'
import { traguardi } from './content/traguardi'
import { FIGURE } from './figure'
import { componi, daId, generators } from './generatori'
import { GIOCHI } from './giochi/elenco'
import { LABORATORI } from './laboratori/elenco'
import { lampo } from './lampo'
import { makeRng } from '../../lib/rng'
import Home from './pagine/Home'

/** Prove con le domande sempre uguali, solo le risposte cambiano ordine. */
const prova = (gruppo: string, nome: string, nota: string) => (ids: string[], i: number) => ({
  id: `${gruppo}${i + 1}`,
  nome: `${nome} ${i + 1}`,
  nota: `${ids.length} domande, ${nota}`,
  domande: () => {
    const g = makeRng()
    return ids.map((id) => daId(g, id))
  },
})

export const calcolo: Corso = {
  scheda: schedaDi('calcolo')!,
  chapters,
  algorithms,
  generators,
  lessons: Object.fromEntries(LEZIONI.map((l) => [l.n, l])),
  facts: FATTI,
  quesiti: QUESITI,
  edges,
  tinte,
  bugs: BUGS,
  puzzles: PUZZLE,
  proofs: RAGIONAMENTI,
  mysteries: MISTERI,
  formati: FORMATI,
  settimane: SETTIMANE,
  aree,
  traguardi,
  esame: {
    quante: 20,
    minuti: 40,
    scelteQuante: [10, 20, 30],
    scelteMinuti: [20, 40, 60, 90],
    intro: 'Venti domande a tre risposte, una sola giusta. Dentro ci sono teoria, conti brevi e righe di Python da leggere. Alla fine trovi le spiegazioni, un voto e i capitoli da rivedere.',
    compiti: [...PROVE_APPUNTI.map(prova('simulazione', 'Simulazione', 'su tutto il programma')), ...PROVE.map(prova('compito', 'Compito', 'con teoria, conti e codice'))],
    componi,
  },
  lampo,
  testi: 'dollari',
  codice: { rientro: 4, apre: 'def ', python: true },
  parole: { algoritmo: 'metodo', algoritmi: 'metodi', Algoritmi: 'Metodi' },
  laboratori: LABORATORI.map(({ id, nome, ch }) => ({ id, nome, ch })),
  principale: { to: '/metodi', nome: 'Metodi', icona: PlayCircle, tinta: '#cde8e4', extra: 'algoritmi animazioni guarda passo per passo' },
  menu: [
    { to: '/domande', nome: 'Domande d’esame', icona: ListChecks, tinta: '#fbe3ea', extra: 'quiz crocette simulazioni' },
    { to: '/formulario', nome: 'Formulario', icona: Sigma, tinta: '#fbefc8', extra: 'formule riassunto stampa' },
    { to: '/laboratorio', nome: 'Laboratori', icona: FlaskConical, tinta: '#d2efe1', extra: 'grafici funzioni foto' },
    { to: '/arte', nome: 'Bacini di Newton', icona: Palette, tinta: '#e1e2f4', extra: 'arte frattale disegno' },
  ],
  altreVoci: [],
  figure: FIGURE,
  giochi: GIOCHI,
  rotte: [
    { path: 'metodi', el: lazy(() => import('./pagine/Metodi')) },
    { path: 'domande', el: lazy(() => import('./pagine/Domande')) },
    { path: 'formulario', el: lazy(() => import('./pagine/Formulario')) },
    { path: 'laboratorio', el: lazy(() => import('./pagine/Laboratori')) },
    { path: 'laboratorio/:tab', el: lazy(() => import('./pagine/Laboratori')) },
    { path: 'arte', el: lazy(() => import('./pagine/Arte')) },
  ],
  Home,
  Copertina,
  ArteFormato,
  Anteprima: ({ id }) => <Anteprima algo={algoDi(id)!} />,
}

import { FlaskConical, Palette, PlayCircle, Table2 } from 'lucide-react'
import { lazy } from 'react'
import { gensComponi } from '../../exercises/componi'
import type { Rng } from '../../lib/types'
import { algoDi } from '../attivo'
import { schedaDi } from '../indice'
import type { Corso, Tinta } from '../tipi'
import { Ladder } from './arena/Ladder'
import { Tombola } from './arena/Tombola'
import { ChapterCover } from './components/ChapterCover'
import { FormatArt } from './components/FormatArt'
import { BUGS } from './content/bugs'
import { algorithms, chapters } from './content/chapters'
import { COST_IDS, COST_OPS, COST_TEX } from './content/costi'
import { FACTS } from './content/facts'
import { FORMATS, WEEK_THEMES } from './content/formati'
import { LESSONS } from './content/lessons'
import { MAP_EDGES } from './content/map'
import { MYSTERIES } from './content/mystery'
import { PROOFS } from './content/proofs'
import { PUZZLES } from './content/puzzles'
import { traguardi } from './content/traguardi'
import { generators } from './exercises'
import { Tavolo } from './giocattoli/Banco'
import { GIOCHI, giocoDi, type GiocoId } from './giocattoli/tipi'
import { WIDGETS } from './lesson/widgets'
import { scritto } from './scritto'
import Home from './pages/Home'
import { Dati } from './viz/Dati'
import { Anteprima } from './viz/Mini'

const PINK = '#ee829c'
const BLUE = '#1c73b3'
const YELLOW = '#f7bf3c'
const GREEN = '#6fc27a'
const ORANGE = '#f29c55'
const VIOLET = '#7550cf'
const TEAL = '#4fc0b5'
const RED = '#d03a28'
const SOFT: Record<string, string> = { [PINK]: '#fbe6eb', [BLUE]: '#d3ecfc', [YELLOW]: '#fff1c4', [GREEN]: '#d9f5cd', [ORANGE]: '#ffe6d1', [VIOLET]: '#e8dffd', [TEAL]: '#cdf3ec', [RED]: '#ffddd6' }
const COPPIE: [string, string][] = [
  [PINK, YELLOW],
  [BLUE, PINK],
  [ORANGE, BLUE],
  [GREEN, VIOLET],
  [VIOLET, YELLOW],
  [TEAL, PINK],
  [YELLOW, BLUE],
  [RED, TEAL],
  [BLUE, YELLOW],
  [PINK, GREEN],
  [GREEN, ORANGE],
  [ORANGE, VIOLET],
  [VIOLET, GREEN],
  [TEAL, ORANGE],
]
const tinte: Record<number, Tinta> = Object.fromEntries(COPPIE.map(([ink, ink2], i) => [i + 1, { ink, ink2, soft: SOFT[ink] }]))

function lampo(r: Rng, capitoli: number[], usate: Set<string>) {
  const ops = COST_OPS.filter((o) => !capitoli.length || capitoli.includes(o.ch))
  const nuove = ops.filter((x) => !usate.has(x.t))
  if (!nuove.length) return null
  const o = r.pick(nuove)
  const others = r.sample(COST_IDS.filter((c) => c !== o.c && c !== 'nP' && c !== 'kar'), 2)
  const opts = r.shuffle([o.c, ...others])
  return { id: o.t, q: o.t, math: true, opts: opts.map((c) => COST_TEX[c]), ok: opts.indexOf(o.c), why: '' }
}

export const asd: Corso = {
  scheda: schedaDi('asd')!,
  chapters,
  algorithms,
  generators,
  lessons: LESSONS,
  facts: FACTS,
  quesiti: [],
  edges: MAP_EDGES,
  tinte,
  bugs: BUGS,
  puzzles: PUZZLES,
  proofs: PROOFS,
  mysteries: MYSTERIES,
  formati: FORMATS,
  settimane: WEEK_THEMES,
  aree: [
    { id: 'ordine', nome: 'Ricerca e ordinamento', ch: [1, 2, 3] },
    { id: 'strutture', nome: 'Alberi, hash, heap', ch: [4, 5, 6, 7, 8, 9] },
    { id: 'tecniche', nome: 'Tecniche', ch: [10] },
    { id: 'grafi', nome: 'Grafi', ch: [11, 12, 13, 14] },
  ],
  traguardi,
  scritto,
  esame: {
    titolo: 'Ripasso a tempo',
    quante: 12,
    minuti: 45,
    scelteQuante: [8, 12, 16, 20],
    scelteMinuti: [20, 45, 60, 90],
    intro: 'Esercizi brevi presi da tutti i capitoli, con un orologio che scorre. Va bene quando hai meno di un’ora e vuoi vedere quali argomenti hai lasciato indietro.',
    componi: gensComponi(generators),
  },
  lampo,
  testi: 'chiaro',
  codice: { rientro: 4, apre: 'function' },
  parole: { algoritmo: 'algoritmo', algoritmi: 'algoritmi', Algoritmi: 'Algoritmi' },
  laboratori: [
    { id: 'gara', nome: 'Gara degli ordinamenti', ch: [3] },
    { id: 'pivot', nome: 'Il pivot di QuickSort', ch: [3], label: { 3: 'Cambia il pivot di QuickSort' } },
    { id: 'strutture', nome: 'Costruisci un albero', ch: [5, 6, 8, 9], label: { 5: 'Costruisci un albero di ricerca', 6: 'Costruisci un albero AVL', 8: 'Costruisci uno heap', 9: 'Unisci gli insiemi' } },
    { id: 'hash', nome: 'Riempi una tabella hash', ch: [7] },
    { id: 'grafi', nome: 'Disegna un grafo', ch: [11, 12, 13, 14], label: { 12: 'Disegna un grafo ed esploralo con BFS e DFS', 13: 'Disegna un grafo e prova Kruskal e Prim', 14: 'Disegna un grafo e cerca la strada più corta' } },
  ],
  principale: { to: '/algoritmi', nome: 'Algoritmi', icona: PlayCircle, tinta: '#f7dd95', extra: 'animazioni giochini guarda interattivo' },
  menu: [
    { to: '/costi', nome: 'Tabella dei costi', icona: Table2, tinta: '#b1e0da', extra: 'complessità' },
    { to: '/laboratorio', nome: 'Laboratori', icona: FlaskConical, tinta: '#f5c9d3' },
    { to: '/arte', nome: 'Disegno che cresce', icona: Palette, tinta: '#f5c9d3', extra: 'arte' },
  ],
  altreVoci: GIOCHI.map((g) => ({ nome: g.nome, tipo: 'Giochino', to: `/algoritmi?gioco=${g.id}`, extra: `${g.invito} ${g.algo}` })),
  figure: WIDGETS,
  giochi: { tombola: { el: Tombola, wide: true }, scala: { el: Ladder, wide: true } },
  rotte: [
    { path: 'algoritmi', el: lazy(() => import('./pages/Algorithms')) },
    { path: 'giochi/:id', el: lazy(() => import('./pages/Games')) },
    { path: 'costi', el: lazy(() => import('./pages/Costs')) },
    { path: 'laboratorio', el: lazy(() => import('./pages/Labs')) },
    { path: 'laboratorio/:tab', el: lazy(() => import('./pages/Labs')) },
    { path: 'arte', el: lazy(() => import('./pages/Art')) },
  ],
  Home,
  Copertina: ChapterCover,
  ArteFormato: FormatArt,
  Anteprima: ({ id }) => <Anteprima algo={algoDi(id)!} />,
  Dati,
  Gioco: { di: giocoDi, El: ({ id }) => <Tavolo id={id as GiocoId} titolo="h2" /> },
}

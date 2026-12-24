import type { Achievement } from '../../tipi'
import { svolte } from '../../../scritto/esiti'
import { scritto } from '../scritto'

const tipiFatti = (p: Parameters<Achievement['got']>[0]) => scritto.tipi.filter((t) => scritto.famiglie.some((f) => f.tipo === t.n && svolte(p, f) > 0)).length
export const traguardi: Achievement[] = [
  { id: 'compito4', title: 'Uno per tipo', desc: 'Un esercizio d’esame svolto per ognuno dei quattro tipi.', icon: 'BadgeCheck', goal: 4, got: tipiFatti },
  { id: 'compitoTutto', title: 'Niente sorprese', desc: 'Hai svolto almeno un esercizio d’esame di ogni argomento.', icon: 'Library', goal: scritto.famiglie.length, got: (p) => scritto.famiglie.filter((f) => svolte(p, f) > 0).length },
  { id: 'explorer', title: 'Esploratore', desc: 'Hai aperto 10 algoritmi diversi.', icon: 'Compass', goal: 10, got: (p) => Object.keys(p.seen).length },
  { id: 'collector', title: 'Collezionista', desc: 'Hai aperto 30 algoritmi diversi.', icon: 'Library', goal: 30, got: (p) => Object.keys(p.seen).length },
  { id: 'mani', title: 'Mani in pasta', desc: 'Una partita perfetta in ognuno dei dieci giochini.', icon: 'Bean', goal: 10, got: (p) => Object.keys(p.flags).filter((k) => k.startsWith('gioco:')).length },
  { id: 'gamer', title: 'Sala giochi', desc: 'Una partita a ciascuno dei tre minigiochi a tempo.', icon: 'Gamepad2', goal: 3, got: (p) => ['lampo', 'indovina', 'verofalso'].filter((g) => p.best[g] !== undefined).length },
  { id: 'bug', title: 'Occhio di falco', desc: 'Una caccia al bug finita senza errori.', icon: 'Target', goal: 1, got: (p) => (p.flags.bugPerfect ?? 0) },
  { id: 'pezzi', title: 'Rimontaggio', desc: 'Hai ricomposto 10 algoritmi diversi.', icon: 'Compass', goal: 10, got: (p) => Object.keys(p.flags).filter((k) => k.startsWith('pezzi:')).length },
  { id: 'pila20', title: 'Stack overflow', desc: 'Una pila alta 20 fogli.', icon: 'Mountain', goal: 20, got: (p) => (p.best.pila ?? 0) },
  { id: 'mystery', title: 'Al primo indizio', desc: 'Un algoritmo misterioso indovinato con un solo indizio.', icon: 'Sparkles', goal: 5, got: (p) => (p.best.mistero ?? 0) },
  { id: 'dimostra10', title: 'Come volevasi dimostrare', desc: 'Hai ricostruito 10 dimostrazioni.', icon: 'Square', goal: 10, got: (p) => Object.keys(p.flags).filter((k) => k.startsWith('dimostra:')).length },
  { id: 'tombola', title: 'Tombola!', desc: '700 punti alla tombola dei costi.', icon: 'Bean', goal: 700, got: (p) => (p.best.tombola ?? 0) },
  { id: 'scala15', title: 'In cima', desc: '15 funzioni a posto sulla scala di crescita.', icon: 'Mountain', goal: 15, got: (p) => (p.best.scala ?? 0) },
  { id: 'artist', title: 'Occhio da artista', desc: 'Hai fatto partire un’onda nel disegno che cresce.', icon: 'Palette', goal: 1, got: (p) => (p.flags.art ?? 0) },
  { id: 'paesaggio', title: 'Quattro strade', desc: 'Hai provato i quattro algoritmi sul grafo della pagina iniziale.', icon: 'Compass', goal: 4, got: (p) => Object.keys(p.flags).filter((k) => k.startsWith('segreto:grafo-')).length },
]

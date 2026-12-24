import type { Achievement } from '../../tipi'

const bandiere = (inizio: string) => (p: { flags: Record<string, number> }) => Object.keys(p.flags).filter((k) => k.startsWith(inizio)).length
export const traguardi: Achievement[] = [
  { id: 'explorer', title: 'Esploratore', desc: 'Hai aperto 8 metodi diversi.', icon: 'Compass', goal: 8, got: (p) => Object.keys(p.seen).length },
  { id: 'collector', title: 'Cassetta degli attrezzi', desc: 'Hai aperto tutti i 21 metodi.', icon: 'Library', goal: 21, got: (p) => Object.keys(p.seen).length },
  { id: 'domande50', title: 'Cinquanta domande', desc: 'Hai risposto bene a 50 domande d’esame diverse.', icon: 'BookOpen', goal: 50, got: (p) => Object.entries(p.carte).filter(([k, v]) => k.startsWith('q:') && v.b > 0).length },
  { id: 'domande384', title: 'La raccolta intera', desc: 'Hai risposto bene a tutte le domande d’esame.', icon: 'Library', goal: 384, got: (p) => Object.entries(p.carte).filter(([k, v]) => k.startsWith('q:') && v.b > 0).length },
  { id: 'golf', title: 'Diciannovesima buca', desc: 'Hai finito le cinque buche del golf in discesa.', icon: 'Mountain', goal: 5, got: bandiere('golf:') },
  { id: 'golf1', title: 'Buca in uno', desc: 'Una buca del golf con un colpo solo.', icon: 'Target', goal: 1, got: (p) => p.flags.bucaInUno ?? 0 },
  { id: 'domino', title: 'Catena lunga', desc: 'Una catena di sei matrici al domino.', icon: 'Layers', goal: 6, got: (p) => p.flags.dominoCatena ?? 0 },
  { id: 'zero', title: 'Meglio della bisezione', desc: 'Hai trovato 10 zeri con meno tentativi della bisezione.', icon: 'Zap', goal: 10, got: (p) => p.flags.zeroVinti ?? 0 },
  { id: 'occhio', title: 'Occhio clinico', desc: 'Una retta a occhio giusta al 99 per cento.', icon: 'Target', goal: 99, got: (p) => p.flags.occhioMigliore ?? 0 },
  { id: 'bug', title: 'Occhio di falco', desc: 'Una caccia al bug finita senza errori.', icon: 'Target', goal: 1, got: (p) => p.flags.bugPerfect ?? 0 },
  { id: 'pezzi', title: 'Rimontaggio', desc: 'Hai ricomposto 10 metodi diversi.', icon: 'Compass', goal: 10, got: bandiere('pezzi:') },
  { id: 'dimostra10', title: 'Come volevasi dimostrare', desc: 'Hai ricostruito 10 fra dimostrazioni e svolgimenti.', icon: 'Square', goal: 10, got: bandiere('dimostra:') },
  { id: 'mystery', title: 'Al primo indizio', desc: 'Un metodo misterioso indovinato con un solo indizio.', icon: 'Sparkles', goal: 5, got: (p) => p.best.mistero ?? 0 },
  { id: 'pila20', title: 'Pila di appunti', desc: 'Una pila alta 20 fogli.', icon: 'Mountain', goal: 20, got: (p) => p.best.pila ?? 0 },
  { id: 'trenta', title: 'Trenta', desc: 'Una prova d’esame senza nemmeno un errore.', icon: 'Crown', goal: 1, got: (p) => p.exams.filter((e) => e.total >= 20 && e.score === e.total).length },
  { id: 'artist', title: 'Bacini', desc: 'Hai spostato una radice nei bacini di Newton.', icon: 'Palette', goal: 1, got: (p) => p.flags.art ?? 0 },
]

import { corso, perCorso } from '../corsi/attivo'
import type { Achievement } from '../corsi/tipi'
import { readKey, type Progress } from './progress'

/* ----------------------------------------------------------------- livelli */
// ogni insieme di numeri contiene il precedente
const LIVELLI = ['Zero', 'Naturale', 'Intero', 'Razionale', 'Algebrico', 'Reale', 'Complesso', 'Quaternione', 'Ottonione', 'Infinito']

export function levelFor(xp: number) {
  let n = 0
  let from = 0
  let step = 100
  while (xp >= from + step && n < LIVELLI.length - 1) {
    from += step
    step = Math.round(step * 1.45)
    n++
  }
  return { n: n + 1, name: LIVELLI[n], from, to: from + step }
}

/* --------------------------------------------------------------- traguardi */
export const totalOk = (p: Progress) => Object.values(p.topics).reduce((s, t) => s + t.correct, 0)
export const totalTries = (p: Progress) => Object.values(p.topics).reduce((s, t) => s + t.tries, 0)
const lessonsRead = (p: Progress) => Object.values(corso.lessons).filter((l) => l.sections.every((_, j) => p.lette[readKey(l.n, j)])).length

/** Traguardi di tutti i corsi, più quelli propri del corso aperto. */
export const traguardi = perCorso<Achievement[]>((c) => {
  const n = c.chapters.length
  return [
    { id: 'first', title: 'Si parte', desc: 'La tua prima risposta giusta.', icon: 'Sparkles', goal: 1, got: (p) => totalOk(p) },
    { id: 'ten', title: 'Prime dieci', desc: '10 risposte giuste in totale.', icon: 'Target', goal: 10, got: (p) => totalOk(p) },
    { id: 'hundred', title: 'Cento', desc: '100 risposte giuste in totale.', icon: 'Medal', goal: 100, got: (p) => totalOk(p) },
    { id: 'fivehundred', title: 'Cinquecento', desc: '500 risposte giuste.', icon: 'Trophy', goal: 500, got: (p) => totalOk(p) },
    { id: 'combo5', title: 'In serie', desc: '5 risposte giuste di fila.', icon: 'Flame', goal: 5, got: (p) => p.bestCombo },
    { id: 'combo15', title: 'Tutto liscio', desc: '15 risposte giuste di fila.', icon: 'Zap', goal: 15, got: (p) => p.bestCombo },
    { id: 'days3', title: 'Abitudine', desc: '3 giorni di studio consecutivi.', icon: 'CalendarCheck', goal: 3, got: (_, s) => s },
    { id: 'days7', title: 'Settimana piena', desc: '7 giorni consecutivi.', icon: 'CalendarHeart', goal: 7, got: (_, s) => s },
    { id: 'allch', title: 'Giro completo', desc: `Almeno un esercizio giusto in ognuno dei ${n} capitoli.`, icon: 'Map', goal: n, got: (p) => (p.flags.chaptersDone ?? 0) },
    { id: 'exam1', title: 'Prova generale', desc: 'Hai consegnato la tua prima prova d’esame.', icon: 'GraduationCap', goal: 1, got: (p) => p.exams.length },
    { id: 'exam18', title: 'Passato', desc: 'Una prova d’esame con almeno 18.', icon: 'BadgeCheck', goal: 18, got: (p) => Math.max(0, ...p.exams.map((e) => Math.round((e.score / e.total) * 30))) },
    { id: 'exam27', title: 'Da 27 in su', desc: 'Una prova d’esame con almeno 27.', icon: 'Crown', goal: 27, got: (p) => Math.max(0, ...p.exams.map((e) => Math.round((e.score / e.total) * 30))) },
    { id: 'lab', title: 'Curiosità', desc: 'Hai provato 3 laboratori diversi.', icon: 'FlaskConical', goal: 3, got: (p) => Object.keys(p.flags).filter((k) => k.startsWith('lab:')).length },
    { id: 'daily', title: 'Un po’ ogni giorno', desc: 'Hai finito gli esercizi di un giorno.', icon: 'Sun', goal: 1, got: (p) => (p.flags.dailyDone ?? 0) },
    { id: 'daily7', title: 'Abbonato', desc: 'Hai finito gli esercizi di 7 giorni.', icon: 'CalendarCheck', goal: 7, got: (p) => (p.flags.dailyDone ?? 0) },
    { id: 'missions', title: 'Dieci obiettivi', desc: 'Hai raggiunto 10 piccoli obiettivi.', icon: 'BadgeCheck', goal: 10, got: (p) => (p.flags.missioni ?? 0) },
    { id: 'week', title: 'Settimana corta', desc: 'Hai superato la prova di una settimana.', icon: 'Medal', goal: 1, got: (p) => (p.flags.settimane ?? 0) },
    { id: 'voto1', title: 'Primo voto', desc: 'Il primo voto sul tuo libretto.', icon: 'GraduationCap', goal: 1, got: (p) => Object.keys(p.libretto).length },
    { id: 'lode', title: 'Trenta e lode', desc: 'Una lode sul libretto.', icon: 'Crown', goal: 1, got: (p) => Object.values(p.libretto).filter((x) => x.lode).length },
    { id: 'libretto', title: 'Libretto pieno', desc: `Hai un voto per tutti e ${n} i capitoli.`, icon: 'Library', goal: n, got: (p) => Object.keys(p.libretto).length },
    { id: 'ghost', title: 'Più veloce di te', desc: 'Hai battuto il tuo fantasma.', icon: 'Zap', goal: 1, got: (p) => (p.flags.fantasma ?? 0) },
    { id: 'studio', title: 'Lettore', desc: 'Una lezione letta fino in fondo.', icon: 'BookOpen', goal: 1, got: (p) => lessonsRead(p) },
    { id: 'studio14', title: 'Tutta la teoria', desc: `Hai letto tutte e ${n} le lezioni.`, icon: 'Library', goal: n, got: (p) => lessonsRead(p) },
    { id: 'carte50', title: 'Memoria lunga', desc: '50 carte imparate.', icon: 'Layers', goal: 50, got: (p) => Object.entries(p.carte).filter(([k, c]) => c.b >= 3 && !k.startsWith('q:')).length },
    { id: 'duello', title: 'Rivali', desc: 'Una partita a Testa a testa.', icon: 'Swords', goal: 1, got: (p) => (p.best.duello ?? 0) },
    { id: 'sfida1', title: 'Prima vittoria', desc: 'Hai vinto una sfida online.', icon: 'Trophy', goal: 1, got: (p) => (p.flags.sfideVinte ?? 0) },
    { id: 'sfida10', title: 'Dieci vittorie', desc: 'Hai vinto 10 sfide online.', icon: 'Crown', goal: 10, got: (p) => (p.flags.sfideVinte ?? 0) },
    { id: 'level5', title: 'A metà strada', desc: 'Sei al livello 5.', icon: 'Mountain', goal: 5, got: (p) => (p.xp > 0 ? levelFor(p.xp).n : 0) },
    { id: 'level10', title: 'Leggenda', desc: 'Sei al livello 10.', icon: 'Gem', goal: 10, got: (p) => (p.xp > 0 ? levelFor(p.xp).n : 0) },
    ...c.traguardi,
  ]
})

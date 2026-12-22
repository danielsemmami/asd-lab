import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { bus } from './bus'
import { ripulisci } from './unione'

export interface TopicStat {
  tries: number
  correct: number
  streak: number // risposte giuste consecutive
  last: number
}

export interface DayLog {
  xp: number
  ok: number
  tries: number
}

/** Conteggi della giornata, per le missioni: si azzerano al primo evento del giorno dopo. */
export interface Today {
  day: string
  ok: number
  combo: number // serie migliore di oggi
  moves: number // mosse giuste nei "Prova tu"
  ch: Record<number, number> // esercizi giusti per capitolo
  games: Record<string, number> // partite per formato
}

export interface Voto {
  v: number // trentesimi
  lode: boolean
  date: number
}

export interface Progress {
  xp: number
  days: string[] // giorni di studio (YYYY-MM-DD)
  topics: Record<string, TopicStat> // per tipo di esercizio o `algo:id`
  seen: Record<string, number> // algoritmi aperti
  exams: { date: number; score: number; total: number }[]
  log: Record<string, DayLog> // storico giornaliero, per i grafici
  ach: Record<string, number> // traguardi sbloccati (timestamp)
  flags: Record<string, number> // contatori vari (laboratori, giochi, record)
  best: Record<string, number> // record dei minigiochi
  sound: boolean
  vibra: boolean // vibrazione del telefono sulle risposte
  bestCombo: number
  today: Today
  daily: Record<string, number[]> // sfide del giorno: esito (1/0) di ogni esercizio
  libretto: Record<number, Voto> // voti accettati, per capitolo
  tentativi: Record<number, number> // prove sostenute, per capitolo
  ghost: number[] // tempi intermedi (s) della corsa migliore
  lette: Record<string, number> // sezioni di teoria lette, `capitolo:sezione` (timestamp)
  carte: Record<string, Carta> // scatole delle carte da ripassare, `capitolo:indice`
  esame: string // data dell'esame (YYYY-MM-DD), vuota se non impostata
  esameT: number // quando è stata scelta la data (timestamp): tra due dispositivi vale l'ultima
  piano: { day: string; esame: string; ids: string[] } // attività fissate per oggi dal piano d'esame
  azzerato: number // ultimo azzeramento (timestamp)
}

/** Ripetizione dilazionata: scatola 0-5 e giorno in cui la carta torna. */
export interface Carta {
  b: number
  due: string
  t?: string // giorno dell'ultimo ripasso
}
export const readKey = (chapter: number, section: number) => `${chapter}:${section}`

/** Copia sul dispositivo. Senza account: i progressi raccolti prima che gli account esistessero. */
export const chiaveProgressi = (conto = '') => `asd-lab-progress-v1${conto && `:${conto}`}`
const noToday = (day = ''): Today => ({ day, ok: 0, combo: 0, moves: 0, ch: {}, games: {} })
export const emptyProgress: Progress = { xp: 0, days: [], topics: {}, seen: {}, exams: [], log: {}, ach: {}, flags: {}, best: {}, sound: false, vibra: true, bestCombo: 0, today: noToday(), daily: {}, libretto: {}, tentativi: {}, ghost: [], lette: {}, carte: {}, esame: '', esameT: 0, piano: { day: '', esame: '', ids: [] }, azzerato: 0 }
const empty = emptyProgress

export function caricaProgressi(conto = ''): Progress {
  try {
    return ripulisci(JSON.parse(localStorage.getItem(chiaveProgressi(conto)) ?? 'null'), empty)
  } catch {
    return empty
  }
}

export const dayKey = (d = new Date()) => {
  const z = new Date(d.getTime() - d.getTimezoneOffset() * 60000)
  return z.toISOString().slice(0, 10)
}

/* -------------------------------------------------------------- livelli */
const LEVELS = ['Matricola', 'Apprendista', 'Smanettone', 'Ricorsivo', 'Divide-et-impera', 'Dinamico', 'Greedy consapevole', 'Maestro dei grafi', 'Pronto per l’esame', 'Leggenda di ASD']

export function levelFor(xp: number) {
  let n = 0
  let from = 0
  let step = 100
  while (xp >= from + step && n < LEVELS.length - 1) {
    from += step
    step = Math.round(step * 1.45)
    n++
  }
  return { n: n + 1, name: LEVELS[n], from, to: from + step }
}

/* ------------------------------------------------------------- traguardi */
export interface Achievement {
  id: string
  title: string
  desc: string
  icon: string // nome icona lucide
  goal: number
  got: (p: Progress, streak: number) => number // si sblocca quando arriva a goal
}

export const totalOk = (p: Progress) => Object.values(p.topics).reduce((s, t) => s + t.correct, 0)
export const totalTries = (p: Progress) => Object.values(p.topics).reduce((s, t) => s + t.tries, 0)

/** Sezioni di ogni lezione: servono a sapere quando è letta tutta (un test controlla che restino allineate). */
export const LESSON_SECTIONS = [6, 6, 7, 4, 5, 4, 5, 4, 5, 6, 3, 5, 5, 6]
const lessonsRead = (p: Progress) => LESSON_SECTIONS.filter((k, i) => Array.from({ length: k }, (_, j) => p.lette[readKey(i + 1, j)]).every(Boolean)).length

export const ACHIEVEMENTS: Achievement[] = [
  { id: 'first', title: 'Si parte', desc: 'La tua prima risposta giusta.', icon: 'Sparkles', goal: 1, got: (p) => totalOk(p) },
  { id: 'ten', title: 'Prime dieci', desc: '10 risposte giuste in totale.', icon: 'Target', goal: 10, got: (p) => totalOk(p) },
  { id: 'hundred', title: 'Cento', desc: '100 risposte giuste in totale.', icon: 'Medal', goal: 100, got: (p) => totalOk(p) },
  { id: 'fivehundred', title: 'Cinquecento', desc: '500 risposte giuste.', icon: 'Trophy', goal: 500, got: (p) => totalOk(p) },
  { id: 'combo5', title: 'In serie', desc: '5 risposte giuste di fila.', icon: 'Flame', goal: 5, got: (p) => p.bestCombo },
  { id: 'combo15', title: 'Tutto liscio', desc: '15 risposte giuste di fila.', icon: 'Zap', goal: 15, got: (p) => p.bestCombo },
  { id: 'days3', title: 'Abitudine', desc: '3 giorni di studio consecutivi.', icon: 'CalendarCheck', goal: 3, got: (_, s) => s },
  { id: 'days7', title: 'Settimana piena', desc: '7 giorni consecutivi.', icon: 'CalendarHeart', goal: 7, got: (_, s) => s },
  { id: 'explorer', title: 'Esploratore', desc: 'Hai aperto 10 algoritmi diversi.', icon: 'Compass', goal: 10, got: (p) => Object.keys(p.seen).length },
  { id: 'collector', title: 'Collezionista', desc: 'Hai aperto 30 algoritmi diversi.', icon: 'Library', goal: 30, got: (p) => Object.keys(p.seen).length },
  { id: 'allch', title: 'Giro completo', desc: 'Almeno un esercizio giusto in ognuno dei 14 capitoli.', icon: 'Map', goal: 14, got: (p) => (p.flags.chaptersDone ?? 0) },
  { id: 'exam1', title: 'Prova generale', desc: 'Hai consegnato la tua prima prova d’esame.', icon: 'GraduationCap', goal: 1, got: (p) => p.exams.length },
  { id: 'exam18', title: 'Passato', desc: 'Una prova d’esame con almeno 18.', icon: 'BadgeCheck', goal: 18, got: (p) => Math.max(0, ...p.exams.map((e) => Math.round((e.score / e.total) * 30))) },
  { id: 'exam27', title: 'Da 27 in su', desc: 'Una prova d’esame con almeno 27.', icon: 'Crown', goal: 27, got: (p) => Math.max(0, ...p.exams.map((e) => Math.round((e.score / e.total) * 30))) },
  { id: 'lab', title: 'Curiosità', desc: 'Hai provato 3 laboratori diversi.', icon: 'FlaskConical', goal: 3, got: (p) => Object.keys(p.flags).filter((k) => k.startsWith('lab:')).length },
  { id: 'mani', title: 'Mani in pasta', desc: 'Una partita perfetta in ognuno dei dieci giochini.', icon: 'Bean', goal: 10, got: (p) => Object.keys(p.flags).filter((k) => k.startsWith('gioco:')).length },
  { id: 'gamer', title: 'Sala giochi', desc: 'Una partita a ciascuno dei tre minigiochi a tempo.', icon: 'Gamepad2', goal: 3, got: (p) => ['lampo', 'indovina', 'verofalso'].filter((g) => p.best[g] !== undefined).length },
  { id: 'daily', title: 'Un po’ ogni giorno', desc: 'Hai finito gli esercizi di un giorno.', icon: 'Sun', goal: 1, got: (p) => (p.flags.dailyDone ?? 0) },
  { id: 'daily7', title: 'Abbonato', desc: 'Hai finito gli esercizi di 7 giorni.', icon: 'CalendarCheck', goal: 7, got: (p) => (p.flags.dailyDone ?? 0) },
  { id: 'missions', title: 'Dieci obiettivi', desc: 'Hai raggiunto 10 piccoli obiettivi.', icon: 'BadgeCheck', goal: 10, got: (p) => (p.flags.missioni ?? 0) },
  { id: 'week', title: 'Settimana corta', desc: 'Hai superato la prova di una settimana.', icon: 'Medal', goal: 1, got: (p) => (p.flags.settimane ?? 0) },
  { id: 'voto1', title: 'Primo voto', desc: 'Il primo voto sul tuo libretto.', icon: 'GraduationCap', goal: 1, got: (p) => Object.keys(p.libretto).length },
  { id: 'lode', title: 'Trenta e lode', desc: 'Una lode sul libretto.', icon: 'Crown', goal: 1, got: (p) => Object.values(p.libretto).filter((x) => x.lode).length },
  { id: 'libretto', title: 'Libretto pieno', desc: 'Hai un voto per tutti e 14 i capitoli.', icon: 'Library', goal: 14, got: (p) => Object.keys(p.libretto).length },
  { id: 'bug', title: 'Occhio di falco', desc: 'Una caccia al bug finita senza errori.', icon: 'Target', goal: 1, got: (p) => (p.flags.bugPerfect ?? 0) },
  { id: 'pezzi', title: 'Rimontaggio', desc: 'Hai ricomposto 10 algoritmi diversi.', icon: 'Compass', goal: 10, got: (p) => Object.keys(p.flags).filter((k) => k.startsWith('pezzi:')).length },
  { id: 'pila20', title: 'Stack overflow', desc: 'Una pila alta 20 fogli.', icon: 'Mountain', goal: 20, got: (p) => (p.best.pila ?? 0) },
  { id: 'ghost', title: 'Più veloce di te', desc: 'Hai battuto il tuo fantasma.', icon: 'Zap', goal: 1, got: (p) => (p.flags.fantasma ?? 0) },
  { id: 'mystery', title: 'Al primo indizio', desc: 'Un algoritmo misterioso indovinato con un solo indizio.', icon: 'Sparkles', goal: 5, got: (p) => (p.best.mistero ?? 0) },
  { id: 'studio', title: 'Lettore', desc: 'Una lezione letta fino in fondo.', icon: 'BookOpen', goal: 1, got: (p) => lessonsRead(p) },
  { id: 'studio14', title: 'Tutta la teoria', desc: 'Hai letto tutte e 14 le lezioni.', icon: 'Library', goal: 14, got: (p) => lessonsRead(p) },
  { id: 'carte50', title: 'Memoria lunga', desc: '50 carte imparate.', icon: 'Layers', goal: 50, got: (p) => Object.values(p.carte).filter((c) => c.b >= 3).length },
  { id: 'dimostra10', title: 'Come volevasi dimostrare', desc: 'Hai ricostruito 10 dimostrazioni.', icon: 'Square', goal: 10, got: (p) => Object.keys(p.flags).filter((k) => k.startsWith('dimostra:')).length },
  { id: 'tombola', title: 'Tombola!', desc: '700 punti alla tombola dei costi.', icon: 'Bean', goal: 700, got: (p) => (p.best.tombola ?? 0) },
  { id: 'scala15', title: 'In cima', desc: '15 funzioni a posto sulla scala di crescita.', icon: 'Mountain', goal: 15, got: (p) => (p.best.scala ?? 0) },
  { id: 'duello', title: 'Rivali', desc: 'Una partita a Testa a testa.', icon: 'Swords', goal: 1, got: (p) => (p.best.duello ?? 0) },
  { id: 'artist', title: 'Occhio da artista', desc: 'Hai fatto partire un’onda nel disegno che cresce.', icon: 'Palette', goal: 1, got: (p) => (p.flags.art ?? 0) },
  { id: 'paesaggio', title: 'Quattro strade', desc: 'Hai provato i quattro algoritmi sul grafo della pagina iniziale.', icon: 'Compass', goal: 4, got: (p) => Object.keys(p.flags).filter((k) => k.startsWith('segreto:grafo-')).length },
  { id: 'level5', title: 'A metà strada', desc: 'Sei al livello 5.', icon: 'Mountain', goal: 5, got: (p) => (p.xp > 0 ? levelFor(p.xp).n : 0) },
  { id: 'level10', title: 'Leggenda', desc: 'Sei al livello 10.', icon: 'Gem', goal: 10, got: (p) => (p.xp > 0 ? levelFor(p.xp).n : 0) },
]

/* --------------------------------------------------------------- contesto */
interface Ctx {
  p: Progress
  /** `quiet` salva senza suoni né avvisi: serve quando si correggono più risposte insieme. */
  record: (topic: string, correct: boolean, xp?: number, chapter?: number, quiet?: boolean) => number
  addXp: (amount: number) => void
  markSeen: (id: string) => void
  saveExam: (score: number, total: number) => void
  flag: (key: string, by?: number) => void
  setBest: (game: string, score: number) => boolean
  setSound: (on: boolean) => void
  /** Segna una partita finita a un formato (missioni del giorno). */
  played: (format: string) => void
  /** Aggiornamento libero dello stato salvato. */
  patch: (fn: (p: Progress) => Partial<Progress>) => void
  accogli: (fn: (p: Progress) => Progress) => void
  reset: () => void
  combo: number
  streakDays: number
  level: { n: number; name: string; from: number; to: number }
}

const ProgressCtx = createContext<Ctx | null>(null)

function streakOf(days: string[]) {
  const set = new Set(days)
  let n = 0
  const d = new Date()
  if (!set.has(dayKey(d))) d.setDate(d.getDate() - 1)
  while (set.has(dayKey(d))) {
    n++
    d.setDate(d.getDate() - 1)
  }
  return n
}

export function ProgressProvider({ conto, children }: { conto: string; children: React.ReactNode }) {
  const KEY = chiaveProgressi(conto)
  const [p, setP] = useState<Progress>(() => caricaProgressi(conto))
  const [combo, setCombo] = useState(0)
  const comboRef = useRef(0)
  const prevRef = useRef<Progress>(p)
  const pRef = useRef<Progress>(p)
  pRef.current = p
  // con più schede aperte un salvataggio vecchio può togliere un traguardo: l'annuncio resta uno solo
  const annunciati = useRef(new Set<string>())

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(p))
    } catch {
      /* storage pieno o disattivato */
    }
    // annunci: livello e traguardi nuovi (confronto con lo stato precedente)
    const prev = prevRef.current
    prevRef.current = p
    if (prev === p) return
    const lv = levelFor(p.xp)
    if (lv.n > levelFor(prev.xp).n) bus.emit({ type: 'level', n: lv.n, name: lv.name })
    const s = streakOf(p.days)
    const fresh = ACHIEVEMENTS.filter((a) => !p.ach[a.id] && a.got(p, s) >= a.goal)
    if (fresh.length) {
      const now = Date.now()
      setP((q) => ({ ...q, ach: { ...q.ach, ...Object.fromEntries(fresh.map((a) => [a.id, now])) } }))
      const nuovi = fresh.filter((a) => !annunciati.current.has(a.id))
      nuovi.forEach((a) => annunciati.current.add(a.id))
      nuovi.forEach((a, i) => window.setTimeout(() => bus.emit({ type: 'achievement', id: a.id, title: a.title, desc: a.desc, icon: a.icon }), 400 + i * 900))
    }
  }, [p, KEY])

  // l'app installata e una scheda del browser condividono i dati: chi resta aperto segue l'altro
  useEffect(() => {
    const on = (e: StorageEvent) => {
      if (e.key !== KEY || !e.newValue) return
      const q = caricaProgressi(conto)
      prevRef.current = q
      setP(q)
    }
    window.addEventListener('storage', on)
    return () => window.removeEventListener('storage', on)
  }, [KEY, conto])

  const todayOf = (q: Progress): Today => (q.today.day === dayKey() ? q.today : noToday(dayKey()))

  const touch = (q: Progress, xp: number, ok: number, tries: number): Progress => {
    const d = dayKey()
    const cur = q.log[d] ?? { xp: 0, ok: 0, tries: 0 }
    return {
      ...q,
      xp: q.xp + xp,
      days: q.days.includes(d) ? q.days : [...q.days, d].slice(-400),
      log: { ...q.log, [d]: { xp: cur.xp + xp, ok: cur.ok + ok, tries: cur.tries + tries } },
    }
  }

  const record = useCallback((topic: string, correct: boolean, xp = 10, chapter?: number, quiet = false) => {
    const c = correct ? comboRef.current + 1 : 0
    comboRef.current = c
    setCombo(c)
    // moltiplicatore di serie: +10% ogni 3 giuste di fila, fino a ×2
    const mult = correct ? Math.min(2, 1 + Math.floor(c / 3) * 0.1) : 0
    const gained = correct ? Math.round(xp * mult) : 1
    setP((q) => {
      const t = q.topics[topic] ?? { tries: 0, correct: 0, streak: 0, last: 0 }
      const nt: TopicStat = { tries: t.tries + 1, correct: t.correct + (correct ? 1 : 0), streak: correct ? t.streak + 1 : 0, last: Date.now() }
      let flags = q.flags
      if (correct && chapter && !q.flags[`ch:${chapter}`]) flags = { ...flags, [`ch:${chapter}`]: 1, chaptersDone: (flags.chaptersDone ?? 0) + 1 }
      const td = todayOf(q)
      const isMove = topic.startsWith('algo:')
      const today: Today = correct
        ? { ...td, ok: td.ok + 1, combo: Math.max(td.combo, c), moves: td.moves + (isMove ? 1 : 0), ch: chapter && !isMove ? { ...td.ch, [chapter]: (td.ch[chapter] ?? 0) + 1 } : td.ch }
        : td
      return touch({ ...q, today, flags, bestCombo: Math.max(q.bestCombo, c), topics: { ...q.topics, [topic]: nt } }, gained, correct ? 1 : 0, 1)
    })
    if (quiet) return gained
    if (correct) {
      bus.emit({ type: 'xp', amount: gained, combo: c })
      bus.emit({ type: 'sound', kind: 'ok' })
    } else bus.emit({ type: 'sound', kind: 'ko' })
    return gained
  }, [])

  const addXp = useCallback((amount: number) => {
    setP((q) => touch(q, amount, 0, 0))
    bus.emit({ type: 'xp', amount })
  }, [])
  const markSeen = useCallback((id: string) => setP((q) => ({ ...q, seen: { ...q.seen, [id]: (q.seen[id] ?? 0) + 1 } })), [])
  const saveExam = useCallback((score: number, total: number) => {
    setP((q) => touch({ ...q, exams: [...q.exams, { date: Date.now(), score, total }].slice(-50) }, score * 5, 0, 0))
    bus.emit({ type: 'xp', amount: score * 5 })
  }, [])
  const flag = useCallback((key: string, by = 1) => setP((q) => ({ ...q, flags: { ...q.flags, [key]: (q.flags[key] ?? 0) + by } })), [])
  const setBest = useCallback((game: string, score: number) => {
    const isRecord = score > (pRef.current.best[game] ?? -1)
    if (isRecord) setP((q) => ({ ...q, best: { ...q.best, [game]: Math.max(score, q.best[game] ?? -1) } }))
    return isRecord
  }, [])
  const played = useCallback((format: string) => setP((q) => {
    const td = todayOf(q)
    return { ...q, today: { ...td, games: { ...td.games, [format]: (td.games[format] ?? 0) + 1 } } }
  }), [])
  const patch = useCallback((fn: (p: Progress) => Partial<Progress>) => setP((q) => {
    const x = fn(q)
    return { ...q, ...x, ...(x.esame !== undefined && x.esame !== q.esame && x.esameT === undefined && { esameT: Date.now() }) }
  }), [])
  /** Dati arrivati da un altro dispositivo: niente feste per livelli e traguardi già presi altrove. */
  const accogli = useCallback((fn: (p: Progress) => Progress) => setP((q) => {
    const x = fn(q)
    prevRef.current = x
    return x
  }), [])
  const setSound = useCallback((on: boolean) => setP((q) => ({ ...q, sound: on })), [])
  const reset = useCallback(() => {
    annunciati.current.clear()
    setP((q) => ({ ...empty, sound: q.sound, vibra: q.vibra, azzerato: Date.now() }))
  }, [])

  const streakDays = useMemo(() => streakOf(p.days), [p.days])
  const level = useMemo(() => levelFor(p.xp), [p.xp])

  return <ProgressCtx.Provider value={{ p, record, addXp, markSeen, saveExam, flag, setBest, setSound, played, patch, accogli, reset, combo, streakDays, level }}>{children}</ProgressCtx.Provider>
}

export function useProgress() {
  const c = useContext(ProgressCtx)
  if (!c) throw new Error('ProgressProvider mancante')
  return c
}

export function mastery(t?: TopicStat): number {
  if (!t || t.tries === 0) return 0
  // media "smussata": servono diversi tentativi per arrivare al 100%
  return Math.round((t.correct / (t.tries + 2)) * 100)
}

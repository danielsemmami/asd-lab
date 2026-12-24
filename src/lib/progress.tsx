import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { bus } from './bus'
import { levelFor, traguardi } from './traguardi'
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
  riposo: { g: number[]; t: number } // giorni della settimana liberi (0 = domenica) e quando sono stati scelti
  azzerato: number // ultimo azzeramento (timestamp)
}

/** Ripetizione dilazionata: scatola 0-5 e giorno in cui la carta torna. */
export interface Carta {
  b: number
  due: string
  t?: string // giorno dell'ultimo ripasso
}
export const readKey = (chapter: number, section: number) => `${chapter}:${section}`

/** Copia sul dispositivo. Algoritmi tiene la chiave che aveva quando era l'unico corso; senza account, i progressi raccolti prima che gli account esistessero. */
export const chiaveProgressi = (conto = '', corso = 'asd') => (corso === 'asd' ? `asd-lab-progress-v1${conto && `:${conto}`}` : `mathsterclass:${corso}:${conto}`)
const noToday = (day = ''): Today => ({ day, ok: 0, combo: 0, moves: 0, ch: {}, games: {} })
export const emptyProgress: Progress = { xp: 0, days: [], topics: {}, seen: {}, exams: [], log: {}, ach: {}, flags: {}, best: {}, sound: false, vibra: true, bestCombo: 0, today: noToday(), daily: {}, libretto: {}, tentativi: {}, ghost: [], lette: {}, carte: {}, esame: '', esameT: 0, piano: { day: '', esame: '', ids: [] }, riposo: { g: [], t: 0 }, azzerato: 0 }
const empty = emptyProgress

export function caricaProgressi(conto = '', corso = 'asd'): Progress {
  try {
    return ripulisci(JSON.parse(localStorage.getItem(chiaveProgressi(conto, corso)) ?? 'null'), empty)
  } catch {
    return empty
  }
}

export const dayKey = (d = new Date()) => {
  const z = new Date(d.getTime() - d.getTimezoneOffset() * 60000)
  return z.toISOString().slice(0, 10)
}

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
  /** Il livello conta gli XP di tutti i corsi. */
  level: { n: number; name: string; from: number; to: number }
  xpTotali: number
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

/** `altri` sono gli XP raccolti negli altri corsi. */
export function ProgressProvider({ conto, corso = 'asd', altri = 0, children }: { conto: string; corso?: string; altri?: number; children: React.ReactNode }) {
  const KEY = chiaveProgressi(conto, corso)
  const [p, setP] = useState<Progress>(() => caricaProgressi(conto, corso))
  const altriRef = useRef(altri)
  altriRef.current = altri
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
    const lv = levelFor(p.xp + altriRef.current)
    if (lv.n > levelFor(prev.xp + altriRef.current).n) bus.emit({ type: 'level', n: lv.n, name: lv.name })
    const s = streakOf(p.days)
    const fresh = traguardi().filter((a) => !p.ach[a.id] && a.got(p, s) >= a.goal)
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
      const q = caricaProgressi(conto, corso)
      prevRef.current = q
      setP(q)
    }
    window.addEventListener('storage', on)
    return () => window.removeEventListener('storage', on)
  }, [KEY, conto, corso])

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
    const xp = Math.round(score * 5) // nei compiti scritti ci sono anche i mezzi punti
    setP((q) => touch({ ...q, exams: [...q.exams, { date: Date.now(), score, total }].slice(-50) }, xp, 0, 0))
    bus.emit({ type: 'xp', amount: xp })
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
    // le sfide online restano nel database: ricordando quante sono, i loro premi non si prendono due volte
    setP((q) => ({ ...empty, sound: q.sound, vibra: q.vibra, flags: Object.fromEntries(Object.entries(q.flags).filter(([k]) => k.startsWith('sfide'))), azzerato: Date.now() }))
  }, [])

  const streakDays = useMemo(() => streakOf(p.days), [p.days])
  const xpTotali = p.xp + altri
  const level = useMemo(() => levelFor(xpTotali), [xpTotali])

  return <ProgressCtx.Provider value={{ p, record, addXp, markSeen, saveExam, flag, setBest, setSound, played, patch, accogli, reset, combo, streakDays, level, xpTotali }}>{children}</ProgressCtx.Provider>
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

import type { Progress, TopicStat } from './progress'

/*
  Unione di due storie di studio, usata per tenere allineati i dispositivi.
  Fuori dalle preferenze del dispositivo (suoni, vibrazione) l'ordine non conta e
  ripeterla non cambia nulla: così due telefoni non continuano a riscriversi a vicenda.
*/
function join<V>(a: Record<string, V>, b: Record<string, V>, pick: (x: V, y: V) => V): Record<string, V> {
  const out = { ...a }
  for (const [k, v] of Object.entries(b)) out[k] = Object.hasOwn(a, k) ? pick(a[k], v) : v
  return out
}
const max = (x: number, y: number) => Math.max(x, y)

/** Forma testuale con le chiavi in ordine: Postgres le riordina, il browser no. */
export function forma(x: unknown): string {
  if (Array.isArray(x)) return `[${x.map(forma).join()}]`
  if (x && typeof x === 'object') {
    const o = x as Record<string, unknown>
    return `{${Object.keys(o)
      .filter((k) => o[k] !== undefined)
      .sort()
      .map((k) => `${JSON.stringify(k)}:${forma(o[k])}`)
      .join()}}`
  }
  return JSON.stringify(x) ?? 'null'
}
export const uguali = (a: unknown, b: unknown) => forma(a) === forma(b)

/** Il maggiore secondo i criteri, in ordine; a parità totale decide la forma testuale. */
function meglio<V>(x: V, y: V, ...criteri: ((v: V) => number | string)[]): V {
  for (const f of criteri) {
    const p = f(x)
    const q = f(y)
    if (p !== q) return p > q ? x : y
  }
  return forma(x) >= forma(y) ? x : y
}

export function merge(a: Progress, b: Progress): Progress {
  // un azzeramento più recente cancella anche ciò che gli altri dispositivi ricordano
  if (a.azzerato !== b.azzerato) return { ...(a.azzerato > b.azzerato ? a : b), sound: a.sound, vibra: a.vibra }
  const log = join(a.log, b.log, (x, y) => ({ xp: max(x.xp, y.xp), ok: max(x.ok, y.ok), tries: max(x.tries, y.tries) }))
  const exams = new Map<number, Progress['exams'][number]>()
  for (const e of [...a.exams, ...b.exams]) {
    const k = Math.round(e.date / 1000)
    const c = exams.get(k)
    exams.set(k, c ? meglio(c, e, (v) => v.score) : e)
  }
  const total = (g: number[]) => g[g.length - 1] ?? Infinity
  const data = meglio({ t: a.esameT, v: a.esame }, { t: b.esameT, v: b.esame }, (x) => x.t)
  return {
    ...a,
    // giorni diversi su dispositivi diversi si sommano; lo stesso giorno conta una volta
    xp: Math.max(a.xp, b.xp, Object.values(log).reduce((s, l) => s + l.xp, 0)),
    bestCombo: max(a.bestCombo, b.bestCombo),
    esame: data.v,
    esameT: data.t,
    piano: meglio(a.piano, b.piano, (x) => x.day),
    riposo: meglio(a.riposo, b.riposo, (x) => x.t),
    today:
      a.today.day === b.today.day
        ? {
            day: a.today.day,
            ok: max(a.today.ok, b.today.ok),
            combo: max(a.today.combo, b.today.combo),
            moves: max(a.today.moves, b.today.moves),
            ch: join(a.today.ch as Record<string, number>, b.today.ch as Record<string, number>, max),
            games: join(a.today.games, b.today.games, max),
          }
        : a.today.day > b.today.day
          ? a.today
          : b.today,
    topics: join<TopicStat>(a.topics, b.topics, (x, y) => meglio(x, y, (t) => t.tries, (t) => t.last, (t) => t.correct)),
    seen: join(a.seen, b.seen, max),
    exams: [...exams.values()].sort((x, y) => x.date - y.date).slice(-50),
    log,
    ach: join(a.ach, b.ach, Math.min),
    flags: join(a.flags, b.flags, max),
    best: join(a.best, b.best, max),
    daily: join(a.daily, b.daily, (x, y) => meglio(x, y, (r) => r.length)),
    libretto: join(a.libretto as Record<string, Progress['libretto'][number]>, b.libretto as Record<string, Progress['libretto'][number]>, (x, y) => meglio(x, y, (v) => v.date)),
    tentativi: join(a.tentativi as Record<string, number>, b.tentativi as Record<string, number>, max),
    ghost: total(a.ghost) === total(b.ghost) ? meglio(a.ghost, b.ghost) : total(a.ghost) < total(b.ghost) ? a.ghost : b.ghost,
    lette: join(a.lette, b.lette, Math.min),
    // vale il ripasso più recente; a parità, il più severo
    carte: join(a.carte, b.carte, (x, y) => meglio(x, y, (c) => c.t ?? '', (c) => -c.b)),
    days: [...new Set([...a.days, ...b.days])].sort().slice(-400),
  }
}

/** Quello che va nell'account: le preferenze del dispositivo restano sul dispositivo. */
export function daSalvare(p: Progress): Omit<Progress, 'sound' | 'vibra'> {
  const { sound: _s, vibra: _v, ...resto } = p
  return resto
}

/** Dati letti da fuori: ogni campo del tipo sbagliato torna al valore iniziale. */
export function ripulisci(raw: unknown, vuoto: Progress): Progress {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return vuoto
  const r = raw as Record<string, unknown>
  const out: Record<string, unknown> = { ...vuoto }
  for (const [k, v] of Object.entries(vuoto)) {
    const x = Object.hasOwn(r, k) ? r[k] : undefined
    if (x === undefined || x === null || typeof x !== typeof v || Array.isArray(x) !== Array.isArray(v)) continue
    if (typeof x === 'number' && !Number.isFinite(x)) continue
    out[k] = v && typeof v === 'object' && !Array.isArray(v) ? { ...v, ...(x as object) } : x
  }
  const p = out as unknown as Progress
  if (!Array.isArray(p.riposo.g)) p.riposo = vuoto.riposo
  return p
}

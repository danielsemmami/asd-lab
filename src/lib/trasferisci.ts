import { algorithms } from '../content/chapters'
import { PROOFS } from '../content/proofs'
import { generators } from '../exercises'
import { ACHIEVEMENTS, emptyProgress, type Carta, type DayLog, type Progress, type TopicStat, type Voto } from './progress'

/*
  I progressi vivono nel browser, senza account: per portarli su un altro
  dispositivo diventano un codice (compresso, solo cifre e maiuscole, il formato
  che occupa meno spazio in un QR). All'arrivo si uniscono a quelli già presenti.
*/
const DAY = 86400000
const toDay = (t: number) => Math.floor(t / DAY)
const dayNum = (s: string) => (s ? Math.round(Date.parse(`${s}T00:00:00Z`) / DAY) : 0)
const dayStr = (n: number) => (n ? new Date(n * DAY).toISOString().slice(0, 10) : '')

/* Gli identificativi noti viaggiano come sigle di tre caratteri; quelli sconosciuti per intero. */
const IDS = [...generators.map((g) => g.id), ...algorithms.flatMap((x) => [`algo:${x.id}`, x.id, `pezzi:${x.id}`]), ...ACHIEVEMENTS.map((x) => x.id), ...PROOFS.map((x) => `dimostra:${x.id}`)]
export const KNOWN_IDS = [...new Set(IDS)]
export function sigla(id: string): string {
  let h = 2166136261
  for (let i = 0; i < id.length; i++) h = Math.imul(h ^ id.charCodeAt(i), 16777619)
  h = (h ^ (h >>> 15)) >>> 0
  return `~${(h % 46656).toString(36).padStart(3, '0')}`
}
const toId = new Map(KNOWN_IDS.map((id) => [sigla(id), id]))
const short = (id: string) => (toId.get(sigla(id)) === id ? sigla(id) : id)
const long = (k: string) => toId.get(k) ?? k

/** Righe trasposte: colonne di valori simili si comprimono molto meglio. */
const cols = (r: (string | number)[][]) => (r.length ? r[0].map((_, i) => r.map((x) => x[i])) : [])
/** Date come distanza dalla prima, per avere numeri piccoli. */
const T0 = 20600 // maggio 2026
const d = (t: number) => (t ? toDay(t) - T0 : 0)
const ds = (s?: string) => (s ? dayNum(s) - T0 : 0)

export function pack(p: Progress): unknown[] {
  return [
    1,
    p.xp,
    p.bestCombo,
    p.esame,
    cols(Object.entries(p.topics).map(([k, t]) => [short(k), t.tries, t.correct, t.streak, d(t.last)])),
    cols(Object.entries(p.seen).map(([k, n]) => [short(k), n])),
    cols(p.exams.map((e) => [Math.round(e.date / 1000), e.score, e.total])),
    cols(Object.entries(p.log).map(([k, l]) => [ds(k), l.xp, l.ok, l.tries])),
    cols(Object.entries(p.ach).map(([k, t]) => [short(k), d(t)])),
    cols(Object.entries(p.flags).map(([k, n]) => [short(k), n])),
    cols(Object.entries(p.best).map(([k, n]) => [k, n])),
    cols(Object.entries(p.daily).map(([k, r]) => [ds(k), r.join('')])),
    cols(Object.entries(p.libretto).map(([c, v]) => [Number(c), v.v, v.lode ? 1 : 0, Math.round(v.date / 1000)])),
    cols(Object.entries(p.tentativi).map(([c, n]) => [c, n])),
    p.ghost,
    cols(Object.entries(p.lette).map(([k, t]) => [k, d(t)])),
    cols(Object.entries(p.carte).map(([k, c]) => [k, c.b, ds(c.due), ds(c.t)])),
    p.days.map(ds),
  ]
}

const isNum = (x: unknown): x is number => typeof x === 'number' && Number.isFinite(x)
/** Da colonne a righe, scartando quelle con un tipo sbagliato. */
function rows(x: unknown, types: string): (string | number)[][] {
  if (!Array.isArray(x)) throw new Error('formato')
  if (!x.length) return []
  if (x.length !== types.length || !x.every((c) => Array.isArray(c) && c.length === x[0].length)) throw new Error('formato')
  return (x[0] as unknown[]).map((_, i) => x.map((c) => c[i])).filter((r) => [...types].every((t, i) => (t === 's' ? typeof r[i] === 'string' : isNum(r[i]))))
}
const fromD = (n: number) => (n ? (n + T0) * DAY : 0)
const fromDs = (n: number) => (n ? dayStr(n + T0) : '')

export function unpack(raw: unknown): Progress {
  if (!Array.isArray(raw) || raw.length < 18 || raw[0] !== 1 || !isNum(raw[1])) throw new Error('formato')
  const a = raw as unknown[]
  const map = <V>(x: unknown, types: string, f: (r: never[]) => [string, V]) => Object.fromEntries(rows(x, types).map((r) => f(r as never[]))) as Record<string, V>
  const list = (x: unknown) => (Array.isArray(x) ? x.filter(isNum) : [])
  const count = ([k, n]: never[]): [string, number] => [long(k), n]
  return {
    ...emptyProgress,
    xp: a[1] as number,
    bestCombo: isNum(a[2]) ? a[2] : 0,
    esame: typeof a[3] === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(a[3]) ? a[3] : '',
    topics: map<TopicStat>(a[4], 'snnnn', ([k, tries, correct, streak, t]) => [long(k), { tries, correct, streak, last: fromD(t) }]),
    seen: map<number>(a[5], 'sn', count),
    exams: rows(a[6], 'nnn').map(([date, score, total]) => ({ date: +date * 1000, score: +score, total: +total })),
    log: map<DayLog>(a[7], 'nnnn', ([k, xp, ok, tries]) => [fromDs(k), { xp, ok, tries }]),
    ach: map<number>(a[8], 'sn', ([k, t]) => [long(k), fromD(t)]),
    flags: map<number>(a[9], 'sn', count),
    best: map<number>(a[10], 'sn', count),
    daily: map<number[]>(a[11], 'ns', ([k, r]) => [fromDs(k), [...(r as string)].map(Number)]),
    libretto: map<Voto>(a[12], 'nnnn', ([c, v, l, date]) => [String(c), { v, lode: l === 1, date: date * 1000 }]),
    tentativi: map<number>(a[13], 'sn', count),
    ghost: list(a[14]),
    lette: map<number>(a[15], 'sn', ([k, t]) => [k, fromD(t)]),
    carte: map<Carta>(a[16], 'snnn', ([k, b, due, t]) => [k, { b, due: fromDs(due), ...(t ? { t: fromDs(t) } : {}) }]),
    days: list(a[17]).map(fromDs),
  }
}

/* --------------------------------------------------------------- unione */
function join<V>(a: Record<string, V>, b: Record<string, V>, pick: (x: V, y: V) => V): Record<string, V> {
  const out = { ...a }
  for (const [k, v] of Object.entries(b)) out[k] = k in a ? pick(a[k], v) : v
  return out
}
const max = (x: number, y: number) => Math.max(x, y)

/** Unisce due storie: rifarlo due volte con gli stessi dati non cambia nulla. */
export function merge(a: Progress, b: Progress): Progress {
  const log = join(a.log, b.log, (x, y) => ({ xp: max(x.xp, y.xp), ok: max(x.ok, y.ok), tries: max(x.tries, y.tries) }))
  const exams = [...a.exams]
  for (const e of b.exams) if (!exams.some((x) => Math.round(x.date / 1000) === Math.round(e.date / 1000))) exams.push(e)
  const total = (g: number[]) => g[g.length - 1] ?? Infinity
  return {
    ...a,
    // giorni diversi su dispositivi diversi si sommano; lo stesso giorno conta una volta
    xp: Math.max(a.xp, b.xp, Object.values(log).reduce((s, l) => s + l.xp, 0)),
    bestCombo: max(a.bestCombo, b.bestCombo),
    esame: a.esame || b.esame,
    topics: join(a.topics, b.topics, (x, y) => (y.tries > x.tries ? y : x)),
    seen: join(a.seen, b.seen, max),
    exams: exams.sort((x, y) => x.date - y.date).slice(-50),
    log,
    ach: join(a.ach, b.ach, Math.min),
    flags: join(a.flags, b.flags, max),
    best: join(a.best, b.best, max),
    daily: join(a.daily, b.daily, (x, y) => (y.length > x.length ? y : x)),
    libretto: join(a.libretto as Record<string, Voto>, b.libretto as Record<string, Voto>, (x, y) => (y.date > x.date ? y : x)),
    tentativi: join(a.tentativi as Record<string, number>, b.tentativi as Record<string, number>, max),
    ghost: total(b.ghost) < total(a.ghost) ? b.ghost : a.ghost,
    lette: join(a.lette, b.lette, Math.min),
    // vale il ripasso più recente; a parità, il più severo
    carte: join(a.carte, b.carte, (x, y) => ((y.t ?? '') > (x.t ?? '') || ((y.t ?? '') === (x.t ?? '') && y.b < x.b) ? y : x)),
    days: [...new Set([...a.days, ...b.days])].sort().slice(-400),
  }
}

/* --------------------------------------------------------------- codice */
const ABC = '0123456789ABCDEFGHIJKLMNOPQRSTUV'
const HEAD = 'ASD1'

export function toBase32(bytes: Uint8Array): string {
  let out = ''
  let acc = 0
  let n = 0
  for (const b of bytes) {
    acc = (acc << 8) | b
    n += 8
    while (n >= 5) {
      n -= 5
      out += ABC[(acc >> n) & 31]
    }
    acc &= (1 << n) - 1
  }
  return n ? out + ABC[(acc << (5 - n)) & 31] : out
}
export function fromBase32(s: string): Uint8Array {
  const out: number[] = []
  let acc = 0
  let n = 0
  for (const c of s) {
    const v = ABC.indexOf(c)
    if (v < 0) throw new Error('formato')
    acc = (acc << 5) | v
    n += 5
    if (n >= 8) {
      n -= 8
      out.push((acc >> n) & 255)
    }
    acc &= (1 << n) - 1
  }
  return new Uint8Array(out)
}

async function pipe(bytes: Uint8Array, t: CompressionStream | DecompressionStream): Promise<Uint8Array> {
  const stream = new Blob([bytes as BlobPart]).stream().pipeThrough(t as unknown as ReadableWritablePair<Uint8Array, Uint8Array>)
  return new Uint8Array(await new Response(stream as unknown as ReadableStream).arrayBuffer())
}

export async function encode(p: Progress): Promise<string> {
  const json = new TextEncoder().encode(JSON.stringify(pack(p)))
  return HEAD + toBase32(await pipe(json, new CompressionStream('deflate-raw')))
}

/** Accetta il codice nudo, il link intero o il testo di un file salvato. */
export async function decode(text: string): Promise<Progress> {
  const m = text.toUpperCase().replace(/\s+/g, '').match(new RegExp(`${HEAD}([0-9A-V]+)`))
  if (!m) throw new Error('formato')
  const json = await pipe(fromBase32(m[1]), new DecompressionStream('deflate-raw'))
  return unpack(JSON.parse(new TextDecoder().decode(json)))
}

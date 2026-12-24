import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { corso } from '../corsi/attivo'
import type { Corso } from '../corsi/tipi'
import { useAccount } from '../lib/account'
import { Problema, type Guasto } from '../lib/cloud'
import { hashStr } from '../lib/daily'
import { useProgress } from '../lib/progress'
import { makeRng } from '../lib/rng'
import type { DomandaSfida } from './banca'
import * as rete from './rete'
import type { Mie, Riassunto, Stato } from './rete'

/* ------------------------------------------------------------------ parole */
const MOTIVI: Record<string, string> = {
  sconosciuto: 'Non c’è nessuno con questo nome. Controlla come è scritto.',
  'te-stesso': 'Questo è il tuo nome. Per giocare da solo c’è la prova d’esame.',
  'non-riceve': 'Questa persona ha scelto di non ricevere sfide per nome. Mandale un link.',
  'gia-sfidato': 'Hai già tre sfide in attesa con questa persona. Aspetta che ne giochi una.',
  troppe: 'Hai lanciato venti sfide in un’ora. Riprova più tardi.',
  'poche-domande': 'Su questo argomento non ci sono abbastanza domande. Scegline uno più largo.',
  'non-trovata': 'Questa sfida non c’è più. Forse il link è incompleto, oppure qualcun altro è arrivato prima.',
}
const GUASTI: Partial<Record<Guasto, string>> = {
  rete: 'Non c’è connessione, o il servizio non risponde. Riprova tra poco.',
  troppi: 'Troppe richieste in poco tempo. Aspetta un minuto.',
  sessione: 'La sessione è scaduta. Esci ed entra di nuovo.',
}
export const frase = (e: unknown) => (e instanceof Problema ? (MOTIVI[e.motivo] ?? GUASTI[e.tipo]) : '') || 'Qualcosa non ha funzionato. Riprova tra qualche minuto.'
export const spento = (e: unknown) => e instanceof Problema && e.tipo === 'assente'

export function argomento(capitoli: number[], c: Corso = corso) {
  if (!capitoli.length) return 'Tutto il programma'
  return c.aree.find((a) => a.ch.length === capitoli.length && a.ch.every((x) => capitoli.includes(x)))?.nome ?? (capitoli.length === 1 ? c.chapters[capitoli[0] - 1]?.title : `Capitoli ${capitoli.join(', ')}`)
}

/** Quanto manca alla scadenza, con le parole. */
export function resta(scade: string, ora = Date.now()) {
  const min = Math.round((new Date(scade).getTime() - ora) / 60000)
  if (min <= 1) return 'un minuto'
  if (min < 60) return `${min} minuti`
  const h = Math.round(min / 60)
  return h === 1 ? 'un’ora' : `${h} ore`
}
export const indirizzo = (corsoId: string, id: string) => `${window.location.origin}${window.location.pathname}#/${corsoId}/sfide/${id}`

/** In che ordine mostrare le risposte: sempre lo stesso per chi rientra, con "Nessuna delle altre" in fondo. */
export function ordine(d: DomandaSfida, seme: string): number[] {
  const tutti = d.o.map((_, i) => i)
  if (d.o.length === 2) return tutti
  const fondo = tutti.filter((i) => /^Nessuna delle/.test(d.o[i]))
  return [...makeRng(hashStr(seme + d.id)).shuffle(tutti.filter((i) => !fondo.includes(i))), ...fondo]
}

/* ----------------------------------------------------- le mie sfide, ovunque */
interface Deposito {
  chi: string // l'account a cui appartengono: se cambia, non si mostrano
  dati: Mie | null
  errore: unknown
  quando: number
  viste: string[] | null // risultati già guardati su questo dispositivo, null finché non si apre la pagina delle sfide
}
const VUOTO: Deposito = { chi: '', dati: null, errore: null, quando: 0, viste: null }
let deposito = VUOTO
let inCorso: { chi: string; p: Promise<void> } | null = null
const ascolto = new Set<() => void>()
const scrivi = (x: Partial<Deposito>) => {
  deposito = { ...deposito, ...x }
  ascolto.forEach((f) => f())
}
const memoria = (chi: string) => `mathsterclass:sfide-viste:${chi}`
function leggiViste(chi: string): string[] | null {
  try {
    const v: unknown = JSON.parse(localStorage.getItem(memoria(chi)) ?? 'null')
    return Array.isArray(v) ? v.filter((x) => typeof x === 'string') : null
  } catch {
    return null
  }
}
/** Senza argomento segna come guardati tutti i risultati. */
export function segnaViste(id?: string) {
  const { chi, dati, viste } = deposito
  if (!chi) return
  const nuove = id ? [id] : (dati?.sfide ?? []).filter((s) => s.stato !== 'aperta').map((s) => s.id)
  if (viste && nuove.every((x) => viste.includes(x))) return
  const tutte = [...new Set([...nuove, ...(viste ?? [])])].slice(0, 80)
  try {
    localStorage.setItem(memoria(chi), JSON.stringify(tutte))
  } catch {
    /* memoria piena o spenta: l'avviso tornerà */
  }
  scrivi({ viste: tutte })
}

export function aggiornaMie(chi = deposito.chi): Promise<void> {
  if (!chi) return Promise.resolve()
  if (inCorso?.chi === chi) return inCorso.p
  if (deposito.chi !== chi) scrivi({ ...VUOTO, chi, viste: leggiViste(chi) })
  const mio = {
    chi,
    p: rete
      .mie()
      .then(
        (dati) => deposito.chi === chi && scrivi({ dati, errore: null, quando: Date.now() }),
        (errore) => deposito.chi === chi && scrivi({ errore, quando: Date.now() }),
      )
      .then(() => {
        if (inCorso === mio) inCorso = null
      }),
  }
  inCorso = mio
  return mio.p
}
export function useMie(): Deposito {
  const chi = useAccount().conto?.id
  const d = useSyncExternalStore(
    (f) => {
      ascolto.add(f)
      return () => ascolto.delete(f)
    },
    () => deposito,
  )
  return d.chi === chi ? d : VUOTO
}

/** Chiede le novità all'apertura e quando si torna sulla scheda; `ogni` serve alla pagina delle sfide. */
export function useAggiornaMie(ogni = 0) {
  const chi = useAccount().conto?.id
  useEffect(() => {
    if (!chi) return
    const vecchie = ogni ? ogni * 0.8 : 180000
    const guarda = () => {
      const mie = deposito.chi === chi
      if (!document.hidden && navigator.onLine && !(mie && (spento(deposito.errore) || Date.now() - deposito.quando < vecchie))) void aggiornaMie(chi)
    }
    guarda()
    document.addEventListener('visibilitychange', guarda)
    const id = ogni ? window.setInterval(guarda, ogni) : 0
    return () => {
      document.removeEventListener('visibilitychange', guarda)
      window.clearInterval(id)
    }
  }, [ogni, chi])
}
/** Premi delle vittorie: le conta il database, qui si tiene il conto di quelle già premiate. */
export function usePremiVittorie() {
  const { dati } = useMie()
  const { p, patch, addXp } = useProgress()
  const q = dati?.punti[corso.scheda.id]
  const [vinte, giocate] = [q?.vinte ?? 0, q?.giocate ?? 0]
  const gia = useRef(p.flags)
  gia.current = p.flags
  useEffect(() => {
    const nuove = vinte - (gia.current.sfideVinte ?? 0)
    if (nuove <= 0 && giocate <= (gia.current.sfideGiocate ?? 0)) return
    patch((x) => ({ flags: { ...x.flags, sfideVinte: Math.max(x.flags.sfideVinte ?? 0, vinte), sfideGiocate: Math.max(x.flags.sfideGiocate ?? 0, giocate) } }))
    if (nuove > 0) addXp(30 * nuove)
  }, [vinte, giocate, patch, addXp])
}
/** Aspettano che giochi chi guarda. */
export const daGiocare = (d: Mie | null): Riassunto[] => (d?.sfide ?? []).filter((s) => s.stato === 'aperta' && !s.finito)
/** Finite mentre chi guarda era altrove. */
export const daVedere = ({ dati, viste }: Pick<Deposito, 'dati' | 'viste'>): Riassunto[] => (viste ? (dati?.sfide ?? []).filter((s) => s.stato === 'finita' && !viste.includes(s.id)) : [])

/* ------------------------------------------------------------- una partita */
export interface Partita {
  s: Stato
  t0: number // istante, su performance.now(), in cui si è aperta la domanda di adesso
}
const attendi = (ms: number) => new Promise((ok) => window.setTimeout(ok, ms))

/** Ogni quanto chiedere come va all'avversario, in millisecondi. Zero quando non può più cambiare niente. */
function ogniQuanto({ s }: Partita, da: number) {
  if (s.stato !== 'aperta') return 0
  if (s.altro.finito) return 0
  const pazienza = performance.now() - da > 180000 ? 5 : 1
  if (s.io.iniziato && !s.io.finito) return s.altro.iniziato ? 2500 : 6000
  return (s.altro.iniziato ? 2500 : 5000) * pazienza
}

export function usePartita(id: string) {
  const [p, setP] = useState<Partita | null>(null)
  const [errore, setErrore] = useState<unknown>(null)
  const [invio, setInvio] = useState<{ n: number; scelta: number } | null>(null)
  const [lenta, setLenta] = useState(false)
  const vivo = useRef(true)
  const da = useRef(performance.now())
  const cur = useRef(p)
  const metti = useCallback((s: Stato) => {
    if (!vivo.current) return
    // una risposta partita prima dell'ultima mossa arriva dopo e racconta il passato
    if (cur.current && s.io.mosse.length < cur.current.s.io.mosse.length) return
    cur.current = { s, t0: performance.now() - (s.io.aperta_ms ?? 0) }
    setP(cur.current)
    setErrore(null)
  }, [])
  const carica = useCallback(async (parti = false) => {
    try {
      metti(await rete.apri(id, parti))
    } catch (e) {
      if (vivo.current && (parti || !cur.current)) setErrore(e)
    }
  }, [id, metti])

  useEffect(() => {
    vivo.current = true
    da.current = performance.now()
    cur.current = null
    setP(null)
    setErrore(null)
    void carica()
    return () => {
      vivo.current = false
    }
  }, [carica])

  const mando = useRef(false)
  useEffect(() => {
    if (!p) return
    const t = ogniQuanto(p, da.current)
    if (!t) return
    const giro = () => !document.hidden && !mando.current && void carica()
    const i = window.setInterval(giro, t)
    document.addEventListener('visibilitychange', giro)
    return () => {
      window.clearInterval(i)
      document.removeEventListener('visibilitychange', giro)
    }
  }, [p, carica])

  const rispondi = useCallback(async (n: number, scelta: number) => {
    if (mando.current) return
    mando.current = true
    setInvio({ n, scelta })
    try {
      for (let k = 0; ; k++) {
        try {
          metti(await rete.rispondi(id, n, scelta))
          return
        } catch (e) {
          if (!(e instanceof Problema) || e.tipo !== 'rete' || !vivo.current) throw e
          setLenta(true)
          await attendi(Math.min(6000, 700 * 2 ** k))
        }
      }
    } catch (e) {
      if (vivo.current) setErrore(e)
    } finally {
      mando.current = false
      if (vivo.current) {
        setInvio(null)
        setLenta(false)
      }
    }
  }, [id, metti])
  return { p, errore, invio, lenta, rispondi, ricarica: carica }
}

/** Un orologio che batte solo mentre serve. */
export function useOra(attivo: boolean, ogni = 100) {
  const [ora, setOra] = useState(() => performance.now())
  useEffect(() => {
    if (!attivo) return
    setOra(performance.now())
    const id = window.setInterval(() => setOra(performance.now()), ogni)
    return () => window.clearInterval(id)
  }, [attivo, ogni])
  return ora
}

import { ArrowLeft, BookOpen, Hand, RefreshCw, Shuffle } from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, Navigate, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { LinkDa } from '../components/Ritorna'
import { algoDi, capitolo, corso } from '../corsi/attivo'
import { useProgress } from '../lib/progress'
import { makeRng } from '../lib/rng'
import { scegliVariante, useSegna } from './esiti'
import { crea, famiglia } from './genera'
import { Guidato, nuovoLavoro, type Lavoro } from './Guidato'
import type { Famiglia, Scritto } from './tipi'

/* Il lavoro resta anche se la pagina si ricarica, per esempio dopo mezz'ora passata a scrivere sul foglio. */
const POSTO = 'mathsterclass:svolgimento'
function leggi(chiave: string): Lavoro | null {
  try {
    const x = JSON.parse(sessionStorage.getItem(POSTO) ?? 'null') as { chiave: string; l: Lavoro } | null
    return x?.chiave === chiave && Array.isArray(x.l?.passi) ? x.l : null
  } catch {
    return null
  }
}
function tieni(chiave: string, l: Lavoro) {
  try {
    sessionStorage.setItem(POSTO, JSON.stringify({ chiave, l }))
  } catch {
    /* memoria spenta: il lavoro vale finché la pagina è aperta */
  }
}
const nuovoSeme = () => makeRng().int(1, 1e9)

function Esercizio({ sc, fam, v, n, onSegna, altri }: { sc: Scritto; fam: Famiglia; v: number; n: number; onSegna: (punti: number) => void; altri: React.ReactNode }) {
  const chiave = `${corso.scheda.id}:${fam.id}:${v}:${n}`
  const s = useMemo(() => crea(sc, fam, n, v).s, [sc, fam, n, v])
  const [l, setL] = useState<Lavoro>(() => leggi(chiave) ?? nuovoLavoro(s))
  useEffect(() => tieni(chiave, l), [chiave, l])
  const algo = fam.algo ? algoDi(fam.algo) : undefined
  const cap = capitolo(fam.cap[0])
  return (
    <Guidato
      s={s}
      fam={fam}
      tipo={sc.tipi[fam.tipo - 1]}
      l={l}
      setL={setL}
      onFine={onSegna}
      dopo={
        <>
          {altri}
          <LinkDa nome="all’esercizio" to={`/studia/${cap.n}`} className="btn"><BookOpen size={18} aria-hidden /> Rileggi la lezione</LinkDa>
          {algo && <LinkDa nome="all’esercizio" to={`/algoritmo/${algo.id}?vista=prova`} className="btn"><Hand size={18} aria-hidden /> Apri l’animazione</LinkDa>}
        </>
      }
    />
  )
}

/** Un esercizio da compito. Quale sia sta nell'indirizzo, così tornando indietro si ritrova lo stesso. */
export default function PaginaScritto() {
  const { fam: id = '' } = useParams()
  const [q] = useSearchParams()
  const loc = useLocation()
  const nav = useNavigate()
  const { p } = useProgress()
  const segna = useSegna()
  const sc = corso.scritto
  const fam = sc && famiglia(sc, id)
  const v = Number(q.get('v'))
  const n = Number(q.get('n'))
  const valido = !!fam && q.has('v') && Number.isInteger(v) && v >= 0 && v < fam.varianti.length && Number.isInteger(n) && n > 0 && n <= 1e9
  const vai = useCallback((x: number) => nav(`/scritto/${id}?v=${x}&n=${nuovoSeme()}`, { replace: true, state: loc.state }), [nav, id, loc.state])
  const cambia = useCallback(() => sc && fam && vai(scegliVariante(sc, p, fam, makeRng(), valido ? v : undefined)), [sc, fam, p, vai, v, valido])
  const ora = useRef(cambia)
  ora.current = cambia
  useEffect(() => {
    if (!fam || valido) return
    // l'indirizzo non dice quale esercizio: se ne sceglie uno, anche quando è lo stesso riaperto dalla ricerca.
    // Si insiste, perché un altro spostamento nello stesso istante può far perdere il primo tentativo
    const scegli = () => window.location.hash.includes(`/scritto/${fam.id}`) && ora.current()
    scegli()
    const ancora = window.setInterval(scegli, 400)
    return () => window.clearInterval(ancora)
  }, [fam, valido])
  const onSegna = useCallback((punti: number) => void (fam && segna(fam, v, punti)), [fam, segna, v])
  if (!sc || !fam) return <Navigate to="/esercizi" replace />
  if (!valido) return null
  const rifai = () => {
    vai(v)
    window.scrollTo({ top: 0 })
  }
  const altro = () => {
    cambia()
    window.scrollTo({ top: 0 })
  }
  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <Link to="/esercizi" className="link inline-flex min-h-11 items-center gap-1.5 text-[16px]"><ArrowLeft size={17} aria-hidden /> Esercizi d’esame</Link>
        <button type="button" onClick={fam.varianti.length > 1 ? altro : rifai} className="btn"><Shuffle size={17} aria-hidden /> Cambia</button>
      </div>
      <Esercizio
        key={`${id}:${v}:${n}`}
        sc={sc}
        fam={fam}
        v={v}
        n={n}
        onSegna={onSegna}
        altri={
          <>
            <button type="button" onClick={rifai} className="btn btn-ink"><RefreshCw size={18} aria-hidden /> Rifallo con altri dati</button>
            {fam.varianti.length > 1 && <button type="button" onClick={altro} className="btn"><Shuffle size={18} aria-hidden /> Un altro esercizio</button>}
          </>
        }
      />
    </div>
  )
}

import { motion, useReducedMotion } from 'framer-motion'
import { RotateCcw, RotateCw, Trash2, Undo2 } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useLargo } from '../lesson/kit'
import { toneSvg } from '../viz/tones'
import type { Nodo } from './tipi'

/*
  Un albero binario da costruire con le mani. Si tocca un nodo e compaiono i posti
  liberi sotto di lui; lo stesso nodo si può ruotare a destra o a sinistra. Ogni
  mossa ha anche il suo tasto, così funziona dal telefono e dalla tastiera.
*/
type Via = string // '' è la radice, poi una lettera per ogni passo: s a sinistra, d a destra
type Lato = 's' | 'd'

const prendi = (n: Nodo | undefined, via: Via): Nodo | undefined => (via === '' ? n : prendi(n?.[via[0] as Lato], via.slice(1)))
function cambia(n: Nodo | undefined, via: Via, f: (x: Nodo | undefined) => Nodo | undefined): Nodo | undefined {
  if (via === '') return f(n)
  if (!n) return n
  const lato = via[0] as Lato
  const figlio = cambia(n[lato], via.slice(1), f)
  const { [lato]: _, ...resto } = n
  return figlio ? { ...resto, [lato]: figlio } : (resto as Nodo)
}
const senza = (n: Nodo, lato: Lato): Nodo => {
  const { [lato]: _, ...resto } = n
  return resto as Nodo
}
export const ruotaDestra = (n: Nodo): Nodo => (n.s ? { ...n.s, d: n.s.d ? { ...n, s: n.s.d } : senza(n, 's') } : n)
export const ruotaSinistra = (n: Nodo): Nodo => (n.d ? { ...n.d, s: n.d.s ? { ...n, d: n.d.s } : senza(n, 'd') } : n)
const conta = (n?: Nodo): Nodo['k'][] => (n ? [n.k, ...conta(n.s), ...conta(n.d)] : [])

/** Le chiavi ancora da mettere, contando anche i doppioni. */
export function restano(chiavi: Nodo['k'][], albero?: Nodo, parti?: Nodo): Nodo['k'][] {
  const messe = conta(albero)
  for (const k of conta(parti)) {
    const i = messe.findIndex((x) => String(x) === String(k))
    if (i >= 0) messe.splice(i, 1)
  }
  return chiavi.filter((k) => {
    const i = messe.findIndex((x) => String(x) === String(k))
    if (i < 0) return true
    messe.splice(i, 1)
    return false
  })
}

interface Posto {
  via: Via
  k: Nodo['k'] | null // null è un posto libero
  x: number
  y: number
  padre?: Via
}
function disponi(n: Nodo | undefined, fantasmi: Via | null): { posti: Posto[]; colonne: number; livelli: number } {
  const posti: Posto[] = []
  let colonne = 0
  let livelli = 0
  const giro = (x: Nodo | undefined, via: Via, y: number, padre?: Via) => {
    const libero = !x && (via === '' ? !n : fantasmi !== null && via.slice(0, -1) === fantasmi)
    if (!x && !libero) return
    livelli = Math.max(livelli, y)
    if (x) giro(x.s, `${via}s`, y + 1, via)
    posti.push({ via, k: x ? x.k : null, x: colonne++, y, padre })
    if (x) giro(x.d, `${via}d`, y + 1, via)
  }
  giro(n, '', 0)
  return { posti, colonne: Math.max(1, colonne), livelli }
}

interface Props {
  valore?: Nodo
  chiavi: Nodo['k'][]
  parti?: Nodo
  inOrdine?: boolean // le chiavi vanno messe nell'ordine dato
  ruota?: boolean
  cambia: (n: Nodo | undefined) => void
  fermo?: boolean
}
export function AlberoVivo({ valore, chiavi, parti, inOrdine, ruota, cambia: scrivi, fermo }: Props) {
  const calmo = useReducedMotion()
  const [scelto, setScelto] = useState<Via | null>(null)
  const [chiave, setChiave] = useState<number>(0) // quale delle chiavi rimaste
  const storia = useRef<(Nodo | undefined)[]>([])
  const [cornice, W] = useLargo(720, 260)
  const mancano = restano(chiavi, valore, parti)
  const attiva = inOrdine ? 0 : Math.min(chiave, Math.max(0, mancano.length - 1))
  const k = mancano[attiva]
  const nodo = scelto !== null ? prendi(valore, scelto) : undefined
  useEffect(() => {
    if (scelto !== null && !prendi(valore, scelto)) setScelto(null)
  }, [valore, scelto])

  const { posti, colonne, livelli } = useMemo(() => disponi(valore, !fermo && k !== undefined && nodo ? scelto : null), [valore, scelto, k, nodo, fermo])
  const UX = Math.max(19.5, Math.min(46, (W - 28) / colonne)) // sulla stessa riga i nodi stanno ad almeno due colonne di distanza
  const R = 18
  const bordo = Math.max(0, R + 6 - UX / 2)
  const largo = Math.max(colonne * UX + 2 * bordo, 80)
  const alto = (livelli + 1) * 62 + 14
  const px = (p: Posto) => bordo + p.x * UX + UX / 2
  const py = (p: Posto) => p.y * 62 + R + 10
  const di = new Map(posti.map((p) => [p.via, p]))

  const fai = (n: Nodo | undefined, poi: Via | null = scelto) => {
    storia.current.push(valore)
    scrivi(n)
    setScelto(poi)
  }
  const metti = (via: Via) => {
    if (k === undefined || prendi(valore, via)) return
    fai(via === '' ? { k } : cambia(valore, via.slice(0, -1), (p) => p && { ...p, [via.at(-1) as Lato]: { k } }), via)
    setChiave(0)
  }
  const togli = () => scelto !== null && fai(cambia(valore, scelto, () => undefined), scelto === '' ? null : scelto.slice(0, -1))
  const gira = (f: (n: Nodo) => Nodo) => scelto !== null && fai(cambia(valore, scelto, (n) => n && f(n)), scelto)
  const foglia = !!nodo && !nodo.s && !nodo.d
  const diPartenza = conta(parti).map(String)
  const nome = (p: Posto) => (p.padre === undefined ? 'radice' : `figlio ${p.via.at(-1) === 's' ? 'sinistro' : 'destro'} di ${prendi(valore, p.padre)?.k}`)
  const tr = calmo ? { duration: 0 } : { type: 'spring' as const, stiffness: 320, damping: 30 }

  return (
    <div>
      {!fermo && chiavi.length > 0 && (
        <div className="mb-3">
          <p className="text-[15.5px] font-semibold">{mancano.length ? (inOrdine ? 'Da mettere, in quest’ordine' : 'Chiavi da mettere') : 'Le hai messe tutte'}</p>
          {mancano.length > 0 && (
            <div className="mt-1.5 flex flex-wrap gap-2" role="group" aria-label="Chiavi da mettere">
              {mancano.map((x, i) => (
                <button key={`${x}-${i}`} type="button" disabled={inOrdine && i > 0} aria-pressed={i === attiva} onClick={() => setChiave(i)} className={`grid h-11 min-w-11 place-items-center rounded-full border-[1.5px] px-2.5 text-[16px] font-semibold tabular-nums ${i === attiva ? 'border-ink bg-yellow' : 'border-edge bg-white disabled:opacity-55'}`}>{x}</button>
              ))}
            </div>
          )}
        </div>
      )}
      <div ref={cornice} className="overflow-x-auto rounded-(--radius-scheda) border-[1.5px] border-line bg-white py-2">
        <svg viewBox={`0 0 ${largo} ${alto}`} className="mx-auto block" style={{ width: largo, height: alto, maxWidth: 'none' }} role="group" aria-label="Albero">
          {posti.map((p) => {
            const a = p.padre !== undefined && di.get(p.padre)
            return a ? <motion.line key={`l${p.k === null ? `+${p.via}` : `${p.k}-${p.via.length}`}`} initial={false} animate={{ x1: px(a), y1: py(a), x2: px(p), y2: py(p) }} transition={tr} stroke="var(--cella-bordo)" strokeWidth={2.4} strokeDasharray={p.k === null ? '4 4' : undefined} /> : null
          })}
          {posti.map((p) => {
            const qui = p.via === scelto && p.k !== null
            const [f, s, t] = toneSvg[qui ? 'active' : 'idle']
            const tocca = () => (p.k === null ? metti(p.via) : setScelto(qui ? null : p.via))
            return (
              <motion.g key={p.k === null ? `+${p.via}` : `${p.k}#${posti.filter((q) => q.k === p.k && q.x < p.x).length}`} initial={false} animate={{ x: px(p), y: py(p) }} transition={tr} role={fermo ? undefined : 'button'} tabIndex={fermo ? undefined : 0} aria-pressed={p.k === null ? undefined : qui} aria-label={p.k === null ? `Metti ${k} come ${nome(p)}` : `Nodo ${p.k}, ${nome(p)}`} onClick={fermo ? undefined : tocca} onKeyDown={fermo ? undefined : (e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), tocca())} className={fermo ? '' : 'cursor-pointer'}>
                <circle r={R + 4} fill="transparent" />
                <circle r={R} fill={p.k === null ? '#fff' : f} stroke={p.k === null ? 'var(--color-pink-deep)' : s} strokeWidth={2.2} strokeDasharray={p.k === null ? '4 3' : undefined} />
                <text textAnchor="middle" dy="0.35em" fontSize={p.k !== null && String(p.k).length > 2 ? 12.5 : 15.5} fontWeight={650} fill={p.k === null ? 'var(--color-pink-deep)' : t}>{p.k === null ? '+' : p.k}</text>
              </motion.g>
            )
          })}
        </svg>
      </div>
      {!fermo && (
        <div className="mt-2.5 flex min-h-11 flex-wrap items-center gap-2" aria-live="polite">
          {nodo && scelto !== null ? (
            <>
              {k !== undefined && !nodo.s && <button type="button" onClick={() => metti(`${scelto}s`)} className="btn">{k} a sinistra di {nodo.k}</button>}
              {k !== undefined && !nodo.d && <button type="button" onClick={() => metti(`${scelto}d`)} className="btn">{k} a destra di {nodo.k}</button>}
              {ruota && nodo.s && <button type="button" onClick={() => gira(ruotaDestra)} className="btn"><RotateCw size={17} aria-hidden /> Ruota {nodo.k} a destra</button>}
              {ruota && nodo.d && <button type="button" onClick={() => gira(ruotaSinistra)} className="btn"><RotateCcw size={17} aria-hidden /> Ruota {nodo.k} a sinistra</button>}
              {foglia && chiavi.some((x) => String(x) === String(nodo.k)) && !(diPartenza.includes(String(nodo.k)) && !chiavi.map(String).includes(String(nodo.k))) && <button type="button" onClick={togli} className="btn"><Trash2 size={17} aria-hidden /> Togli {nodo.k}</button>}
            </>
          ) : (
            <span className="text-[15.5px] text-ink-soft">{!valore && k !== undefined ? `Tocca il + per mettere ${k} nella radice.` : ruota ? 'Tocca un nodo per ruotarlo o per appenderci una chiave.' : k !== undefined ? `Tocca il nodo sotto cui va ${k}.` : 'Se qualcosa non torna, tocca una foglia e toglila.'}</span>
          )}
          {storia.current.length > 0 && (
            <button type="button" onClick={() => { scrivi(storia.current.pop()); setScelto(null) }} className="btn ml-auto"><Undo2 size={17} aria-hidden /> Annulla</button>
          )}
        </div>
      )}
    </div>
  )
}

import { motion, useReducedMotion } from 'framer-motion'
import { useEffect, useState, type KeyboardEvent } from 'react'
import { T } from '../../../components/disegno'
import { bus } from '../../../lib/bus'
import { makeRng } from '../../../lib/rng'
import { altezza, innesta, nuoviNumeri, type Ramo } from './logica'
import { stretto, type Partita } from './tipi'

const PASSO = 66
const testo = { fontFamily: "'Literata Variable', serif", fontWeight: 700 }

interface Punto {
  k: string
  x: number
  y: number
  v?: number
  padre?: string
  da?: [number, number] // estremi tra cui deve stare chi viene appeso qui
}

/** Mele e posti liberi si alternano da sinistra a destra, quindi basta contarli. */
function disponi(t: Ramo, W: number) {
  const out: Punto[] = []
  const giro = (r: Ramo | undefined, prof: number, padre: string | undefined, lato: string, min: number, max: number) => {
    if (!r) {
      out.push({ k: `${padre}${lato}`, x: 0, y: prof, padre, da: [min, max] })
      return
    }
    giro(r.s, prof + 1, `n${r.v}`, 's', min, r.v)
    out.push({ k: `n${r.v}`, x: 0, y: prof, v: r.v, padre })
    giro(r.d, prof + 1, `n${r.v}`, 'd', r.v, max)
  }
  giro(t, 0, undefined, '', -Infinity, Infinity)
  const passo = Math.min(74, W / out.length)
  out.forEach((p, i) => {
    p.x = W / 2 + (i - (out.length - 1) / 2) * passo
    p.y = 74 + p.y * PASSO
  })
  return out
}

/** Numeri che danno un albero non troppo alto, così ci sta nel disegno. */
function scegli(seme: number) {
  const r = makeRng(seme)
  for (;;) {
    const n = nuoviNumeri(r)
    if (altezza(n.reduce<Ramo | undefined>((a, x) => innesta(a, x), undefined)) <= 3) return n
  }
}

const Nodo = ({ v, nuovo }: { v: number; nuovo?: boolean }) => (
  <>
    <circle r="21" fill={nuovo ? T.grano : T.ink} stroke={nuovo ? T.ink : '#fff'} strokeWidth="2.5" />
    <text textAnchor="middle" dy="0.35em" fontSize="20" fill={nuovo ? T.ink : '#fff'} style={testo}>
      {v}
    </text>
  </>
)

export default function Albero({ seme, aiuto, dici, vinto, finito }: Partita) {
  const fermo = useReducedMotion()
  const [numeri] = useState(() => scegli(seme))
  const [W] = useState(() => (stretto() ? 430 : 600))
  const [messi, setMessi] = useState(1)
  const [errori, setErrori] = useState(0)
  const [sbagliato, setSbagliato] = useState('')
  const [consiglio, setConsiglio] = useState(false)
  const albero = numeri.slice(0, messi).reduce<Ramo | undefined>((a, x) => innesta(a, x), undefined)!
  const punti = disponi(albero, W)
  const dove = Object.fromEntries(punti.map((p) => [p.k, p]))
  const nuovo = numeri[messi]
  const finita = messi === numeri.length

  const appendi = (p: Punto) => {
    if (finita || !p.da) return
    const [min, max] = p.da
    setConsiglio(false)
    if (nuovo > min && nuovo < max) {
      setSbagliato('')
      setMessi(messi + 1)
      bus.emit({ type: 'sound', kind: 'ok' })
      if (messi + 1 < numeri.length) dici(`Il ${nuovo} è al suo posto. Adesso tocca al ${numeri[messi + 1]}.`)
      else if (!errori) vinto('Tutti al loro posto senza sbagliare. Leggi i nodi da sinistra a destra, sono in ordine.')
      else finito(`Tutte appese, con ${errori === 1 ? 'un ripensamento' : `${errori} ripensamenti`}. Leggile da sinistra a destra, sono in ordine.`)
      return
    }
    // il primo bivio dove le due strade si separano
    let r: Ramo | undefined = albero
    let bivio = albero.v
    while (r) {
      bivio = r.v
      const suo: boolean = nuovo < r.v
      const mio: boolean = max <= r.v
      if (suo !== mio) break
      r = suo ? r.s : r.d
    }
    setErrori(errori + 1)
    setSbagliato(p.k)
    window.setTimeout(() => setSbagliato(''), 600)
    bus.emit({ type: 'sound', kind: 'ko' })
    dici(`Il ${nuovo} è più ${nuovo < bivio ? 'piccolo' : 'grande'} di ${bivio}, quindi va cercato alla sua ${nuovo < bivio ? 'sinistra' : 'destra'}.`, 'triste')
  }
  useEffect(() => {
    if (!aiuto || finita) return
    setConsiglio(true)
    const passi: string[] = []
    for (let r: Ramo | undefined = albero; r; r = nuovo < r.v ? r.s : r.d) passi.push(`${nuovo < r.v ? 'a sinistra' : 'a destra'} di ${r.v}`)
    dici(`Parti dall’alto e confronta. Il ${nuovo} va ${passi.join(', poi ')}.`)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [aiuto])

  const H = 74 + PASSO * 4 + 26
  return (
    <div className="flex w-full justify-center overflow-hidden">
      <svg viewBox={`0 0 ${W} ${H}`} className="block w-full max-w-[820px] select-none overflow-visible" role="group" aria-label="Albero binario di ricerca">
        {punti.map((p) => {
          if (!p.padre) return null
          const q = dove[p.padre]
          return <motion.path key={`r${p.k}`} initial={false} animate={{ d: `M${q.x} ${q.y} L${p.x} ${p.y}` }} transition={{ type: 'spring', stiffness: 170, damping: 22 }} stroke={p.v === undefined ? '#fff' : T.ink} strokeWidth={p.v === undefined ? 3 : 4} strokeDasharray={p.v === undefined ? '2 9' : undefined} fill="none" strokeLinecap="round" />
        })}
        {punti.map((p) =>
          p.v !== undefined ? (
            <motion.g key={p.k} initial={fermo ? false : { x: 64, y: H - 60, scale: 1.3 }} animate={{ x: p.x, y: p.y, scale: 1 }} transition={{ type: 'spring', stiffness: 150, damping: 17 }}>
              <motion.g animate={finita && !fermo ? { scale: [1, 1.2, 1] } : { scale: 1 }} transition={{ duration: 0.9, delay: p.x / 900 }}>
                <Nodo v={p.v} />
              </motion.g>
            </motion.g>
          ) : (
            !finita && (
              <motion.g
                key={p.k}
                initial={false}
                animate={{ x: p.x, y: p.y }}
                transition={{ type: 'spring', stiffness: 170, damping: 22 }}
                className="tocca"
                role="button"
                tabIndex={0}
                aria-label={p.da![0] === -Infinity ? `Posto per numeri sotto ${p.da![1]}` : p.da![1] === Infinity ? `Posto per numeri sopra ${p.da![0]}` : `Posto tra ${p.da![0]} e ${p.da![1]}`}
                onClick={() => appendi(p)}
                onKeyDown={(e: KeyboardEvent) => {
                  if (e.key !== 'Enter' && e.key !== ' ') return
                  e.preventDefault()
                  appendi(p)
                }}
              >
                <rect x={-Math.min(37, W / punti.length / 2)} y="-34" width={Math.min(74, W / punti.length)} height="66" fill="transparent" />
                <circle className="su" r="17" fill={sbagliato === p.k ? '#f4bfb3' : consiglio && nuovo > p.da![0] && nuovo < p.da![1] ? T.grano : '#fff'} stroke={sbagliato === p.k ? T.mela : T.pino} strokeWidth="3" strokeDasharray="6 5" />
                <circle className="anello" r="24" fill="none" stroke={T.blu} strokeWidth="4" />
              </motion.g>
            )
          ),
        )}
        {!finita && (
          <g transform={`translate(64 ${H - 60})`} aria-hidden>
            <motion.g key={nuovo} initial={fermo ? false : { scale: 0 }} animate={{ scale: 1.4 }} transition={{ type: 'spring', stiffness: 260, damping: 14 }}>
              <Nodo v={nuovo} nuovo />
            </motion.g>
          </g>
        )}
      </svg>
    </div>
  )
}

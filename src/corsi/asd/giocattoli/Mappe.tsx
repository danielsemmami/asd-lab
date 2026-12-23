import { motion, useReducedMotion } from 'framer-motion'
import { useEffect, useMemo, useState, type KeyboardEvent } from 'react'
import { T } from '../../../components/disegno'
import { bus } from '../../../lib/bus'
import { makeRng } from '../../../lib/rng'
import { alberoMinimo, componenti, costo, distanze, nuovaStrada, nuoviPonti, pesoTra, vicini, type Mappa } from './logica'
import { stretto, type Partita } from './tipi'

const W = 620
const H = 350
/** La mappa girata in piedi, per lo schermo stretto. */
function gira(m: Mappa): Mappa {
  return { archi: m.archi, nodi: m.nodi.map(([x, y]) => [52 + (y - 76) * 1.19, 66 + (x - 62) * 0.7] as [number, number]) }
}
const vista = (alta: boolean) => (alta ? '0 0 360 440' : `0 0 ${W} ${H}`)
const testo = { fontFamily: "'Literata Variable', serif", fontWeight: 700 }
const premi = (f: () => void) => ({
  onClick: f,
  onKeyDown: (e: KeyboardEvent) => {
    if (e.key !== 'Enter' && e.key !== ' ') return
    e.preventDefault()
    f()
  },
})

function Cartellino({ x, y, n, fondo = '#fff' }: { x: number; y: number; n: number; fondo?: string }) {
  return (
    <g transform={`translate(${x} ${y})`} pointerEvents="none">
      <rect x="-19" y="-15" width="38" height="30" rx="11" fill={fondo} />
      <text textAnchor="middle" dy="0.35em" fontSize="21" fill={T.ink} style={testo}>
        {n}
      </text>
    </g>
  )
}

/* ------------------------------------------------------------------ strada */
const LUOGHI = [...'ABCDEFGH'].map((l) => `in ${l}`)

export function Strada({ seme, aiuto, dici, vinto, finito }: Partita) {
  const fermo = useReducedMotion()
  const [alta] = useState(stretto)
  const [m] = useState(() => (alta ? gira(nuovaStrada(makeRng(seme))) : nuovaStrada(makeRng(seme))))
  const [giro, setGiro] = useState([0])
  const [consiglio, setConsiglio] = useState(-1)
  const meglio = useMemo(() => distanze(m, 0).d[7], [m])
  const qui = giro.at(-1)!
  const minuti = giro.slice(1).reduce((s, v, k) => s + pesoTra(m, giro[k], v)!, 0)
  const attorno = vicini(m, qui).map(([v]) => v)
  const battuta = (a: number, b: number) => giro.some((v, k) => k > 0 && ((giro[k - 1] === a && v === b) || (giro[k - 1] === b && v === a)))
  const [finita, setFinita] = useState(false)

  const vai = (v: number) => {
    if (finita || v === qui) return
    setConsiglio(-1)
    const prima = giro.indexOf(v)
    if (prima >= 0) {
      const g = giro.slice(0, prima + 1)
      setGiro(g)
      bus.emit({ type: 'sound', kind: 'tick' })
      dici(`Sei di nuovo ${LUOGHI[v]}, e i millisecondi in più te li ho tolti.`)
      return
    }
    const w = pesoTra(m, qui, v)
    if (w === undefined) {
      dici(`Da qui non c’è un collegamento diretto. Puoi andare solo sui nodi con l’anello.`, 'triste')
      return
    }
    const g = [...giro, v]
    const tot = minuti + w
    setGiro(g)
    if (v !== 7) {
      bus.emit({ type: 'sound', kind: 'pop' })
      dici(`Sei ${LUOGHI[v]} dopo ${tot} millisecondi.`)
      return
    }
    if (tot === meglio) {
      setFinita(true)
      vinto(`Il pacchetto arriva in H dopo ${tot} millisecondi. Non esiste una strada più corta.`)
    } else finito(`Il pacchetto arriva dopo ${tot} millisecondi, ma ne bastano ${meglio}. Tocca un nodo dove sei già passato e riparti da lì.`)
  }
  useEffect(() => {
    if (!aiuto || qui === 7) return
    const { d } = distanze(m, 7)
    const [v] = vicini(m, qui).reduce((a, b) => (d[b[0]] + b[1] < d[a[0]] + a[1] ? b : a))
    setConsiglio(v)
    dici(`Da qui conviene passare ${LUOGHI[v]}. ${v === 7 ? 'Sei quasi arrivato.' : `Poi mancano ${d[v]} millisecondi.`}`)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [aiuto])

  return (
    <div className="flex w-full justify-center overflow-hidden">
      <svg viewBox={vista(alta)} className="block w-full max-w-[860px] select-none overflow-visible" role="group" aria-label="Mappa delle strade">
        {m.archi.map(([a, b], i) => {
          const si = battuta(a, b)
          return (
            <g key={i}>
              <line x1={m.nodi[a][0]} y1={m.nodi[a][1]} x2={m.nodi[b][0]} y2={m.nodi[b][1]} stroke={si ? T.ink : '#fff'} strokeWidth={si ? 9 : 7} strokeLinecap="round" />
            </g>
          )
        })}
        {m.archi.map(([a, b, w], i) => (
          <Cartellino key={i} x={(m.nodi[a][0] + m.nodi[b][0]) / 2} y={(m.nodi[a][1] + m.nodi[b][1]) / 2} n={w} fondo={battuta(a, b) ? T.grano : '#fff'} />
        ))}
        {m.nodi.map(([x, y], v) => {
          const vicino = attorno.includes(v) && !finita
          return (
            <g key={v} transform={`translate(${x} ${y})`} className="tocca" role="button" tabIndex={vicino || giro.includes(v) ? 0 : -1} aria-label={`Vai ${LUOGHI[v]}${vicino ? `, ${pesoTra(m, qui, v)} millisecondi` : ''}`} {...premi(() => vai(v))}>
              <circle r="40" fill="transparent" />
              {vicino && (
                <motion.circle r="31" fill="none" stroke={consiglio === v ? T.viola : T.ink} strokeWidth={consiglio === v ? 5 : 2.5} strokeDasharray={consiglio === v ? undefined : '3 7'} strokeLinecap="round" animate={fermo ? undefined : { scale: consiglio === v ? [1, 1.14, 1] : [1, 1.05, 1] }} transition={{ duration: consiglio === v ? 0.7 : 1.7, repeat: Infinity, delay: v * 0.1 }} />
              )}
              <circle className="anello" r="36" fill="none" stroke={T.blu} strokeWidth="4" />
              <circle className="su" r="23" fill={giro.includes(v) ? T.ink : v === 7 ? T.grano : '#fff'} stroke={T.ink} strokeWidth="2.5" />
              <text textAnchor="middle" dy="0.35em" fontSize="21" fill={giro.includes(v) ? '#fff' : T.ink} style={testo} pointerEvents="none">
                {'ABCDEFGH'[v]}
              </text>
            </g>
          )
        })}
        <motion.g initial={false} animate={{ x: m.nodi[qui][0], y: m.nodi[qui][1] }} transition={{ type: 'spring', stiffness: 90, damping: 15 }} pointerEvents="none">
          <circle r="29" fill="none" stroke={T.grano} strokeWidth="6" />
          <g transform="translate(19 -21)">
            <rect x="-11" y="-11" width="22" height="22" rx="5" fill={T.grano} stroke={T.ink} strokeWidth="2.5" />
            <path d="M-11 -3 H11 M0 -11 V-3" stroke={T.ink} strokeWidth="2.5" />
          </g>
        </motion.g>
      </svg>
    </div>
  )
}

/* ------------------------------------------------------------------- ponti */
const BANDIERE = ['#ee829c', '#f7bf3c', '#7550cf', '#d03a28', '#f29c55', '#1c73b3', '#57b857', '#ffffff']

function Citta({ v, colore }: { v: number; colore: string }) {
  return (
    <g>
      <motion.circle r="25" initial={false} animate={{ fill: colore }} transition={{ duration: 0.5 }} stroke={T.ink} strokeWidth="2.5" />
      <circle r="16" fill="#fff" />
      <text textAnchor="middle" dy="0.35em" fontSize="19" fill={T.ink} style={testo}>
        {v + 1}
      </text>
    </g>
  )
}

function Ponte({ m, i, fatto, acceso, tocca }: { m: Mappa; i: number; fatto: boolean; acceso: boolean; tocca: () => void }) {
  const [a, b, w] = m.archi[i]
  const [ax, ay] = m.nodi[a]
  const [bx, by] = m.nodi[b]
  const L = Math.hypot(bx - ax, by - ay)
  const ux = (bx - ax) / L
  const uy = (by - ay) / L
  const x1 = ax + ux * 25
  const y1 = ay + uy * 25
  const x2 = bx - ux * 25
  const y2 = by - uy * 25
  return (
    <g className="tocca" role="button" tabIndex={0} aria-pressed={fatto} aria-label={`Cavo tra la città ${a + 1} e la città ${b + 1}, costa ${w}`} {...premi(tocca)}>
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="transparent" strokeWidth="38" />
      <line className="anello" x1={x1} y1={y1} x2={x2} y2={y2} stroke={T.blu} strokeWidth="26" strokeLinecap="round" />
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={acceso ? T.viola : '#fff'} strokeWidth={acceso ? 7 : 4} strokeDasharray="3 11" strokeLinecap="round" opacity={fatto ? 0 : 1} />
      <motion.line initial={false} animate={{ pathLength: fatto ? 1 : 0, opacity: fatto ? 1 : 0 }} x1={x1} y1={y1} x2={x2} y2={y2} stroke={T.ink} strokeWidth="9" transition={{ duration: 0.3 }} />
      <Cartellino x={(x1 + x2) / 2} y={(y1 + y2) / 2} n={w} fondo={fatto ? T.grano : '#fff'} />
    </g>
  )
}

export function Ponti({ seme, aiuto, dici, vinto, finito }: Partita) {
  const [alta] = useState(stretto)
  const [m] = useState(() => (alta ? gira(nuoviPonti(makeRng(seme))) : nuoviPonti(makeRng(seme))))
  const [fatti, setFatti] = useState<number[]>([])
  const [acceso, setAcceso] = useState(-1)
  const migliore = useMemo(() => alberoMinimo(m), [m])
  const minimo = costo(m, migliore)
  const gruppi = componenti(m, fatti)
  const [finita, setFinita] = useState(false)

  const tocca = (i: number) => {
    if (finita) return
    setAcceso(-1)
    const tolto = fatti.includes(i)
    const [a, b, w] = m.archi[i]
    const inTondo = !tolto && gruppi[a] === gruppi[b]
    const nuovi = tolto ? fatti.filter((x) => x !== i) : [...fatti, i]
    setFatti(nuovi)
    bus.emit({ type: 'sound', kind: inTondo ? 'ko' : 'pop' })
    const speso = costo(m, nuovi)
    const quanti = new Set(componenti(m, nuovi)).size
    if (quanti === 1 && speso === minimo) {
      setFinita(true)
      vinto(`Tutte collegate con ${speso} monete, e nessuno può spendere meno.`)
    } else if (inTondo) dici('Quelle due città erano già collegate, passando dalle altre. Questo cavo è di troppo.', 'triste')
    else if (quanti === 1) finito(`Sono tutte collegate con ${speso} monete, ma se ne possono spendere ${minimo}. Togli un cavo caro e cercane uno che lo sostituisca.`)
    else dici(tolto ? `Ti ridò ${w} ${w === 1 ? 'moneta' : 'monete'}. Ora hai speso ${speso} in tutto.` : `Hai speso ${speso} ${speso === 1 ? 'moneta' : 'monete'}. Restano ${quanti} gruppi di città da unire, li riconosci dal colore delle bandiere.`)
  }
  useEffect(() => {
    if (!aiuto || finita) return
    const troppo = fatti.find((i) => !migliore.includes(i))
    const manca = migliore.find((i) => !fatti.includes(i))
    const i = troppo ?? manca
    if (i === undefined) return
    setAcceso(i)
    dici(troppo !== undefined ? `Il cavo da ${m.archi[i][2]} non serve. Prova a toglierlo.` : `Il cavo meno caro che unisce due gruppi diversi costa ${m.archi[i][2]}. Prendi sempre quello.`)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [aiuto])

  return (
    <div className="flex w-full justify-center overflow-hidden">
      <svg viewBox={vista(alta)} className="block w-full max-w-[860px] select-none overflow-visible" role="group" aria-label="Città e cavi">
        {m.archi.map((_, i) => (
          <Ponte key={i} m={m} i={i} fatto={fatti.includes(i)} acceso={acceso === i} tocca={() => tocca(i)} />
        ))}
        {m.nodi.map(([x, y], v) => (
          <g key={v} transform={`translate(${x} ${y})`} pointerEvents="none">
            <Citta v={v} colore={BANDIERE[gruppi[v]]} />
          </g>
        ))}
      </svg>
    </div>
  )
}

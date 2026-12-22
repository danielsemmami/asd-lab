import { motion, useReducedMotion } from 'framer-motion'
import { useEffect, useMemo, useState, type KeyboardEvent, type ReactNode } from 'react'
import { DisegnoPapera } from '../components/Paperella'
import { Casa, Cipresso, T } from '../components/disegno'
import { bus } from '../lib/bus'
import { makeRng } from '../lib/rng'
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
const LUOGHI = ['a casa', 'al mulino', 'al laghetto', 'nel bosco', 'alla fontana', 'al faro', 'al melo', 'allo stagno']
const DISEGNI: ReactNode[] = [
  <Casa key={0} s={1.7} />,
  <g key={1}>
    <path d="M-13 4 L-9 -34 H9 L13 4 Z" fill={T.muro} />
    <path d="M-11 -33 L0 -47 L11 -33 Z" fill={T.tetto} />
    <g transform="translate(0 -33)">
      <g className="raggi" style={{ animationDuration: '14s' }}>
        {[0, 90, 180, 270].map((a) => (
          <path key={a} d="M-2 0 L-7 -28 H3 L2 0 Z" fill="#fff" stroke="#b9a98a" transform={`rotate(${a})`} />
        ))}
      </g>
    </g>
    <path d="M-4 4 v-10 a4 4 0 0 1 8 0 v10 z" fill={T.legno} />
  </g>,
  <g key={2}>
    <ellipse cx="0" cy="-2" rx="34" ry="14" fill={T.acqua} />
    <path d="M-20 -4 q6 -4 12 0 M4 1 q6 -4 12 0" stroke="#fff" strokeWidth="2.6" fill="none" strokeLinecap="round" />
  </g>,
  <g key={3}>
    {[[-17, 34], [15, 38], [0, 50]].map(([x, h]) => (
      <g key={x} transform={`translate(${x} 4)`}>
        <Cipresso h={h} w={1} fill={x ? T.pino : T.pinoS} />
      </g>
    ))}
  </g>,
  <g key={4}>
    <path d="M-25 -8 H25 L20 5 H-20 Z" fill={T.sasso} />
    <ellipse cx="0" cy="-8" rx="25" ry="6" fill={T.acqua} />
    <path d="M-4 -8 V-26 H4 V-8 Z" fill={T.sassoS} />
    <path d="M0 -28 q-15 -8 -17 17 M0 -28 q15 -8 17 17" stroke="#fff" strokeWidth="3" fill="none" strokeLinecap="round" />
  </g>,
  <g key={5}>
    <path d="M-10 4 L-7 -38 H7 L10 4 Z" fill="#fff" />
    <path d="M-9 -9 L-8 -22 H8 L9 -9 Z" fill={T.mela} />
    <rect x="-8" y="-49" width="16" height="11" fill={T.grano} />
    <path d="M-11 -49 L0 -58 L11 -49 Z" fill={T.mela} />
  </g>,
  <g key={6}>
    <path d="M-4 5 V-16 H4 V5 Z" fill={T.legno} />
    <circle cx="0" cy="-28" r="20" fill={T.foglia} />
    {[[-9, -31], [7, -36], [2, -20], [12, -25]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="3.6" fill={T.mela} />)}
  </g>,
  <g key={7}>
    <ellipse cx="0" cy="0" rx="42" ry="19" fill={T.acquaS} />
    <path d="M-22 -2 q6 -4 12 0 M8 6 q6 -4 12 0" stroke="#fff" strokeWidth="2.6" fill="none" strokeLinecap="round" />
    <path d="M27 -6 V-46" stroke={T.legno} strokeWidth="3.4" strokeLinecap="round" />
    <path d="M27 -46 q14 -6 24 2 q-10 4 -24 12 z" fill="#ff8fab" />
  </g>,
]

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
      dici(`Sei di nuovo ${LUOGHI[v]}, e i minuti in più te li ho tolti.`)
      return
    }
    const w = pesoTra(m, qui, v)
    if (w === undefined) {
      dici(`Da qui non c’è una strada diretta. Puoi andare solo dove vedi un cerchio.`, 'triste')
      return
    }
    const g = [...giro, v]
    const tot = minuti + w
    setGiro(g)
    if (v !== 7) {
      bus.emit({ type: 'sound', kind: 'pop' })
      dici(`Sei ${LUOGHI[v]} dopo ${tot} minuti.`)
      return
    }
    if (tot === meglio) {
      setFinita(true)
      vinto(`Arrivo allo stagno in ${tot} minuti. Non esiste una strada più corta.`)
    } else finito(`Arrivo allo stagno in ${tot} minuti, ma si può fare in ${meglio}. Tocca un posto dove sei già passato e riparti da lì.`)
  }
  useEffect(() => {
    if (!aiuto || qui === 7) return
    const { d } = distanze(m, 7)
    const [v] = vicini(m, qui).reduce((a, b) => (d[b[0]] + b[1] < d[a[0]] + a[1] ? b : a))
    setConsiglio(v)
    dici(`Da qui conviene passare ${LUOGHI[v]}. ${v === 7 ? 'Sei quasi arrivato.' : `Poi mancano ${d[v]} minuti.`}`)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [aiuto])

  return (
    <div className="flex w-full justify-center overflow-hidden">
      <svg viewBox={vista(alta)} className="block w-full max-w-[860px] select-none overflow-visible" role="group" aria-label="Mappa delle strade">
        <path d="M-200 74 Q100 18 330 56 T900 34 V700 H-200 Z" fill="#a9df83" />
        <path d="M-200 190 Q80 128 330 196 T900 168 V700 H-200 Z" fill="#98d673" />
        {m.archi.map(([a, b], i) => {
          const si = battuta(a, b)
          return (
            <g key={i}>
              <line x1={m.nodi[a][0]} y1={m.nodi[a][1]} x2={m.nodi[b][0]} y2={m.nodi[b][1]} stroke={si ? T.grano : T.muro} strokeWidth={si ? 17 : 13} strokeLinecap="round" />
              {si && <line x1={m.nodi[a][0]} y1={m.nodi[a][1]} x2={m.nodi[b][0]} y2={m.nodi[b][1]} stroke="#fff" strokeWidth="3" strokeDasharray="2 12" strokeLinecap="round" />}
            </g>
          )
        })}
        {m.archi.map(([a, b, w], i) => (
          <Cartellino key={i} x={(m.nodi[a][0] + m.nodi[b][0]) / 2} y={(m.nodi[a][1] + m.nodi[b][1]) / 2} n={w} fondo={battuta(a, b) ? T.grano : '#fff'} />
        ))}
        {m.nodi.map(([x, y], v) => {
          const vicino = attorno.includes(v) && !finita
          return (
            <g key={v} transform={`translate(${x} ${y})`} className="tocca" role="button" tabIndex={vicino || giro.includes(v) ? 0 : -1} aria-label={`Vai ${LUOGHI[v]}${vicino ? `, ${pesoTra(m, qui, v)} minuti` : ''}`} {...premi(() => vai(v))}>
              <circle r="46" cy="-12" fill="transparent" />
              {vicino && (
                <motion.ellipse cx="0" cy="3" rx="42" ry="19" fill="#fff" fillOpacity={consiglio === v ? 0.95 : 0.45} stroke={consiglio === v ? T.viola : '#fff'} strokeWidth="4" animate={fermo ? undefined : { scale: consiglio === v ? [1, 1.16, 1] : [1, 1.05, 1] }} transition={{ duration: consiglio === v ? 0.7 : 1.7, repeat: Infinity, delay: v * 0.1 }} />
              )}
              <ellipse className="anello" cx="0" cy="3" rx="46" ry="23" fill="none" stroke={T.blu} strokeWidth="4" />
              <g className="su">{DISEGNI[v]}</g>
            </g>
          )
        })}
        <motion.g initial={false} animate={{ x: m.nodi[qui][0], y: m.nodi[qui][1] + 8 }} transition={{ type: 'spring', stiffness: 90, damping: 15 }} pointerEvents="none">
          <DisegnoPapera umore={qui === 7 ? 'felice' : 'calma'} box={{ x: -32, y: -46, width: 58, height: 51 }} />
        </motion.g>
      </svg>
    </div>
  )
}

/* ------------------------------------------------------------------- ponti */
const BANDIERE = ['#ff8fab', '#ffcb3d', '#7550cf', '#d03a28', '#ffa256', '#1c73b3', '#57b857', '#ffffff']

function Isola({ v, colore }: { v: number; colore: string }) {
  return (
    <g>
      <ellipse cy="7" rx="43" ry="22" fill="#fff" opacity="0.4" />
      <ellipse cy="4" rx="37" ry="18" fill="#ffe9b8" />
      <ellipse cy="0" rx="30" ry="13" fill={T.foglia} />
      {v % 3 === 0 && (
        <g transform="translate(-11 2)">
          <Casa s={0.95} />
        </g>
      )}
      {v % 3 === 1 && (
        <g transform="translate(-12 3)">
          <Cipresso h={34} w={0.9} />
        </g>
      )}
      {v % 3 === 2 && <path d="M-22 2 q2 -14 12 -13 q9 -8 15 3 q8 1 6 10 z" fill={T.pino} />}
      <path d="M14 1 V-37" stroke={T.legno} strokeWidth="3.4" strokeLinecap="round" />
      <motion.path d="M15 -37 q10 -6 23 0 q-4 7 0 14 q-13 -5 -23 1 z" initial={false} animate={{ fill: colore }} transition={{ duration: 0.5 }} stroke="#17362d" strokeOpacity="0.18" />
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
  const x1 = ax + ux * 30
  const y1 = ay + uy * 15
  const x2 = bx - ux * 30
  const y2 = by - uy * 15
  const l = Math.hypot(x2 - x1, y2 - y1)
  const angolo = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI
  return (
    <g className="tocca" role="button" tabIndex={0} aria-pressed={fatto} aria-label={`Ponte tra l’isola ${a + 1} e l’isola ${b + 1}, costa ${w}`} {...premi(tocca)}>
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="transparent" strokeWidth="38" />
      <line className="anello" x1={x1} y1={y1} x2={x2} y2={y2} stroke={T.blu} strokeWidth="26" strokeLinecap="round" />
      <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={acceso ? T.viola : '#fff'} strokeWidth={acceso ? 7 : 4} strokeDasharray="3 11" strokeLinecap="round" opacity={fatto ? 0 : 1} />
      <g transform={`translate(${x1} ${y1}) rotate(${angolo})`}>
        <motion.g initial={false} animate={{ scaleX: fatto ? 1 : 0, opacity: fatto ? 1 : 0 }} style={{ originX: 0, originY: 0.5 }} transition={{ type: 'spring', stiffness: 220, damping: 22 }}>
          <rect x="0" y="-9" width={l} height="18" rx="3" fill="#c98a55" />
          {Array.from({ length: Math.floor(l / 11) }, (_, k) => <path key={k} d={`M${6 + k * 11} -9 v18`} stroke="#8a5a34" strokeWidth="1.7" />)}
          <path d={`M0 -9 H${l} M0 9 H${l}`} stroke="#7a4c2a" strokeWidth="3.4" strokeLinecap="round" />
        </motion.g>
      </g>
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
    } else if (inTondo) dici('Quelle due isole erano già collegate, passando dalle altre. Questo ponte è di troppo.', 'triste')
    else if (quanti === 1) finito(`Sono tutte collegate con ${speso} monete, ma se ne possono spendere ${minimo}. Togli un ponte caro e cercane uno che lo sostituisca.`)
    else dici(tolto ? `Ti ridò ${w} ${w === 1 ? 'moneta' : 'monete'}. Ora hai speso ${speso} in tutto.` : `Hai speso ${speso} ${speso === 1 ? 'moneta' : 'monete'}. Restano ${quanti} gruppi di isole da unire, li riconosci dal colore delle bandiere.`)
  }
  useEffect(() => {
    if (!aiuto || finita) return
    const troppo = fatti.find((i) => !migliore.includes(i))
    const manca = migliore.find((i) => !fatti.includes(i))
    const i = troppo ?? manca
    if (i === undefined) return
    setAcceso(i)
    dici(troppo !== undefined ? `Il ponte da ${m.archi[i][2]} non serve. Prova a toglierlo.` : `Il ponte meno caro che unisce due gruppi diversi costa ${m.archi[i][2]}. Prendi sempre quello.`)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [aiuto])

  return (
    <div className="flex w-full justify-center overflow-hidden">
      <svg viewBox={vista(alta)} className="block w-full max-w-[860px] select-none overflow-visible" role="group" aria-label="Isole e ponti">
        {[[70, 60], [470, 320], [250, 30], [90, 330], [590, 40], [560, 300], [250, 330], [-60, 190], [690, 170], [300, 440], [60, 470]].map(([x, y], i) => (
          <path key={i} className="onda" style={{ animationDelay: `${-i}s` }} d={`M${x - 24} ${y} q8 -7 16 0 q8 7 16 0 q8 -7 16 0`} stroke="#fff" strokeOpacity="0.6" strokeWidth="3" fill="none" strokeLinecap="round" />
        ))}
        {m.archi.map((_, i) => (
          <Ponte key={i} m={m} i={i} fatto={fatti.includes(i)} acceso={acceso === i} tocca={() => tocca(i)} />
        ))}
        {m.nodi.map(([x, y], v) => (
          <g key={v} transform={`translate(${x} ${y})`} pointerEvents="none">
            <Isola v={v} colore={BANDIERE[gruppi[v]]} />
          </g>
        ))}
      </svg>
    </div>
  )
}

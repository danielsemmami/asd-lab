import { LayoutGroup, motion, useAnimationControls, useReducedMotion } from 'framer-motion'
import { useEffect, useMemo, useRef, useState } from 'react'
import { T } from '../../../components/disegno'
import { bus } from '../../../lib/bus'
import { makeRng } from '../../../lib/rng'
import { miglioreZaino, nuovoZaino } from './logica'
import type { Partita } from './tipi'

const NOMI: Record<string, string> = { tenda: 'la tenda', torcia: 'la torcia', mele: 'le mele', macchina: 'la macchina fotografica', libro: 'il libro', chitarra: 'la chitarra', ombrello: 'l’ombrello', borraccia: 'la borraccia' }

/* disegni in un quadrato di 64 */
const COSE: Record<string, JSX.Element> = {
  tenda: (
    <>
      <path d="M4 54 L30 12 L60 54 Z" fill="#f29c55" />
      <path d="M30 12 L44 54 H18 Z" fill="#15213a" opacity="0.75" />
      <path d="M30 12 L18 54 H28 Z" fill="#f6d1ae" />
      <path d="M30 12 V5" stroke={T.legno} strokeWidth="3" strokeLinecap="round" />
    </>
  ),
  torcia: (
    <g transform="rotate(38 32 32)">
      <path d="M20 4 L4 -12 H60 L44 4 Z" fill="#f7dd95" opacity="0.7" transform="translate(0 10)" />
      <path d="M20 14 H44 L39 26 H25 Z" fill={T.mela} />
      <rect x="25" y="26" width="14" height="34" rx="4" fill={T.viola} />
      <rect x="29" y="33" width="6" height="9" rx="3" fill="#fff" />
    </g>
  ),
  mele: (
    <>
      <circle cx="21" cy="42" r="15" fill={T.mela} />
      <circle cx="43" cy="42" r="15" fill="#e0503a" />
      <circle cx="32" cy="25" r="14" fill={T.foglia} />
      <path d="M32 12 q0 -6 5 -8 M21 28 q0 -4 -3 -6" stroke={T.legno} strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M15 38 q2 -5 6 -5" stroke="#fff" strokeWidth="3" fill="none" strokeLinecap="round" opacity="0.7" />
    </>
  ),
  macchina: (
    <>
      <path d="M21 17 L25 9 H39 L43 17 Z" fill="#0f6fa8" />
      <rect x="5" y="16" width="54" height="38" rx="8" fill={T.blu} />
      <circle cx="32" cy="35" r="14" fill="#fff" />
      <circle cx="32" cy="35" r="9" fill={T.ink} />
      <circle cx="29" cy="32" r="3" fill={T.acqua} />
      <rect x="46" y="21" width="8" height="5" rx="2" fill={T.grano} />
    </>
  ),
  libro: (
    <>
      <path d="M32 16 Q18 7 4 13 V52 Q18 46 32 55 Q46 46 60 52 V13 Q46 7 32 16 Z" fill="#fff" stroke={T.pino} strokeWidth="4" strokeLinejoin="round" />
      <path d="M32 16 V55 M11 23 q8 -2 14 3 M11 32 q8 -2 14 3 M53 23 q-8 -2 -14 3 M53 32 q-8 -2 -14 3" stroke={T.pino} strokeWidth="2.6" fill="none" strokeLinecap="round" />
    </>
  ),
  chitarra: (
    <g transform="rotate(38 32 32)">
      <rect x="29" y="-6" width="6" height="36" fill={T.legno} />
      <rect x="26" y="-11" width="12" height="9" rx="2" fill="#6d432a" />
      <path d="M32 24 q-12 0 -11 11 q-8 5 -7 14 q2 14 18 14 q16 0 18 -14 q1 -9 -7 -14 q1 -11 -11 -11 z" fill="#e2933f" />
      <circle cx="32" cy="42" r="6" fill="#6d432a" />
      <path d="M32 -4 V54" stroke="#fff" strokeWidth="1.6" />
    </g>
  ),
  ombrello: (
    <>
      <path d="M32 30 V54 q0 7 -8 6" stroke={T.legno} strokeWidth="4" fill="none" strokeLinecap="round" />
      <path d="M4 32 Q8 8 32 8 Q56 8 60 32 Q53 26 46 32 Q39 26 32 32 Q25 26 18 32 Q11 26 4 32 Z" fill="#ee829c" />
      <path d="M32 8 Q22 16 18 32 Q25 26 32 32 Q39 26 46 32 Q42 16 32 8 Z" fill="#f5c9d3" />
    </>
  ),
  borraccia: (
    <>
      <rect x="25" y="4" width="14" height="10" rx="3" fill={T.ink} />
      <path d="M22 14 H42 q6 4 6 12 V54 q0 6 -6 6 H22 q-6 0 -6 -6 V26 q0 -8 6 -12 z" fill="#4fc0b5" />
      <path d="M16 32 H48 V46 H16 Z" fill="#fff" opacity="0.6" />
      <path d="M32 33 q-6 7 0 11 q6 -4 0 -11 z" fill={T.blu} />
    </>
  ),
}

export default function Zaino({ seme, aiuto, dici, vinto, finito }: Partita) {
  const fermo = useReducedMotion()
  const [z] = useState(() => nuovoZaino(makeRng(seme)))
  const [dentro, setDentro] = useState<string[]>([])
  const [chiuso, setChiuso] = useState(false)
  const scossa = useAnimationControls()
  const sacco = useRef<HTMLDivElement>(null)
  const trascina = useRef(false)
  const migliore = useMemo(() => miglioreZaino(z), [z])
  const presi = z.oggetti.filter((o) => dentro.includes(o.id))
  const peso = presi.reduce((s, o) => s + o.peso, 0)
  const valore = presi.reduce((s, o) => s + o.valore, 0)

  const tocca = (id: string) => {
    if (trascina.current || chiuso) return
    const o = z.oggetti.find((x) => x.id === id)!
    if (dentro.includes(id)) {
      setDentro(dentro.filter((x) => x !== id))
      bus.emit({ type: 'sound', kind: 'tick' })
      dici(`Hai tirato fuori ${NOMI[id]}. Ti restano ${z.max - peso + o.peso} chili.`)
      return
    }
    if (peso + o.peso > z.max) {
      bus.emit({ type: 'sound', kind: 'ko' })
      if (!fermo) void scossa.start({ x: [0, -9, 9, -6, 6, 0], transition: { duration: 0.4 } })
      dici(`Con ${NOMI[id]} arrivi a ${peso + o.peso} chili, ma lo zaino ne regge ${z.max}. Tira fuori qualcosa.`, 'triste')
      return
    }
    setDentro([...dentro, id])
    bus.emit({ type: 'sound', kind: 'pop' })
    const resta = z.max - peso - o.peso
    dici(`${NOMI[id][0].toUpperCase()}${NOMI[id].slice(1)} ci ${id === 'mele' ? 'stanno' : 'sta'}. Lo zaino vale ${valore + o.valore} e ${resta === 1 ? 'resta un chilo' : resta ? `restano ${resta} chili` : 'non ci sta più niente'}.`)
  }
  const parti = () => {
    if (valore === migliore.valore) {
      setChiuso(true)
      vinto(`Lo zaino vale ${valore}, e non esiste un modo di riempirlo meglio.`)
    } else finito(`Lo zaino vale ${valore}, ma si può arrivare a ${migliore.valore}. A volte due cose leggere valgono più di una pesante.`)
  }
  useEffect(() => {
    if (!aiuto || chiuso) return
    const togli = dentro.find((x) => !migliore.scelti.includes(x))
    const metti = migliore.scelti.find((x) => !dentro.includes(x))
    dici(togli ? `Senza ${NOMI[togli]} si può fare meglio.` : metti ? `Io ci metterei ${NOMI[metti]}.` : 'Per me è già perfetto, si può partire.')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [aiuto])

  const cosa = (id: string, ins: boolean) => {
    const o = z.oggetti.find((x) => x.id === id)!
    return (
      <motion.button
        key={id}
        layoutId={`cosa-${id}`}
        type="button"
        drag={!chiuso}
        dragSnapToOrigin
        dragElastic={1}
        dragMomentum={false}
        whileDrag={{ scale: 1.1, zIndex: 30 }}
        onDragStart={() => {
          trascina.current = true
        }}
        onDragEnd={(_, g) => {
          window.setTimeout(() => (trascina.current = false), 60)
          const r = sacco.current!.getBoundingClientRect()
          const x = g.point.x - window.scrollX
          const y = g.point.y - window.scrollY
          const sopra = x > r.left && x < r.right && y > r.top && y < r.bottom
          trascina.current = false
          if (sopra !== ins) tocca(id)
          trascina.current = true
        }}
        onClick={() => tocca(id)}
        transition={{ type: 'spring', stiffness: 300, damping: 26 }}
        className={`relative flex cursor-grab touch-none flex-col items-center active:cursor-grabbing ${ins ? 'w-[48px] sm:w-[68px]' : 'rounded-2xl bg-white px-1 pb-2 pt-3 sm:px-3'}`}
        aria-label={`${NOMI[id]}, pesa ${o.peso}, vale ${o.valore}, ${ins ? 'nello zaino' : 'fuori'}`}
        aria-pressed={ins}
      >
        <svg viewBox="0 0 64 64" className={`overflow-visible ${ins ? 'w-[40px] sm:w-[52px]' : 'w-[48px] sm:w-[64px]'}`} aria-hidden>
          {COSE[id]}
        </svg>
        {!ins && (
          <span className="mt-1.5 flex items-center gap-2 whitespace-nowrap text-[14.5px] leading-tight">
            <span>{o.peso} kg</span>
            <b className="rounded-md bg-yellow px-1.5">vale {o.valore}</b>
          </span>
        )}
      </motion.button>
    )
  }

  return (
    <LayoutGroup>
      <div className="mx-auto grid w-full max-w-[920px] grid-cols-1 items-center gap-4 px-4 pt-4 sm:gap-6 sm:pt-5 sm:px-8 md:grid-cols-[minmax(0,1fr)_300px]">
        <ul className="grid grid-cols-3 sm:min-h-[236px] gap-2.5 sm:gap-3.5">
          {z.oggetti.map((o) => (
            <li key={o.id} className="grid min-h-[98px] sm:min-h-[112px] rounded-2xl bg-white/35">
              {!dentro.includes(o.id) && cosa(o.id, false)}
            </li>
          ))}
        </ul>
        <motion.div animate={scossa} ref={sacco} className="relative mx-auto w-full max-w-[214px] sm:max-w-[290px]">
          <svg viewBox="0 0 280 270" className="block w-full" aria-hidden>
            <path d="M104 44 q0 -34 36 -34 q36 0 36 34" stroke="#0b5f43" strokeWidth="13" fill="none" strokeLinecap="round" />
            <rect x="12" y="132" width="40" height="92" rx="18" fill="#0b5f43" />
            <rect x="228" y="132" width="40" height="92" rx="18" fill="#0b5f43" />
            <path d="M38 108 Q38 32 140 32 Q242 32 242 108 V236 Q242 262 214 262 H66 Q38 262 38 236 Z" fill={T.pino} />
            <path d="M52 112 Q52 48 140 48 Q228 48 228 112 V172 H52 Z" fill="#15213a" opacity="0.28" />
            <rect x="60" y="190" width="160" height="56" rx="16" fill="#0f7a55" />
          </svg>
          <div className="absolute inset-x-[17%] bottom-[37%] top-[19%] flex flex-wrap content-end justify-center gap-x-0 gap-y-1">{dentro.map((id) => cosa(id, true))}</div>
          <div className="pointer-events-none absolute inset-x-[23%] bottom-[10.5%] h-[17.5%] text-center text-white">
            <span className="block text-[14.5px] font-semibold leading-tight sm:text-[16px]">
              {peso} kg su {z.max}
            </span>
            <span className="mx-auto mt-1 block h-2 w-[86%] sm:mt-1.5 sm:h-2.5 overflow-hidden rounded-full bg-white/25">
              <motion.span className="block h-full rounded-full bg-yellow" initial={false} animate={{ width: `${(peso / z.max) * 100}%` }} />
            </span>
          </div>
          {dentro.length > 0 && !chiuso && (
            <button type="button" onClick={parti} className="btn btn-yellow absolute -bottom-1 left-1/2 -translate-x-1/2 !py-1.5">
              Si parte
            </button>
          )}
        </motion.div>
      </div>
    </LayoutGroup>
  )
}

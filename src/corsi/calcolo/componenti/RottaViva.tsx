import { useReducedMotion } from 'framer-motion'
import { Shuffle } from 'lucide-react'
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { M } from '../../../components/Tex'
import { Curva, Livelli, Maniglia, Piano, Punto } from '../../../viz/Piano'
import { discesa, PAESAGGI, type Paesaggio } from '../num/ottimo'
import { quote } from './Mappa'

/* La carta che apre il corso: una funzione vera e il metodo del gradiente che la scende. */

/** Avvallamenti e rilievi: centro, profondità, larghezza. */
const FOSSE: [number, number, number, number][] = [
  [3.5, -0.75, 2.5, 1.05],
  [0.7, 1.35, 1.5, 0.85],
  [-3.9, 1.1, 1.7, 0.95],
  [-1.3, -1.7, 1.2, 0.9],
  [-1.7, 0.75, -1.3, 0.8],
  [1.55, -0.6, -1.25, 0.7],
  [5.3, 1.5, -1.1, 0.9],
  [-5.4, -1.2, -0.9, 0.9],
]
const arcipelago: Paesaggio = {
  id: 'arcipelago',
  nome: 'una superficie con quattro conche',
  tex: '',
  f: (x, y) => 0.025 * x * x + 0.06 * y * y - FOSSE.reduce((s, [a, b, k, w]) => s + k * Math.exp(-((x - a) ** 2 + (y - b) ** 2) / (2 * w * w)), 0),
  g: (x, y) => {
    let [u, v] = [0.05 * x, 0.12 * y]
    for (const [a, b, k, w] of FOSSE) {
      const e = (k / (w * w)) * Math.exp(-((x - a) ** 2 + (y - b) ** 2) / (2 * w * w))
      u += e * (x - a)
      v += e * (y - b)
    }
    return [u, v]
  },
  x: [-6.4, 6.4],
  y: [-2.9, 2.9],
  minimi: [],
  da: [1.9, 2.5],
  alfa: 0.18,
}
const di = (id: string, x: [number, number], y: [number, number], da: [number, number], alfa: number): Paesaggio => ({ ...PAESAGGI.find((p) => p.id === id)!, x, y, da, alfa })
const CARTE = [arcipelago, di('banana', [-2.6, 3.4], [-0.9, 2.3], [-0.9, 2], 0.03), di('due', [-3.2, 3.2], [-1.6, 1.6], [2.5, 1.35], 0.12), di('valle', [-4, 3], [-1.6, 1.6], [2.4, 1.3], 0.17)]
const SOPRA: Record<string, number> = { arcipelago: 1.1, banana: 0.09, due: 0.62, valle: 0.21 }

export function RottaViva({ children }: { children: ReactNode }) {
  const fermo = useReducedMotion()
  const [quale, setQuale] = useState(0)
  const p = CARTE[quale]
  const [da, setDa] = useState<[number, number]>(p.da)
  const [alfa, setAlfa] = useState(p.alfa)
  const soglie = useMemo(() => quote(p.f, p.x, p.y, 15), [p])
  const pts = useMemo(() => {
    const v = discesa(p.g, da, alfa, 400, 1e-3)
    const fuori = v.findIndex(([x, y]) => Math.abs(x) > 40 || Math.abs(y) > 40)
    return fuori < 0 ? v : v.slice(0, fuori + 1)
  }, [p, da, alfa])
  // la strada si disegna un passo alla volta, più in fretta se è lunga
  const [k, setK] = useState(fermo ? 1e6 : 0)
  const ultima = pts.length - 1
  const arrivo = useRef(ultima)
  arrivo.current = ultima
  useEffect(() => {
    if (fermo) return
    setK(0)
    const passo = Math.max(1, Math.round(ultima / 60))
    const id = window.setInterval(() => {
      if (document.hidden) return
      setK((x) => {
        if (x >= arrivo.current) window.clearInterval(id)
        return x + passo
      })
    }, 45)
    return () => window.clearInterval(id)
  }, [pts, ultima, fermo])
  const vista = pts.slice(0, Math.min(ultima, k) + 1)
  const qui = vista[vista.length - 1]
  const [gx, gy] = p.g(...pts[ultima])
  const fuori = !Number.isFinite(gx + gy) || Math.hypot(...pts[ultima]) > 20
  const ferma = Math.hypot(gx, gy) <= 1e-3
  const dice = k < ultima ? `Passo ${Math.min(k, ultima)}` : fuori ? 'Passo troppo lungo, è scappata dalla carta' : ferma ? `Ferma in fondo dopo ${ultima} passi` : `Dopo ${ultima} passi rimbalza ancora`
  const cambia = () => {
    const n = (quale + 1) % CARTE.length
    setQuale(n)
    setDa(CARTE[n].da)
    setAlfa(CARTE[n].alfa)
  }
  const top = SOPRA[p.id]
  return (
    <section className="relative -mx-4 border-b-[1.5px] border-line first:-mt-6 sm:-mx-6 lg:-mx-10 lg:first:-mt-8" aria-label="Presentazione">
      <Piano x={p.x} y={p.y} uguali forma={0.52} max={620} min={290} assi="no" griglia={false} tacche={false} margini={{ l: 0, r: 0, t: 0, b: 0 }} sfondo="#e3f0ea" nome={`Mappa a curve di livello di ${p.nome}, con una discesa del gradiente`} tocca={(x, y) => setDa([x, y])}>
        <Livelli f={p.f} soglie={soglie} />
        <Curva pts={vista} colore="#fff" spesso={6} opaca={0.9} />
        <Curva pts={vista} colore="var(--color-segno)" spesso={3} />
        {vista.slice(1, 46).map((q, i) => <Punto key={i} x={q[0]} y={q[1]} r={3.6} />)}
        <Punto x={qui[0]} y={qui[1]} r={8} colore={ferma && k >= ultima ? 'var(--color-yellow)' : 'var(--color-segno)'} bordo={ferma && k >= ultima ? 'var(--color-ink)' : '#fff'} />
        <Maniglia x={da[0]} y={da[1]} nome="Punto di partenza della discesa" su={(x, y) => setDa([x, y])} passo={0.1} />
      </Piano>
      <div className="border-ink bg-white max-lg:border-t-[1.5px] lg:absolute lg:bottom-6 lg:left-8 lg:w-[430px] lg:border-2 lg:p-1.5">
        <div className="border-ink/35 px-4 py-5 sm:px-6 lg:border lg:p-5">
          {children}
          <div className="mt-5 border-t border-line pt-3.5">
            <div className="flex items-center gap-3">
              <label htmlFor="passo-rotta" className="shrink-0 text-[16px] font-semibold">Passo <M>{`\\alpha = ${alfa.toFixed(p.id === 'banana' ? 3 : 2)}`}</M></label>
              <input id="passo-rotta" type="range" min={top / 60} max={top} step={top / 60} value={alfa} onChange={(e) => setAlfa(Number(e.target.value))} className="h-11 min-w-0 flex-1" style={{ ['--fill' as string]: `linear-gradient(90deg, var(--color-segno) ${(alfa / top) * 100}%, #fff 0)` }} />
              <button type="button" onClick={cambia} className="grid h-11 w-11 shrink-0 place-items-center rounded-(--radius-tasto) border-[1.5px] border-line hover:border-edge hover:bg-paper" aria-label="Cambia funzione" title="Cambia funzione">
                <Shuffle size={19} />
              </button>
            </div>
            <p className="text-[15.5px] text-ink-soft" aria-live="polite">{dice}</p>
          </div>
        </div>
      </div>
    </section>
  )
}

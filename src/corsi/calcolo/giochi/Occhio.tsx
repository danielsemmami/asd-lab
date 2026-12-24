import { Check } from 'lucide-react'
import { useCallback, useRef, useState } from 'react'
import { FormatArt } from '../../../components/DalCorso'
import { GameOver, Intro } from '../../../components/GameKit'
import { M } from '../../../components/Tex'
import { bus, celebrate } from '../../../lib/bus'
import { makeRng } from '../../../lib/rng'
import { Curva, Maniglia, num, numTex, Piano, Punto, usePiano } from '../../../viz/Piano'
import { giustezza, nuvola, NUVOLE, sse, type Nuvola } from './logica'
import { Esito, Testa, useMassimo } from './pezzi'

const INK = '#2f8f63'
const [XA, XB] = [0.4, 9.6]

/** I quadrati veri: il lato è la distanza in verticale fra il punto e la retta. */
function Quadrati({ n, m, q, colore }: { n: Nuvola; m: number; q: number; colore: string }) {
  const { X, Y } = usePiano()
  return (
    <g fill={colore} fillOpacity="0.16" stroke={colore} strokeWidth="1.3">
      {n.x.map((x, i) => {
        const [a, b] = [Y(n.y[i]), Y(m * x + q)]
        const l = Math.abs(a - b)
        return <rect key={i} x={m > 0 === a < b ? X(x) - l : X(x)} y={Math.min(a, b)} width={l} height={l} />
      })}
    </g>
  )
}

function Foglio({ n, chiudi, avanti, ultima }: { n: Nuvola; chiudi: (v: number) => void; avanti: () => void; ultima: boolean }) {
  const [ya, setYa] = useState(5)
  const [yb, setYb] = useState(5)
  const [fine, setFine] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const m = (yb - ya) / (XB - XA)
  const q = ya - m * XA
  const v = giustezza(n, m, q)
  const mosso = ya !== 5 || yb !== 5
  const conferma = () => {
    if (fine) return
    setFine(true)
    chiudi(v)
    if (v >= 90) celebrate(box.current, v >= 99 ? 1.5 : 0.9)
    bus.emit({ type: 'sound', kind: v >= 80 ? 'win' : 'pop' })
  }
  return (
    <div ref={box} className="paper overflow-hidden">
      <div className="p-3 sm:p-5">
        <Piano x={[0, 10]} y={[0, 10]} forma={0.62} max={440} min={290} nome={`${n.x.length} punti sparsi e una retta da sistemare`} tocca={fine ? undefined : (x, y) => (Math.abs(x - XA) < Math.abs(x - XB) ? setYa(y) : setYb(y))}>
          {fine && <Quadrati n={n} m={n.m} q={n.q} colore="var(--serie-5)" />}
          <Curva pts={[[-1, q - m], [11, q + 11 * m]]} colore="var(--color-segno)" spesso={3.4} tratti={fine ? '9 7' : undefined} />
          {fine && <Curva pts={[[-1, n.q - n.m], [11, n.q + 11 * n.m]]} colore="var(--serie-5)" spesso={3.6} />}
          {n.x.map((x, i) => <Punto key={i} x={x} y={n.y[i]} r={6} colore="var(--color-ink)" />)}
          {!fine && (
            <>
              <Maniglia x={XA} y={ya} asse="y" nome="Altezza della retta a sinistra" su={(_, y) => setYa(y)} passo={0.1} />
              <Maniglia x={XB} y={yb} asse="y" nome="Altezza della retta a destra" su={(_, y) => setYb(y)} passo={0.1} />
            </>
          )}
        </Piano>
      </div>
      <div className="border-t border-line p-4 sm:p-5">
        {fine ? (
          <Esito bene={v >= 80} titolo={v >= 99 ? `${num(v, 1)} su 100, praticamente perfetta` : `${num(v, 1)} su 100`} testo={n.dopo} avanti={avanti} ultimo={ultima}>
            <dl className="mt-2 flex flex-wrap gap-x-8 gap-y-1 text-[16px]">
              <div className="flex items-center gap-2"><dt className="flex items-center gap-2"><span className="h-0 w-6 border-t-[3px] border-dashed" style={{ borderColor: 'var(--color-segno)' }} aria-hidden />La tua</dt><dd><M>{`\\mathrm{SSE} = ${numTex(sse(n.x, n.y, m, q), 2)}`}</M></dd></div>
              <div className="flex items-center gap-2"><dt className="flex items-center gap-2"><span className="h-0 w-6 border-t-[3px]" style={{ borderColor: 'var(--serie-5)' }} aria-hidden />Minimi quadrati</dt><dd><M>{`\\mathrm{SSE} = ${numTex(n.sse, 2)}`}</M></dd></div>
            </dl>
          </Esito>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
            <p className="min-w-0 flex-1 basis-64 text-[16px] leading-relaxed">Sposta i due cerchi finché la retta ti sembra nel mezzo. Conta la distanza in verticale, elevata al quadrato.</p>
            <button type="button" onClick={conferma} disabled={!mosso} className="btn btn-ink !px-6 !py-3 text-lg">
              <Check size={18} aria-hidden /> È questa
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

export default function Occhio() {
  const [nuvole, setNuvole] = useState<Nuvola[]>([])
  const [n, setN] = useState(-1)
  const [voti, setVoti] = useState<number[]>([])
  const massimo = useMassimo()
  const via = () => {
    const g = makeRng()
    setNuvole(NUVOLE.map((_, l) => nuvola(g, l)))
    setVoti([])
    setN(0)
  }
  const chiudi = useCallback((v: number) => {
    setVoti((q) => [...q, v])
    massimo('occhioMigliore', Math.floor(v))
  }, [massimo])
  const punti = voti.reduce((s, v) => s + Math.round(v) + (v >= 99 ? 20 : 0), 0)
  if (n < 0)
    return (
      <Intro title="Retta a occhio" ink={INK} art={<FormatArt id="occhio" play />} onStart={via}>
        Cinque fogli pieni di punti. In ognuno metti la retta dove ti sembra che stia meglio, poi compare quella dei minimi quadrati e vedi quanto ci sei andato vicino. Cento vuol dire che sono la stessa.
      </Intro>
    )
  if (n >= NUVOLE.length) return <GameOver game="occhio" unit="punti" score={punti} onAgain={via} detail={`La retta migliore era giusta al ${num(Math.max(...voti), 1)} per cento, in media ${num(voti.reduce((a, b) => a + b, 0) / voti.length, 1)}.`} />
  return (
    <div>
      <Testa titolo="Retta a occhio" quanti={NUVOLE.length} voti={voti.map((v) => v / 100)} punti={punti} nome="Foglio" />
      <Foglio key={n} n={nuvole[n]} chiudi={chiudi} avanti={() => setN(n + 1)} ultima={n === NUVOLE.length - 1} />
    </div>
  )
}

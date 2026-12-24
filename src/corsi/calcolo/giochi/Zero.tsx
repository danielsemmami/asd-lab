import { Crosshair } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { FormatArt } from '../../../components/DalCorso'
import { GameOver, Intro } from '../../../components/GameKit'
import { bus, celebrate } from '../../../lib/bus'
import { useProgress } from '../../../lib/progress'
import { makeRng } from '../../../lib/rng'
import { Curva, Maniglia, num, numTex, Piano, Punto, Tratto, useMorbido, usePiano } from '../../../viz/Piano'
import { curvaNascosta, MAX_PROVE, puntiZero, type Nascosta } from './logica'
import { Esito, Testa } from './pezzi'

const INK = '#cf2a63'
const GIRI = 5

/** Il segno trovato in un punto, con la colonnina alta quanto il valore. */
function Segno({ x, v, ultimo }: { x: number; v: number; ultimo?: boolean }) {
  const { X, Y } = usePiano()
  const [a, b] = [X(x), Y(0)]
  const su = v > 0
  return (
    <g>
      <Tratto da={[x, 0]} a={[x, v]} colore={su ? 'var(--serie-1)' : 'var(--color-ink)'} spesso={ultimo ? 4 : 2.6} opaca={ultimo ? 1 : 0.65} />
      <circle cx={a} cy={b} r="11" fill={su ? '#fff' : 'var(--color-ink)'} stroke={su ? 'var(--serie-1)' : 'var(--color-ink)'} strokeWidth="2.2" />
      <path d={su ? `M${a - 5} ${b}h10M${a} ${b - 5}v10` : `M${a - 5} ${b}h10`} stroke={su ? 'var(--serie-1)' : '#fff'} strokeWidth="2.4" strokeLinecap="round" />
    </g>
  )
}

function Caccia({ c, chiudi, avanti, ultima }: { c: Nascosta; chiudi: (prove: number, trovato: boolean) => void; avanti: () => void; ultima: boolean }) {
  const [prove, setProve] = useState<number[]>([])
  const [x, setX] = useState((c.a + c.b) / 2)
  const [fine, setFine] = useState<null | 'si' | 'no'>(null)
  const box = useRef<HTMLDivElement>(null)
  // l'intervallo che contiene ancora lo zero
  const sa = Math.sign(c.f(c.a))
  let [a, b] = [c.a, c.b]
  for (const t of prove) {
    if (Math.sign(c.f(t)) === sa) a = Math.max(a, t)
    else b = Math.min(b, t)
  }
  const w = b - a
  const [v0, v1] = fine ? [c.a, c.b] : [a - 0.09 * w, b + 0.09 * w]
  const [x0, x1] = [useMorbido(v0, true, 0.14), useMorbido(v1, true, 0.14)]
  const alto = fine ? Math.max(Math.abs(c.f(c.a)), Math.abs(c.f(c.b))) : Math.max(Math.abs(c.f(a)), Math.abs(c.f(b)))
  const h = useMorbido(alto * 1.2, true, 0.14)
  const prova = useCallback(() => {
    if (fine) return
    const t = Math.max(a, Math.min(b, x))
    if (t === a || t === b) return
    const n = prove.length + 1
    setProve([...prove, t])
    if (Math.abs(t - c.z) <= c.tol) {
      setFine('si')
      chiudi(n, true)
      celebrate(box.current, n < c.bisezione ? 1.3 : 0.7)
      bus.emit({ type: 'sound', kind: 'win' })
    } else if (n >= MAX_PROVE) {
      setFine('no')
      chiudi(n, false)
      bus.emit({ type: 'sound', kind: 'ko' })
    } else {
      bus.emit({ type: 'sound', kind: 'tick' })
      // il mirino si sposta nella parte rimasta, senza suggerire dove
      const [na, nb] = Math.sign(c.f(t)) === sa ? [t, b] : [a, t]
      setX((na + nb) / 2)
    }
  }, [fine, a, b, x, prove, c, sa, chiudi])
  useEffect(() => {
    const f = (e: KeyboardEvent) => e.key === 'Enter' && !(e.target as HTMLElement).closest('button,a') && prova()
    window.addEventListener('keydown', f)
    return () => window.removeEventListener('keydown', f)
  }, [prova])
  const ultimo = prove[prove.length - 1]
  const passo = w / 60
  return (
    <div ref={box} className="paper overflow-hidden">
      <div className="p-3 sm:p-5">
        <Piano x={[x0, x1]} y={[-h, h]} forma={0.5} max={380} min={250} tacche="x" griglia={false} nome={`Asse da ${num(a)} a ${num(b)}. Lo zero è lì in mezzo.`} tocca={fine ? undefined : (t) => setX(Math.max(a + w * 0.002, Math.min(b - w * 0.002, t)))}>
          {fine && <Curva f={c.f} colore="var(--color-segno)" spesso={3.4} n={500} />}
          <Segno x={c.a} v={c.f(c.a)} />
          <Segno x={c.b} v={c.f(c.b)} />
          {prove.map((t, i) => <Segno key={i} x={t} v={c.f(t)} ultimo={i === prove.length - 1} />)}
          {fine && <Punto x={c.z} y={0} r={8} colore="#f4c54a" bordo="var(--color-ink)" />}
          {!fine && (
            <>
              <Tratto da={[x, -h]} a={[x, h]} colore="var(--color-segno)" spesso={1.6} tratti="3 6" />
              <Maniglia x={x} y={0} asse="x" nome="Punto da provare" su={(t) => setX(t)} passo={passo} limiti={{ x: [a + w * 0.002, b - w * 0.002] }} />
            </>
          )}
        </Piano>
      </div>
      <div className="border-t border-line p-4 sm:p-5">
        {fine ? (
          <Esito bene={fine === 'si' && prove.length < c.bisezione} titolo={fine === 'no' ? 'Quattordici prove e non è uscito' : prove.length < c.bisezione ? `Trovato in ${prove.length}, la bisezione ne usa ${c.bisezione}` : prove.length === c.bisezione ? `Trovato in ${prove.length}, come la bisezione` : `Trovato in ${prove.length}, la bisezione ne usava ${c.bisezione}`} testo={`Lo zero era in $${numTex(c.z, 3)}$. ${c.dopo}`} avanti={avanti} ultimo={ultima} />
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
            <p className="min-w-0 flex-1 basis-64 text-[16px] leading-relaxed" aria-live="polite">
              {ultimo === undefined ? 'Le colonnine dicono quanto vale la funzione agli estremi. Tocca l’asse dove pensi che si annulli.' : <>In {num(ultimo)} la funzione vale <b className="tabular-nums">{num(c.f(ultimo))}</b>. Lo zero è fra {num(a)} e {num(b)}.</>}
            </p>
            <div className="flex items-center gap-4">
              <span className="text-[16px]">Prove <b className="font-display text-[22px] font-semibold tabular-nums">{prove.length}</b></span>
              <button type="button" onClick={prova} className="btn btn-ink !px-6 !py-3 text-lg">
                <Crosshair size={18} aria-hidden /> Prova in <span className="tabular-nums">{num(x, 2)}</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default function Zero() {
  const [curve, setCurve] = useState<Nascosta[]>([])
  const [n, setN] = useState(-1)
  const [esiti, setEsiti] = useState<{ prove: number; bis: number; si: boolean }[]>([])
  const [punti, setPunti] = useState(0)
  const { flag } = useProgress()
  const via = () => {
    const g = makeRng()
    setCurve(Array.from({ length: GIRI }, (_, l) => curvaNascosta(g, l)))
    setEsiti([])
    setPunti(0)
    setN(0)
  }
  const chiudi = useCallback((prove: number, si: boolean) => {
    const bis = curve[n].bisezione
    setEsiti((v) => [...v, { prove, bis, si }])
    if (si) setPunti((p) => p + puntiZero(prove, bis))
    if (si && prove < bis) flag('zeroVinti')
  }, [curve, n, flag])
  if (n < 0)
    return (
      <Intro title="Caccia allo zero" ink={INK} art={<FormatArt id="zero" play />} onStart={via}>
        Da qualche parte sull’asse la funzione passa per lo zero, ma la curva non si vede. A ogni prova scopri quanto vale in quel punto. La bisezione taglia sempre a metà, tu puoi fare di meglio guardando quanto sono alte le colonnine.
      </Intro>
    )
  if (n >= GIRI) {
    const vinti = esiti.filter((e) => e.si && e.prove < e.bis).length
    return <GameOver game="zero" unit="punti" score={punti} onAgain={via} detail={vinti === 0 ? 'Stavolta ha vinto la bisezione. Riprova usando anche l’altezza delle colonnine.' : `Meglio della bisezione ${vinti === 1 ? 'una volta' : `${vinti} volte`} su ${GIRI}.`} />
  }
  return (
    <div>
      <Testa titolo={esiti.length > n ? curve[n].nome : 'Dove si annulla?'} quanti={GIRI} voti={esiti.map((e) => (e.si ? Math.min(1, e.bis / e.prove) : 0.1))} punti={punti} nome="Curva" />
      <Caccia key={n} c={curve[n]} chiudi={chiudi} avanti={() => setN(n + 1)} ultima={n === GIRI - 1} />
    </div>
  )
}

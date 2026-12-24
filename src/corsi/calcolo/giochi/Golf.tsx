import { Eye, Flag, RotateCcw } from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { FormatArt } from '../../../components/DalCorso'
import { GameOver, Intro } from '../../../components/GameKit'
import { M, T } from '../../../components/Tex'
import { bus, celebrate } from '../../../lib/bus'
import { useProgress } from '../../../lib/progress'
import { Slide } from '../../../lesson/kit'
import { Curva, Maniglia, num, numTex, Punto, Tratto, usePiano } from '../../../viz/Piano'
import { Mappa } from '../componenti/Mappa'
import { BUCHE, colpo, dentro, fondo, MAX_COLPI, mira, paesaggio, puntiBuca, type Buca, type P2 } from './logica'
import { Esito, Testa, useMassimo } from './pezzi'

const INK = '#0a7ea4'
const fermo = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** La bandierina sta in fondo alla conca giusta. */
function Bandiera({ x, y, raggio }: { x: number; y: number; raggio: number }) {
  const { X, Y } = usePiano()
  const [a, b] = [X(x), Y(y)]
  const r = Math.abs(X(x + raggio) - a)
  return (
    <g aria-hidden>
      <circle cx={a} cy={b} r={r} fill="#fff" fillOpacity="0.3" stroke="#fff" strokeWidth="2" strokeDasharray="4 4" />
      <ellipse cx={a} cy={b} rx="6" ry="3.4" fill="var(--color-ink)" />
      <path d={`M${a} ${b} V${b - 44}`} stroke="#fff" strokeWidth="2.6" strokeLinecap="round" />
      <path d={`M${a + 1} ${b - 44} l24 7.5 l-24 7.5 z`} fill="#f4c54a" stroke="var(--color-ink)" strokeWidth="1.4" strokeLinejoin="round" />
    </g>
  )
}
/** La pallina corre fino al punto nuovo e avverte quando è arrivata. */
function Pallina({ a, arrivata }: { a: P2; arrivata: () => void }) {
  const [q, setQ] = useState(a)
  const da = useRef(a)
  const fine = useRef(arrivata)
  fine.current = arrivata
  useEffect(() => {
    const p0 = da.current
    if (p0[0] === a[0] && p0[1] === a[1]) return
    const lungo = Math.hypot(a[0] - p0[0], a[1] - p0[1])
    const ms = fermo() ? 0 : 320 + 160 * lungo
    const t0 = performance.now()
    let id = 0
    const passo = () => {
      const k = ms ? Math.min(1, (performance.now() - t0) / ms) : 1
      const e = 1 - (1 - k) ** 3
      const z: P2 = [p0[0] + (a[0] - p0[0]) * e, p0[1] + (a[1] - p0[1]) * e]
      setQ(z)
      da.current = z
      if (k < 1) id = requestAnimationFrame(passo)
      else fine.current()
    }
    id = requestAnimationFrame(passo)
    return () => cancelAnimationFrame(id)
  }, [a])
  return <Punto x={q[0]} y={q[1]} r={9} colore="#fff" bordo="var(--color-ink)" />
}

function Campo({ b, chiudi, avanti, ultima }: { b: Buca; chiudi: (colpi: number, punti: number) => void; avanti: () => void; ultima: boolean }) {
  const p = useMemo(() => paesaggio(b.id), [b.id])
  const f = useMemo(() => fondo(p), [p])
  const [via, setVia] = useState<P2[]>([b.da])
  const [colpi, setColpi] = useState(0)
  const [forza, setForza] = useState(0.3) // quota della strada fino al bordo
  const [vola, setVola] = useState(false)
  const [aiuto, setAiuto] = useState(false)
  const [mostra, setMostra] = useState(false)
  const [fine, setFine] = useState<null | 'buca' | 'troppi'>(null)
  const box = useRef<HTMLDivElement>(null)
  const { flag } = useProgress()
  const massimo = useMassimo()
  const qui = via[via.length - 1]
  const m = useMemo(() => mira(p, qui), [p, qui])
  const lungo = m ? forza * m.max : 0
  const la: P2 = m ? colpo(qui, m, lungo) : qui
  const m2 = mostra && m ? mira(p, la) : null
  const alfa = m ? lungo / m.g : 0
  const [f0, f1] = [p.f(...qui), p.f(...la)]

  const arrivata = useCallback(() => {
    setVola(false)
    if (fine) return
    const q = via[via.length - 1]
    const ok = dentro(b, q)
    if (ok) {
      setFine('buca')
      chiudi(colpi, puntiBuca(colpi, b.par, aiuto))
      massimo(`golf:${b.id}`, 1)
      if (colpi === 1) flag('bucaInUno')
      celebrate(box.current, colpi < b.par ? 1.5 : 0.9)
      bus.emit({ type: 'sound', kind: 'win' })
    } else if (colpi >= MAX_COLPI) {
      setFine('troppi')
      chiudi(colpi, 0)
      bus.emit({ type: 'sound', kind: 'ko' })
    } else bus.emit({ type: 'sound', kind: 'pop' })
  }, [via, b, colpi, aiuto, fine, chiudi, massimo, flag])
  const tira = () => {
    if (!m || vola || fine || lungo < 1e-3) return
    setVola(true)
    setColpi((c) => c + 1)
    setVia((v) => [...v, la])
  }
  const daCapo = () => {
    if (vola || fine) return
    setColpi((c) => c + 1)
    setVia([b.da])
    if (colpi + 1 >= MAX_COLPI) {
      setFine('troppi')
      chiudi(colpi + 1, 0)
    }
  }
  // toccando la mappa la mira si allunga fino al punto più vicino sulla linea
  const punta = (x: number, y: number) => m && !vola && !fine && setForza(Math.max(0.005, Math.min(1, ((x - qui[0]) * m.d[0] + (y - qui[1]) * m.d[1]) / m.max)))
  const bordo = m ? colpo(qui, m, m.max) : qui
  const prima = via.length > 1 ? via[via.length - 2] : null
  const salita = prima && p.f(...qui) > p.f(...prima) + 1e-9
  const dice = fine ? '' : !m ? 'Qui il gradiente è zero e la pallina non sa più da che parte andare. Torna alla partenza e prova un’altra strada.' : !prima ? (colpi === 0 ? b.prima : 'Di nuovo alla partenza. Il ritorno è contato come un colpo.') : salita ? `Troppo forte, la pallina è risalita. Prima valeva $${numTex(p.f(...prima), 2)}$ e adesso $${numTex(f0, 2)}$.` : `Scesa da $${numTex(p.f(...prima), 2)}$ a $${numTex(f0, 2)}$. La direzione adesso è un’altra.`

  return (
    <div ref={box} className="paper grid grid-cols-1 overflow-hidden lg:grid-cols-[minmax(0,1fr)_340px]">
      <div className="min-w-0 max-lg:border-b max-lg:border-line lg:border-r lg:border-line">
        <Mappa p={p} nudo su={fine || vola ? undefined : punta} forma={0.68} max={520} min={270}>
          <Curva pts={via} colore="#fff" spesso={3} opaca={0.9} />
          {via.slice(0, -1).map((q, i) => <Punto key={i} x={q[0]} y={q[1]} r={4} colore="#fff" bordo="var(--color-ink)" />)}
          <Bandiera x={f[0]} y={f[1]} raggio={b.raggio} />
          {m && !vola && !fine && (
            <>
              <Tratto da={qui} a={bordo} colore="#fff" spesso={1.8} tratti="2 7" opaca={0.85} />
              <Tratto da={qui} a={la} colore="var(--color-segno)" spesso={4} freccia />
              {m2 && <Tratto da={la} a={colpo(la, m2, m2.max)} colore="#f4c54a" spesso={2.6} tratti="7 6" />}
              <Maniglia x={la[0]} y={la[1]} nome="Punto di arrivo del colpo" su={punta} passo={0.04} r={8} />
            </>
          )}
          <Pallina a={qui} arrivata={arrivata} />
        </Mappa>
      </div>
      <div className="flex flex-col gap-3.5 p-4 sm:p-5 lg:gap-4">
        <p className="text-[17px] max-lg:order-5"><M>{`f(x, y) = ${p.tex}`}</M></p>
        <dl className="grid grid-cols-3 gap-2 text-center max-lg:order-4">
          {[['Par', String(b.par)], ['Colpi', String(colpi)], ['Quota', num(vola ? p.f(...qui) : f0, 2)]].map(([k, v]) => (
            <div key={k} className="rounded-(--radius-tasto) bg-paper-deep px-2 py-2 max-lg:flex max-lg:items-baseline max-lg:justify-center max-lg:gap-2 max-lg:py-1">
              <dt className="text-[14px] text-ink-soft">{k}</dt>
              <dd className="font-display text-[19px] font-semibold leading-tight tabular-nums lg:text-[22px]">{v}</dd>
            </div>
          ))}
        </dl>
        {fine ? (
          <Esito bene={fine === 'buca'} titolo={fine === 'buca' ? (colpi === 1 ? 'Buca in uno!' : colpi < b.par ? `Dentro in ${colpi} colpi, sotto il par` : `Dentro in ${colpi} colpi`) : 'Dodici colpi, si passa oltre'} testo={b.dopo} avanti={avanti} ultimo={ultima} />
        ) : (
          <>
            <p className="text-[16px] leading-relaxed max-lg:order-3 lg:min-h-[72px]" aria-live="polite"><T s={dice} /></p>
            {m ? (
              <div className="max-lg:order-1" style={{ ['--accent' as string]: INK }}>
                <div onKeyDown={(e) => e.key === 'Enter' && tira()}>
                  <Slide label="Forza $\alpha$" value={forza} min={0.005} max={1} step={0.0025} onChange={setForza} show={num(alfa, 3)} />
                </div>
                <p className="mt-0.5 text-[15px] text-ink-soft">
                  Arriverebbe a quota <b className="tabular-nums">{num(f1, 2)}</b>, {f1 < f0 ? 'più in basso' : 'più in alto'}.
                </p>
              </div>
            ) : null}
            <div className="mt-auto flex flex-wrap gap-2.5 max-lg:order-2 max-lg:mt-0">
              {m && (
                <button type="button" onClick={tira} disabled={vola} className="btn btn-ink flex-1 !py-3 text-lg">
                  <Flag size={18} aria-hidden /> Tira
                </button>
              )}
              <button type="button" onClick={daCapo} disabled={vola || via.length === 1} className="btn" title="Conta come un colpo">
                <RotateCcw size={16} aria-hidden /> Alla partenza
              </button>
              <button type="button" aria-pressed={mostra} onClick={() => { setMostra(!mostra); setAiuto(true) }} className="btn btn-sm">
                <Eye size={16} aria-hidden /> {aiuto ? 'La mira del colpo dopo' : 'Mostra il colpo dopo, costa 20 punti'}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

export default function Golf() {
  const [n, setN] = useState(-1)
  const [colpi, setColpi] = useState<number[]>([])
  const [punti, setPunti] = useState(0)
  const chiudi = useCallback((c: number, q: number) => {
    setColpi((v) => [...v, c])
    setPunti((v) => v + q)
  }, [])
  const via = () => {
    setN(0)
    setColpi([])
    setPunti(0)
  }
  if (n < 0)
    return (
      <Intro title="Golf in discesa" ink={INK} art={<FormatArt id="golf" play />} onStart={via}>
        La pallina parte sempre nella direzione opposta al gradiente, che è quella in cui si scende di più. Tu decidi quanto forte tirare e devi arrivare alla bandierina con meno colpi possibile. Il verde scuro è in basso.
      </Intro>
    )
  if (n >= BUCHE.length)
    return (
      <GameOver game="golf" unit="punti" score={punti} onAgain={via} detail={`${colpi.reduce((a, b) => a + b, 0)} colpi in cinque buche, il par era ${BUCHE.reduce((s, b) => s + b.par, 0)}.`}>
        <ul className="mx-auto mt-5 grid max-w-md gap-1.5 text-left">
          {BUCHE.map((b, i) => (
            <li key={b.id} className="flex justify-between border-b border-line py-1.5 text-[16px]">
              <span>{paesaggio(b.id).nome}</span>
              <span className="font-semibold tabular-nums">{colpi[i]} su {b.par}</span>
            </li>
          ))}
        </ul>
      </GameOver>
    )
  const b = BUCHE[n]
  return (
    <div>
      <Testa titolo={paesaggio(b.id).nome} quanti={BUCHE.length} voti={colpi.map((c, i) => Math.min(1, BUCHE[i].par / c))} punti={punti} nome="Buca" />
      <Campo key={b.id} b={b} chiudi={chiudi} avanti={() => setN(n + 1)} ultima={n === BUCHE.length - 1} />
    </div>
  )
}

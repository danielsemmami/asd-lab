import { ChevronLeft, ChevronRight, Dices, Download, Pause, Play, RotateCcw } from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Testata } from '../../../components/Testata'
import { Pick, Slide } from '../../../lesson/kit'
import { useProgress } from '../../../lib/progress'
import { aMano, daSeme, INCHIOSTRI, pittore, strada, type C, type Pittore, type Tavola } from '../arte/bacini'

const INIZIO = { passo: 1, torsione: 0, linee: 1, profondo: 1, zoom: 1 }
const PRIMO = 11

export default function Arte() {
  const { flag, p } = useProgress()
  const [seme, setSeme] = useState(PRIMO)
  const [zeri, setZeri] = useState<C[]>(() => daSeme(PRIMO).zeri)
  const [inchiostro, setInchiostro] = useState(() => daSeme(PRIMO).inchiostro)
  const [par, setPar] = useState(INIZIO)
  const [tocco, setTocco] = useState<C | null>(null)
  const [vivo, setVivo] = useState(false)
  const [lato, setLato] = useState(600)
  const foglio = useRef<HTMLDivElement>(null)
  const tela = useRef<HTMLCanvasElement>(null)
  const mano = useRef<Pittore | null>(null)
  const preso = useRef(-1)
  const tavola: Tavola = useMemo(() => ({ zeri, tinte: INCHIOSTRI[inchiostro].tinte, ...par, centro: [0, 0] }), [zeri, inchiostro, par])

  const usa = useCallback(() => !p.flags.art && flag('art'), [p.flags.art, flag])
  const vai = (s: number) => {
    const n = Math.max(1, Math.min(99999, Math.round(s) || 1))
    const t = daSeme(n)
    setSeme(n)
    setZeri(t.zeri)
    setInchiostro(t.inchiostro)
    setTocco(null)
    usa()
  }

  useEffect(() => {
    const el = foglio.current!
    const misura = () => setLato(el.clientWidth || 600)
    misura()
    const ro = new ResizeObserver(misura)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  useEffect(() => {
    mano.current = pittore(tela.current!)
    return () => {
      mano.current = null
    }
  }, [])
  useEffect(() => {
    const c = tela.current!
    const px = Math.round(Math.min(1400, lato * Math.min(2, window.devicePixelRatio || 1)))
    if (c.width !== px) c.width = c.height = px
    const id = requestAnimationFrame(() => (mano.current ? mano.current.disegna(tavola) : aMano(c, tavola)))
    return () => cancelAnimationFrame(id)
  }, [tavola, lato])
  // gli zeri girano piano attorno al centro, ognuno con il suo passo
  useEffect(() => {
    if (!vivo) return
    let id = 0
    let prima = performance.now()
    const giro = (ora: number) => {
      const dt = Math.min(50, ora - prima) / 1000
      prima = ora
      if (!document.hidden)
        setZeri((z) => z.map(([x, y], k) => {
          const w = (k % 2 ? -1 : 1) * (0.05 + 0.02 * (k % 3)) * dt
          return [x * Math.cos(w) - y * Math.sin(w), x * Math.sin(w) + y * Math.cos(w)]
        }))
      id = requestAnimationFrame(giro)
    }
    id = requestAnimationFrame(giro)
    return () => cancelAnimationFrame(id)
  }, [vivo])

  const scala = 3.4 / par.zoom
  const suTela = ([x, y]: C): [number, number] => [(x / scala + 0.5) * 100, (0.5 - y / scala) * 100]
  const daTela = (e: { clientX: number; clientY: number }): C => {
    const b = foglio.current!.getBoundingClientRect()
    return [((e.clientX - b.left) / b.width - 0.5) * scala, (0.5 - (e.clientY - b.top) / b.height) * scala]
  }
  const sposta = (i: number, z: C) => setZeri((v) => v.map((q, k) => (k === i ? [Math.max(-1.65, Math.min(1.65, z[0])), Math.max(-1.65, Math.min(1.65, z[1]))] : q)))
  const via = useMemo(() => (tocco ? strada(tocco, zeri, [par.passo, par.torsione]) : null), [tocco, zeri, par.passo, par.torsione])
  const scarica = () => {
    // si ridisegna in grande, poi si torna alla misura dello schermo
    const c = tela.current!
    const prima = c.width
    c.width = c.height = 2400
    if (mano.current) mano.current.disegna(tavola)
    else aMano(c, tavola)
    c.toBlob((b) => {
      if (b) {
        const a = document.createElement('a')
        a.href = URL.createObjectURL(b)
        a.download = `bacini-${seme}.png`
        a.click()
        window.setTimeout(() => URL.revokeObjectURL(a.href), 4000)
      }
      c.width = c.height = prima
      if (mano.current) mano.current.disegna(tavola)
      else aMano(c, tavola)
    }, 'image/png')
    usa()
  }

  return (
    <div>
      <Testata titolo="Bacini" oggetto="ampolla" frasi={['Vicino ai confini basta spostarsi di un niente e Newton finisce da un’altra parte.', 'Sposta due punti finché quasi si toccano, il confine si complica subito.', 'Con la torsione i confini si avvolgono a spirale.']}>
        Da ogni punto del foglio parte il metodo di Newton, e il colore dice a quale zero arriva. Sposta i punti bianchi e il disegno cambia sotto le dita.
      </Testata>
      <div className="mt-7 grid grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="mx-auto w-full max-w-[min(100%,calc(100vh-8rem))]">
          <div
            ref={foglio}
            className="relative aspect-square w-full touch-none select-none overflow-hidden rounded-(--radius-scheda) border-[1.5px] border-line"
            onPointerDown={(e) => {
              const i = Number((e.target as HTMLElement).closest('[data-zero]')?.getAttribute('data-zero') ?? -1)
              preso.current = i
              ;(e.currentTarget as Element).setPointerCapture(e.pointerId)
              if (i < 0) setTocco(daTela(e))
              usa()
            }}
            onPointerMove={(e) => {
              if (!e.buttons) return
              if (preso.current >= 0) sposta(preso.current, daTela(e))
              else setTocco(daTela(e))
            }}
            onPointerUp={() => (preso.current = -1)}
          >
            <canvas ref={tela} className="block h-full w-full cursor-crosshair" role="img" aria-label="Bacini di attrazione del metodo di Newton, una regione colorata per ogni zero" />
            {via && (
              <svg viewBox="0 0 100 100" className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden>
                <polyline points={via.pts.slice(0, 40).map((z) => suTela(z).map((v) => Math.max(-400, Math.min(500, v)).toFixed(2)).join()).join(' ')} fill="none" stroke="#0d3b45" strokeWidth="1.1" strokeLinejoin="round" />
                <polyline points={via.pts.slice(0, 40).map((z) => suTela(z).map((v) => Math.max(-400, Math.min(500, v)).toFixed(2)).join()).join(' ')} fill="none" stroke="#fff" strokeWidth="0.6" strokeLinejoin="round" />
                {via.pts.slice(0, 40).map((z, i) => { const [x, y] = suTela(z); return Math.abs(x) < 400 && Math.abs(y) < 400 ? <circle key={i} cx={x} cy={y} r={i ? 0.75 : 1.15} fill="#fff" stroke="#0d3b45" strokeWidth="0.35" /> : null })}
              </svg>
            )}
            {zeri.map((z, i) => {
              const [x, y] = suTela(z)
              return (
                <button
                  key={i}
                  type="button"
                  data-zero={i}
                  aria-label={`Zero numero ${i + 1}, si sposta con le frecce`}
                  onKeyDown={(e) => {
                    const k = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key]
                    if (!k) return
                    e.preventDefault()
                    sposta(i, [z[0] + k[0] * 0.04, z[1] + k[1] * 0.04])
                    usa()
                  }}
                  className="absolute grid h-11 w-11 -translate-x-1/2 -translate-y-1/2 cursor-grab touch-none place-items-center rounded-full active:cursor-grabbing"
                  style={{ left: `${x}%`, top: `${y}%` }}
                >
                  <span className="pointer-events-none h-[18px] w-[18px] rounded-full border-[3px] border-[#0d3b45] bg-white" />
                </button>
              )
            })}
          </div>
          <p className="mt-3 min-h-[3.2em] text-[16.5px]" aria-live="polite">
            {!via ? 'Tocca il foglio per vedere la strada di Newton da quel punto.' : via.arriva < 0 ? 'Da qui non arriva a nessuno zero, continua a girare.' : `Da qui ci arriva in ${via.pts.length - 1} ${via.pts.length === 2 ? 'passo' : 'passi'}. Le linee scure contano proprio i passi.`}
          </p>
        </div>
        <div className="flex flex-col gap-6">
          <div>
            <h2 className="font-display text-[1.25rem] font-semibold">Seme</h2>
            <div className="mt-2 flex gap-2">
              <button type="button" onClick={() => vai(seme - 1)} className="btn !px-3" aria-label="Seme precedente"><ChevronLeft size={19} /></button>
              <input type="number" min={1} max={99999} value={seme} onChange={(e) => vai(Number(e.target.value))} aria-label="Numero del seme" className="field min-w-0 flex-1 text-center text-[17px] font-semibold tabular-nums" />
              <button type="button" onClick={() => vai(seme + 1)} className="btn !px-3" aria-label="Seme successivo"><ChevronRight size={19} /></button>
              <button type="button" onClick={() => vai(1 + Math.floor(Math.random() * 99998))} className="btn btn-yellow !px-3" aria-label="Un seme a caso"><Dices size={19} /></button>
            </div>
          </div>
          <div className="flex flex-col gap-3">
            <Slide label="passo" value={par.passo} min={0.3} max={1.9} step={0.01} onChange={(v) => setPar({ ...par, passo: v })} show={par.passo.toFixed(2)} />
            <Slide label="torsione" value={par.torsione} min={-0.9} max={0.9} step={0.01} onChange={(v) => setPar({ ...par, torsione: v })} show={par.torsione.toFixed(2)} />
            <Slide label="linee" value={par.linee} min={0} max={3} step={0.1} onChange={(v) => setPar({ ...par, linee: v })} show={par.linee.toFixed(1)} />
            <Slide label="profondità" value={par.profondo} min={0} max={2.5} step={0.05} onChange={(v) => setPar({ ...par, profondo: v })} show={par.profondo.toFixed(2)} />
            <Slide label="ingrandimento" value={par.zoom} min={0.4} max={6} step={0.1} onChange={(v) => setPar({ ...par, zoom: v })} show={par.zoom.toFixed(1)} />
          </div>
          <div>
            <h2 className="mb-2 font-display text-[1.25rem] font-semibold">Inchiostri</h2>
            <Pick label="Inchiostri" value={inchiostro} onChange={setInchiostro} options={INCHIOSTRI.map((x, i) => ({ id: i, label: x.nome }))} />
          </div>
          <div className="flex flex-wrap gap-2.5">
            <button type="button" onClick={() => { setVivo(!vivo); usa() }} aria-pressed={vivo} className="btn">{vivo ? <Pause size={18} /> : <Play size={18} />} {vivo ? 'Ferma' : 'Fai muovere'}</button>
            <button type="button" onClick={() => { setPar(INIZIO); vai(seme) }} className="btn"><RotateCcw size={18} /> Valori iniziali</button>
            <button type="button" onClick={scarica} className="btn btn-ink"><Download size={18} /> Scarica l’immagine</button>
          </div>
          <p className="text-[16px] text-ink-soft">È il metodo che studi nel <Link to="/studia/10" className="link">capitolo sulle equazioni non lineari</Link>, applicato ai numeri complessi. Si vede bene perché conta tanto da dove si parte.</p>
        </div>
      </div>
    </div>
  )
}

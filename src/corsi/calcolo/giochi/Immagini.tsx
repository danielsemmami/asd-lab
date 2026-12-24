import { ArrowRight } from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Colorato } from '../../../components/Codice'
import { FormatArt } from '../../../components/DalCorso'
import { GameOver, Hud, Intro } from '../../../components/GameKit'
import { M, T } from '../../../components/Tex'
import { bus } from '../../../lib/bus'
import { makeRng } from '../../../lib/rng'
import type { Rng } from '../../../lib/types'
import { Immagine } from '../componenti/Immagine'
import type { Mat } from '../num/matrici'
import { domandaImmagine, type DomandaImmagine, type Trucco } from './logica'
import { useTempo } from './pezzi'

const INK = '#f29c55'
const TEMPO = 90
const DOMANDE = { nucleo: 'Quale nucleo ci è passato sopra?', codice: 'Quale riga di codice l’ha cambiata?', rango: 'Quanti valori singolari sono rimasti?' }
const nucleoTex = (t: Trucco) => `${t.id === 'media' ? '\\tfrac19' : ''}\\begin{bmatrix}${t.K!.map((r) => r.join('&')).join('\\\\')}\\end{bmatrix}`
const estremo = (X: Mat) => Math.max(0.3, ...X.flat().map(Math.abs)) * 0.7

function Foto({ X, segno, nome }: { X: Mat; segno?: boolean; nome: string }) {
  return (
    <figure className="m-0 min-w-0">
      <Immagine A={X} nome={nome} segno={segno} max={segno ? estremo(X) : 1} />
      <figcaption className="mt-1.5 text-center text-[15px] font-semibold">{nome}</figcaption>
    </figure>
  )
}

export default function Immagini() {
  const [fase, setFase] = useState<'intro' | 'gioco' | 'fine'>('intro')
  const [d, setD] = useState<DomandaImmagine | null>(null)
  const [scelta, setScelta] = useState<string | null>(null)
  const [punti, setPunti] = useState(0)
  const [serie, setSerie] = useState(0)
  const [conta, setConta] = useState({ si: 0, no: 0 })
  const g = useRef<Rng>(makeRng())
  const giro = useRef(0)
  const attesa = useRef(0)
  useEffect(() => () => window.clearTimeout(attesa.current), [])
  const sbagliata = scelta !== null && d !== null && scelta !== d.giusta.id
  const tempo = useTempo(TEMPO, fase === 'gioco' && !sbagliata, () => setFase('fine'))
  const nuova = useCallback(() => {
    setD((prima) => domandaImmagine(g.current, giro.current++, prima?.quadro))
    setScelta(null)
  }, [])
  const via = () => {
    g.current = makeRng()
    giro.current = g.current.int(0, 2)
    setPunti(0)
    setSerie(0)
    setConta({ si: 0, no: 0 })
    tempo.ricarica()
    nuova()
    setFase('gioco')
  }
  const dopo = useMemo(() => d?.giusta.fai(d.prima), [d])
  const invece = useMemo(() => (sbagliata ? d!.opzioni.find((o) => o.id === scelta)! : null), [sbagliata, d, scelta])
  const rispondi = useCallback((t: Trucco) => {
    if (!d || scelta !== null) return
    setScelta(t.id)
    const ok = t === d.giusta
    bus.emit({ type: 'sound', kind: ok ? 'ok' : 'ko' })
    if (ok) {
      setPunti((p) => p + 15 + Math.min(serie, 10) * 3)
      setSerie(serie + 1)
      setConta((c) => ({ ...c, si: c.si + 1 }))
      attesa.current = window.setTimeout(nuova, 520)
    } else {
      setSerie(0)
      setConta((c) => ({ ...c, no: c.no + 1 }))
    }
  }, [d, scelta, serie, nuova])
  useEffect(() => {
    if (fase !== 'gioco' || !d) return
    const h = (e: KeyboardEvent) => {
      const k = Number(e.key)
      if (k >= 1 && k <= 4) rispondi(d.opzioni[k - 1])
    }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [fase, d, rispondi])
  if (fase === 'intro')
    return (
      <Intro title="Che cosa è successo?" ink={INK} art={<FormatArt id="immagini" play />} onStart={via}>
        Vedi la stessa immagine prima e dopo. In mezzo è passato un filtro, una riga di NumPy, oppure sono rimasti solo pochi valori singolari. Capisci quale in novanta secondi. Quando sbagli il tempo si ferma.
      </Intro>
    )
  if (fase === 'fine' || !d || !dopo) return <GameOver game="immagini" unit="punti" score={punti} onAgain={via} detail={`${conta.si} ${conta.si === 1 ? 'giusta' : 'giuste'}, ${conta.no} ${conta.no === 1 ? 'sbagliata' : 'sbagliate'}`} />
  return (
    <div>
      <h1 className="sr-only">Che cosa è successo?</h1>
      <Hud left={tempo.resta} total={TEMPO} score={punti} combo={serie} ink={INK} />
      <div className="paper p-4 sm:p-6">
        <div className="mx-auto grid max-w-[560px] grid-cols-2 items-start gap-3 sm:gap-6">
          <Foto X={d.prima} nome="Prima" />
          <Foto X={dopo} segno={d.giusta.segno} nome="Dopo" />
        </div>
        <h2 className="mt-4 text-center font-display text-[20px] font-semibold">{DOMANDE[d.tipo]}</h2>
        <div className={`mt-3 grid gap-2.5 ${d.tipo === 'codice' ? 'grid-cols-2' : 'grid-cols-2 sm:grid-cols-4'}`}>
          {d.opzioni.map((o) => {
            const giusta = scelta !== null && o === d.giusta
            const no = scelta === o.id && o !== d.giusta
            return (
              <button key={o.id} type="button" onClick={() => rispondi(o)} aria-disabled={scelta !== null} aria-label={d.tipo === 'nucleo' ? `${o.nome}, nucleo ${o.K!.map((r) => r.join(' ')).join(', ')}` : undefined} className={`btn !px-2 !py-3 ${giusta ? '!bg-green-soft' : no ? '!bg-red-soft' : ''}`}>
                {d.tipo === 'codice' ? <span className="whitespace-pre font-mono text-[clamp(15px,4.2vw,17px)]"><Colorato testo={o.codice!} /></span> : <span className="text-[16.5px]"><M>{d.tipo === 'nucleo' ? nucleoTex(o) : `k = ${o.k}`}</M></span>}
              </button>
            )
          })}
        </div>
        {invece && (
          <div className="mt-4 grid grid-cols-[88px_minmax(0,1fr)] items-start gap-4 rounded-(--radius-scheda) bg-orange-soft p-4" role="status">
            <Foto X={invece.fai(d.prima)} segno={invece.segno} nome="La tua" />
            <div>
              <p className="text-[16px] leading-relaxed"><T s={`${d.tipo === 'nucleo' ? `Era il filtro “${d.giusta.nome.toLowerCase()}”` : d.tipo === 'codice' ? `Era \`${d.giusta.codice}\`` : `Era ${d.giusta.nome}`}. ${d.giusta.dopo}`} /></p>
              <button type="button" autoFocus onClick={nuova} className="btn btn-ink mt-3">Avanti <ArrowRight size={17} aria-hidden /></button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

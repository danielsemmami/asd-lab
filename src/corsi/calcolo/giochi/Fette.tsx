import { motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Colorato } from '../../../components/Codice'
import { FormatArt } from '../../../components/DalCorso'
import { GameOver, Hud, Intro } from '../../../components/GameKit'
import { bus } from '../../../lib/bus'
import { makeRng } from '../../../lib/rng'
import type { Rng } from '../../../lib/types'
import { domandaFetta, prende, type DomandaFetta } from './logica'
import { useTempo } from './pezzi'

const INK = '#5a5cab'
const TEMPO = 90

function Griglia({ d, sbagliata }: { d: DomandaFetta; sbagliata: Set<string> | null }) {
  const [R, C] = [d.A.length, d.A[0].length]
  return (
    <div className="mx-auto w-full" style={{ maxWidth: 40 + C * 62 }}>
      <table className="w-full table-fixed border-separate border-spacing-1 text-center" aria-label={`Matrice A di ${R} righe e ${C} colonne, ${d.caselle.size} caselle accese`}>
        <thead>
          <tr>
            <th className="w-7" aria-label="indici" />
            {Array.from({ length: C }, (_, j) => <th key={j} scope="col" className="pb-0.5 text-[14px] font-medium text-lead">{j}</th>)}
          </tr>
        </thead>
        <tbody>
          {d.A.map((r, i) => (
            <tr key={i}>
              <th scope="row" className="text-[14px] font-medium text-lead">{i}</th>
              {r.map((v, j) => {
                const si = d.caselle.has(`${i},${j}`)
                const no = sbagliata?.has(`${i},${j}`)
                return (
                  <td key={j} className="p-0">
                    <motion.span initial={{ scale: si ? 0.7 : 1 }} animate={{ scale: 1 }} transition={{ delay: (i + j) * 0.012 }} className="grid h-11 place-items-center rounded-[7px] border-[1.5px] font-[KaTeX_Main] text-[21px] sm:h-12" style={{ background: si ? '#f4c54a' : '#fff', borderColor: no ? 'var(--color-segno)' : si ? 'var(--color-ink)' : 'var(--color-line)', boxShadow: no ? 'inset 0 0 0 3px var(--color-segno)' : undefined, color: si || no ? 'var(--color-ink)' : 'var(--color-lead)' }}>
                      {v}
                      {si && <span className="sr-only"> accesa</span>}
                    </motion.span>
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default function Fette() {
  const [fase, setFase] = useState<'intro' | 'gioco' | 'fine'>('intro')
  const [d, setD] = useState<DomandaFetta | null>(null)
  const [scelta, setScelta] = useState<string | null>(null)
  const [punti, setPunti] = useState(0)
  const [serie, setSerie] = useState(0)
  const [conta, setConta] = useState({ si: 0, no: 0 })
  const g = useRef<Rng>(makeRng())
  const giro = useRef(0)
  const sbagliata = scelta !== null && d && scelta !== d.giusta
  const tempo = useTempo(TEMPO, fase === 'gioco' && !sbagliata, () => setFase('fine'))
  const nuova = useCallback(() => {
    setD(domandaFetta(g.current, giro.current++))
    setScelta(null)
  }, [])
  const via = () => {
    g.current = makeRng()
    giro.current = 0
    setPunti(0)
    setSerie(0)
    setConta({ si: 0, no: 0 })
    tempo.ricarica()
    nuova()
    setFase('gioco')
  }
  const attesa = useRef(0)
  useEffect(() => () => window.clearTimeout(attesa.current), [])
  const rispondi = useCallback((o: string) => {
    if (!d || scelta !== null) return
    setScelta(o)
    const ok = o === d.giusta
    bus.emit({ type: 'sound', kind: ok ? 'ok' : 'ko' })
    if (ok) {
      setPunti((p) => p + 10 + Math.min(serie, 10) * 2)
      setSerie(serie + 1)
      setConta((c) => ({ ...c, si: c.si + 1 }))
      attesa.current = window.setTimeout(nuova, 420)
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
      <Intro title="Taglia la matrice" ink={INK} art={<FormatArt id="fette" play />} onStart={via}>
        Le caselle gialle sono quelle da prendere. Scegli l’espressione che restituisce proprio quelle, contando righe e colonne da zero e ricordando che l’ultimo indice resta fuori. Hai novanta secondi. Quando sbagli il tempo si ferma e vedi che cosa avresti preso.
      </Intro>
    )
  if (fase === 'fine' || !d) return <GameOver game="fette" unit="punti" score={punti} onAgain={via} detail={`${conta.si} ${conta.si === 1 ? 'giusta' : 'giuste'}, ${conta.no} ${conta.no === 1 ? 'sbagliata' : 'sbagliate'}`} />
  return (
    <div>
      <h1 className="sr-only">Taglia la matrice</h1>
      <Hud left={tempo.resta} total={TEMPO} score={punti} combo={serie} ink={INK} />
      <div className="paper p-4 sm:p-6">
        <Griglia key={giro.current} d={d} sbagliata={sbagliata ? prende(d.A, scelta!) : null} />
        <div className="mt-5 grid grid-cols-2 gap-2.5">
          {d.opzioni.map((o, i) => {
            const giusta = scelta !== null && o === d.giusta
            const no = scelta === o && o !== d.giusta
            return (
              <button key={o} type="button" onClick={() => rispondi(o)} aria-disabled={scelta !== null} className={`btn min-h-12 !px-1.5 !py-2.5 font-mono text-[clamp(14px,4vw,17px)] sm:!justify-start sm:!px-4 ${giusta ? '!bg-green-soft' : no ? '!bg-red-soft' : ''}`}>
                <span className="kbd max-sm:hidden" aria-hidden>{i + 1}</span>
                <span className="whitespace-pre"><Colorato testo={o} /></span>
              </button>
            )
          })}
        </div>
        {sbagliata && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-(--radius-scheda) bg-orange-soft p-4" role="status">
            <p className="min-w-0 flex-1 basis-64 text-[16px] leading-relaxed">Con <code className="font-mono font-semibold">{scelta}</code> avresti preso le caselle con il bordo rosa. Quella giusta è <code className="font-mono font-semibold">{d.giusta}</code>.</p>
            <button type="button" autoFocus onClick={nuova} className="btn btn-ink">Avanti <ArrowRight size={17} aria-hidden /></button>
          </div>
        )}
      </div>
    </div>
  )
}

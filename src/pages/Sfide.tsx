import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { NonTrovata } from '../components/NonTrovata'
import { Caricamento } from '../components/Attesa'
import { BackLink } from '../components/GameKit'
import { corso } from '../corsi/attivo'
import { schedaDi } from '../corsi/indice'
import { vaiAlCorso } from '../corsi/scelta'
import { bus, celebrate } from '../lib/bus'
import { useProgress } from '../lib/progress'
import { segnaQuesiti } from '../lib/ripasso'
import { Bacheca } from '../sfide/Bacheca'
import { domande } from '../sfide/banca'
import { Finale } from '../sfide/Finale'
import { Gioco } from '../sfide/Gioco'
import { somma } from '../sfide/pezzi'
import * as rete from '../sfide/rete'
import type { Stato } from '../sfide/rete'
import { Soglia } from '../sfide/Soglia'
import { aggiornaMie, frase, segnaViste, usePartita } from '../sfide/stato'

/** Punti, carte da ripassare e statistiche, una volta sola: quando la propria parte finisce sotto gli occhi. */
function usePremi() {
  const { addXp, patch, played, setBest } = useProgress()
  return useCallback((s: Stato) => {
    const punti = somma(s.io.mosse)
    played('sfide')
    setBest('sfide', punti)
    addXp(10 + Math.round(punti / 10))
    if (corso.quesiti.length) patch(segnaQuesiti(s.domande!.flatMap((id, k) => (domande().has(id) ? [[id.split('.')[0], s.io.mosse[k][1] > 0] as [string, boolean]] : []))))
  }, [addXp, patch, played, setBest])
}

function Partita({ id }: { id: string }) {
  const { p, errore, invio, lenta, rispondi, ricarica } = usePartita(id)
  const nav = useNavigate()
  const premia = usePremi()
  const [occupato, setOccupato] = useState(false)
  const [detto, setDetto] = useState('')
  const [gioco, setGioco] = useState(false) // resta vero un attimo dopo l'ultima risposta, per vederla
  const box = useRef<HTMLDivElement>(null)
  const s = p?.s
  const dentro = !!s && s.io.iniziato && !s.io.finito
  const finito = !!s?.io.finito
  const giocava = useRef(false)

  useEffect(() => {
    if (dentro) {
      giocava.current = true
      setGioco(true)
    } else if (finito && giocava.current) {
      giocava.current = false
      if (s) premia(s)
      void aggiornaMie()
      const t = window.setTimeout(() => setGioco(false), 1900)
      return () => window.clearTimeout(t)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dentro, finito])
  const esito = s?.stato === 'finita' ? s.esito : null
  const visto = useRef(false)
  useEffect(() => {
    if (!esito || gioco || visto.current) return
    visto.current = true
    if (esito === 'vinta') celebrate(box.current, 1.5)
    bus.emit({ type: 'sound', kind: esito === 'vinta' ? 'win' : 'pop' })
    segnaViste(id)
    void aggiornaMie()
  }, [esito, gioco, id])
  // la sfida di un altro corso si gioca con le domande di quel corso
  const altrove = s && s.corso !== corso.scheda.id && schedaDi(s.corso) ? s.corso : null
  useEffect(() => {
    if (altrove) vaiAlCorso(altrove, `/sfide/${id}`)
  }, [altrove, id])

  const fai = async (cosa: () => Promise<unknown>) => {
    if (occupato) return
    setOccupato(true)
    setDetto('')
    try {
      await cosa()
    } catch (e) {
      setDetto(frase(e))
    } finally {
      setOccupato(false)
    }
  }
  if (!p || !s || altrove) {
    if (!errore) return <Caricamento />
    return (
      <div className="paper max-w-2xl p-6 sm:p-8">
        <h1 className="font-display text-[clamp(1.6rem,5vw,2.2rem)] font-semibold leading-tight">Non si riesce ad aprirla</h1>
        <p className="mt-2 text-[17px] leading-relaxed">{frase(errore)}</p>
        <div className="mt-5 flex flex-wrap gap-3">
          <button type="button" onClick={() => void ricarica()} className="btn btn-ink">Riprova</button>
          <Link to="/sfide" className="btn">Tutte le sfide</Link>
        </div>
      </div>
    )
  }
  const avviso = detto || (errore ? frase(errore) : '')
  return (
    <div ref={box}>
      {!gioco && !dentro && <BackLink to="/sfide">Sfide online</BackLink>}
      {avviso && <p role="alert" className="mx-auto mb-4 max-w-3xl rounded-(--radius-scheda) bg-red-soft p-3.5 text-[16px] font-semibold">{avviso} {!!errore && <button type="button" onClick={() => void ricarica()} className="link">Riprova</button>}</p>}
      {dentro || (gioco && finito) ? (
        <Gioco p={p} invio={invio} lenta={lenta} rispondi={rispondi} />
      ) : finito || !['aperta', 'invito'].includes(s.stato) ? (
        <Finale s={s} occupato={occupato} rivincita={() => fai(async () => nav(`/sfide/${await rete.crea(s.corso, 'nome', s.altro.nome!, s.capitoli)}`))} />
      ) : (
        <Soglia
          s={s}
          occupato={occupato}
          comincia={() => fai(() => ricarica(true))}
          rinuncia={() => fai(async () => {
            await rete.lascia(s.id)
            await aggiornaMie()
            nav('/sfide')
          })}
        />
      )}
    </div>
  )
}

export default function Sfide() {
  const { id } = useParams()
  if (id && !/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(id)) return <NonTrovata />
  return id ? <Partita key={id} id={id} /> : <Bacheca />
}

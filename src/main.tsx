import { StrictMode, useCallback, useEffect, useMemo, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { MotionConfig } from 'framer-motion'
import './lib/indietro'
import './index.css'
import { App } from './App'
import { AccountProvider, useAccount } from './lib/account'
import { copieLocali } from './lib/documento'
import { ProgressProvider } from './lib/progress'
import { startPwa } from './lib/pwa'
import { Sync } from './components/Sync'
import { Attesa } from './components/Attesa'
import { attiva } from './corsi/attivo'
import { schedaDi } from './corsi/indice'
import { corsoDaIndirizzo, ricordaCorso, vesti } from './corsi/scelta'
import type { Corso } from './corsi/tipi'
import Accesso from './pages/Accesso'
import Scelta from './pages/Scelta'

/** Il corso si legge dall'indirizzo, così il tasto indietro e i collegamenti funzionano anche tra corsi. */
function useCorso() {
  const [id, setId] = useState(corsoDaIndirizzo)
  useEffect(() => {
    const on = () => setId(corsoDaIndirizzo())
    window.addEventListener('hashchange', on)
    window.addEventListener('popstate', on)
    return () => {
      window.removeEventListener('hashchange', on)
      window.removeEventListener('popstate', on)
    }
  }, [])
  return id
}

function NelCorso({ id, conto }: { id: string; conto: string }) {
  const [corso, setCorso] = useState<Corso | null>(null)
  const [guasto, setGuasto] = useState(false)
  const [prova, setProva] = useState(0)
  useEffect(() => {
    let vivo = true
    schedaDi(id)!
      .carica()
      .then((c) => {
        if (!vivo) return
        attiva(c)
        ricordaCorso(id)
        vesti(id)
        setGuasto(false)
        setCorso(c)
      })
      .catch(() => vivo && setGuasto(true))
    return () => {
      vivo = false
    }
  }, [id, prova])

  // XP degli altri corsi: cambiano solo quando la sincronizzazione porta novità
  const [giro, setGiro] = useState(0)
  const onAltri = useCallback(() => setGiro((g) => g + 1), [])
  const altri = useMemo(() => {
    void giro
    return Object.entries(copieLocali(conto)).reduce((s, [c, p]) => (c === id ? s : s + p.xp), 0)
  }, [conto, id, giro])

  if (!corso) return <Attesa guasto={guasto} riprova={() => setProva((n) => n + 1)} />
  return (
    <ProgressProvider conto={conto} corso={id} altri={altri}>
      <Sync conto={conto} corso={id} onAltri={onAltri} />
      <App corso={corso} />
    </ProgressProvider>
  )
}

/** Senza account non si passa; cambiando account o corso si riparte da capo con i suoi dati. */
function Cancello() {
  const { conto } = useAccount()
  const id = useCorso()
  const dentro = !!conto
  useEffect(() => {
    if (!dentro) vesti(null, '#000000')
    else if (!id) vesti(null)
  }, [dentro, id])
  if (!conto) return <Accesso />
  if (!id) return <Scelta />
  return <NelCorso key={`${conto.id}:${id}`} id={id} conto={conto.id} />
}

const radice = document.getElementById('root')!
if (window.top !== window.self) {
  // dentro la pagina di un altro sito non si apre: qualcuno potrebbe coprire i tasti con i propri
  radice.textContent = 'Apri Mathsterclass in una scheda tutta sua.'
} else {
  startPwa()
  createRoot(radice).render(
    <StrictMode>
      <MotionConfig reducedMotion="user">
        <AccountProvider>
          <Cancello />
        </AccountProvider>
      </MotionConfig>
    </StrictMode>,
  )
}

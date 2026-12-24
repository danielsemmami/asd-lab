import { RotateCcw } from 'lucide-react'
import { Marchio } from './Marchio'

/** Con `pieno` è la stessa schermata di avvio di index.html, così fra l'una e l'altra non si vede lo stacco. */
export function Caricamento({ pieno }: { pieno?: boolean }) {
  return (
    <div className={pieno ? 'avvio' : 'grid min-h-[50vh] place-items-center'} role="status">
      <svg viewBox="0 0 40 40" className="h-20 w-20" aria-hidden>
        <rect width="40" height="40" rx="10" />
        <Marchio vivo />
      </svg>
      <span className="sr-only">Caricamento</span>
    </div>
  )
}

/** Mentre arrivano i contenuti del corso. */
export function Attesa({ guasto, riprova }: { guasto: boolean; riprova: () => void }) {
  if (!guasto) return <Caricamento pieno />
  return (
    <div className="mx-auto grid min-h-dvh max-w-md content-center gap-4 px-6" role="alert">
      <h1 className="font-display text-3xl font-semibold">Questo corso non si è aperto</h1>
      <p className="text-[17px]">La prima volta serve la connessione. Controlla la rete e riprova.</p>
      <button onClick={riprova} className="btn btn-ink w-fit">
        <RotateCcw size={17} /> Riprova
      </button>
    </div>
  )
}

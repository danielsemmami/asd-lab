import { RotateCcw } from 'lucide-react'
import { Marchio } from './Marchio'

export function Caricamento() {
  return (
    <div className="grid min-h-[50vh] place-items-center" role="status">
      <svg viewBox="0 0 40 40" className="h-20 w-20 rounded-[22px]" aria-hidden>
        <rect width="40" height="40" style={{ fill: 'var(--color-ink)' }} />
        <Marchio vivo />
      </svg>
      <span className="sr-only">Caricamento</span>
    </div>
  )
}

/** Mentre arrivano i contenuti del corso. */
export function Attesa({ guasto, riprova }: { guasto: boolean; riprova: () => void }) {
  if (!guasto) return <Caricamento />
  return (
    <div className="mx-auto grid min-h-dvh max-w-md content-center gap-4 px-6" role="alert">
      <h1 className="font-display text-3xl font-semibold">Questo corso non si è aperto</h1>
      <p className="text-[17px]">La prima volta serve la connessione per scaricarlo. Controlla la rete e riprova, dopo funziona anche senza.</p>
      <button onClick={riprova} className="btn btn-ink w-fit">
        <RotateCcw size={17} /> Riprova
      </button>
    </div>
  )
}

import { AnimatePresence, motion } from 'framer-motion'
import { Download, RefreshCw, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import { device, applyUpdate, install, isApp, usePwa } from '../lib/pwa'
import { useProgress } from '../lib/progress'

/** Sulla pagina iniziale del telefono, finché non è installata o non la chiudi. */
export function InstallStrip() {
  const { can, installed } = usePwa()
  const { p, flag } = useProgress()
  if (device() === 'desktop' || installed || isApp() || p.flags.noInstall) return null
  return (
    <aside className="mb-5 flex items-center gap-3 rounded-2xl border-2 border-ink bg-yellow py-2.5 pl-4 pr-2" aria-label="Installa l’app">
      <span className="min-w-0 flex-1 text-[15.5px] font-bold leading-snug">Tienila tra le app del telefono</span>
      {can ? (
        <button onClick={() => void install()} className="btn btn-sm">
          <Download size={16} /> Installa
        </button>
      ) : (
        <Link to="/telefono" className="btn btn-sm">
          Come si fa
        </Link>
      )}
      <button onClick={() => flag('noInstall')} aria-label="Non mostrare più" className="grid h-10 w-9 shrink-0 place-items-center">
        <X size={18} />
      </button>
    </aside>
  )
}

/** Compare quando il sito pubblicato ha una versione più recente. */
export function UpdateToast() {
  const { update } = usePwa()
  return (
    <AnimatePresence>
      {update && (
        <motion.div initial={{ y: 120 }} animate={{ y: 0 }} exit={{ y: 120 }} role="status" className="fixed inset-x-4 bottom-[calc(5.5rem+env(safe-area-inset-bottom))] z-[70] mx-auto flex max-w-md items-center gap-3 rounded-2xl border-2 border-ink bg-white py-2.5 pl-4 pr-2.5 shadow-[4px_4px_0_#7445e8] lg:bottom-6">
          <span className="flex-1 text-[15.5px] font-bold">C’è una versione nuova</span>
          <button onClick={applyUpdate} className="btn btn-sm btn-ink">
            <RefreshCw size={15} /> Aggiorna
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

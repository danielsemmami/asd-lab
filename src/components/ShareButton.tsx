import { Check, Copy } from 'lucide-react'
import { useState } from 'react'

/** Copia un riepilogo da incollare in chat; se gli appunti non sono disponibili mostra il testo. */
export function ShareButton({ text, label = 'Copia il risultato', className = 'btn' }: { text: string; label?: string; className?: string }) {
  const [state, setState] = useState<'idle' | 'ok' | 'show'>('idle')
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text)
      setState('ok')
      window.setTimeout(() => setState('idle'), 2000)
    } catch {
      setState('show')
    }
  }
  return (
    <>
      <button onClick={copy} className={className}>
        {state === 'ok' ? <Check size={16} /> : <Copy size={16} />} <span aria-live="polite">{state === 'ok' ? 'Copiato' : label}</span>
      </button>
      {state === 'show' && <textarea readOnly value={text} rows={4} onFocus={(e) => e.currentTarget.select()} aria-label="Risultato da copiare" className="field mt-3 w-full text-left font-mono text-[16px]" />}
    </>
  )
}

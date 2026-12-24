import { useEffect, useRef, type RefObject } from 'react'

/**
 * Per una finestra a tutto schermo disegnata sopra la pagina. Finché c'è, quello che sta sotto non scorre,
 * non si tocca e non si raggiunge con Tab. Alla chiusura il fuoco torna sul pulsante che l'ha aperta.
 */
export function useSoloQui(finestra: RefObject<HTMLElement>) {
  // si legge al primo disegno, prima che la finestra si prenda il fuoco
  const da = useRef(document.activeElement)
  useEffect(() => {
    const pagina = document.documentElement
    const sotto = document.getElementById('root')
    const prima = da.current
    const scorreva = pagina.style.overflow
    pagina.style.overflow = 'hidden'
    if (sotto) sotto.inert = true
    const io = finestra.current
    if (io && !io.contains(document.activeElement)) io.focus({ preventScroll: true })
    return () => {
      pagina.style.overflow = scorreva
      if (sotto) sotto.inert = false
      if (prima instanceof HTMLElement && prima.isConnected) prima.focus({ preventScroll: true })
    }
  }, [finestra])
}

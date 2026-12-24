import { useEffect } from 'react'

/** Quello che scorre di lato si raggiunge anche da tastiera. Vale per codice, tabelle e disegni larghi, ma solo quando escono davvero. */
export function useScorribili() {
  useEffect(() => {
    const pagina = document.getElementById('contenuto')
    if (!pagina) return
    let attesa = 0
    const guarda = () => {
      for (const e of pagina.querySelectorAll<HTMLElement>('.overflow-x-auto, .math-block')) {
        const serve = e.scrollWidth > e.clientWidth + 1 && !e.querySelector('a[href], button:not(:disabled), input, [tabindex="0"]')
        if (serve && e.tabIndex < 0) {
          e.tabIndex = 0
          e.dataset.scorre = ''
        } else if (!serve && 'scorre' in e.dataset) {
          e.removeAttribute('tabindex')
          delete e.dataset.scorre
        }
      }
    }
    // al massimo due volte al secondo: c'è sempre qualcosa che si muove
    const dopo = () => {
      attesa ||= window.setTimeout(() => {
        attesa = 0
        guarda()
      }, 500)
    }
    // e comunque un attimo prima che il fuoco si sposti
    const tasto = (e: KeyboardEvent) => e.key === 'Tab' && guarda()
    dopo()
    const o = new MutationObserver(dopo)
    o.observe(pagina, { childList: true, subtree: true })
    window.addEventListener('resize', dopo)
    window.addEventListener('keydown', tasto, true)
    return () => {
      window.clearTimeout(attesa)
      o.disconnect()
      window.removeEventListener('resize', dopo)
      window.removeEventListener('keydown', tasto, true)
    }
  }, [])
}

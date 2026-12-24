/**
 * Il tasto indietro dentro l'app Android. Il browser chiude da solo le finestre aperte sopra la pagina,
 * un'app no, quindi prima di tornare indietro l'app chiede qui. La risposta dice se c'era qualcosa da chiudere.
 */
export function indietro(): boolean {
  const menu = document.querySelector('dialog[open]')
  if (menu) {
    menu.dispatchEvent(new Event('cancel', { cancelable: true }))
    return true
  }
  const finestra = document.querySelector('[aria-modal="true"]')
  if (!finestra) return false
  const dove = finestra.contains(document.activeElement) ? document.activeElement! : finestra
  dove.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }))
  return true
}

declare global {
  interface Window {
    mathsterclassIndietro?: () => boolean
  }
}
window.mathsterclassIndietro = indietro

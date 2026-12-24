import { PRIMO, schedaDi } from './indice'

/*
  L'indirizzo comincia col corso: #/asd/capitolo/3. I collegamenti salvati quando
  l'app aveva solo Algoritmi (#/capitolo/3) continuano a portare lì.
*/
const ULTIMO = 'mathsterclass:corso'

export function ultimoCorso(): string | null {
  try {
    const c = localStorage.getItem(ULTIMO)
    return c && schedaDi(c) ? c : null
  } catch {
    return null
  }
}
export function ricordaCorso(id: string) {
  try {
    localStorage.setItem(ULTIMO, id)
  } catch {
    /* memoria disattivata: si riparte dalla scelta la prossima volta */
  }
}

/** Il corso scritto nell'indirizzo; `null` vuol dire che va scelto. Se serve, l'indirizzo viene corretto. */
export function corsoDaIndirizzo(): string | null {
  const via = window.location.hash.replace(/^#/, '')
  const primo = via.split('/')[1]?.split('?')[0] ?? ''
  if (schedaDi(primo)) return primo
  const altro = primo ? PRIMO : ultimoCorso()
  if (!altro) return null
  window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}#/${altro}${primo ? via : '/'}`)
  return altro
}
/** Veste la pagina con i colori e i caratteri di un corso, o con quelli dell'ingresso. La barra del telefono prende il colore che ha sotto. */
export function vesti(id: string | null, barra = '#ffffff') {
  const c = id ? schedaDi(id) : undefined
  const pagina = document.documentElement
  if (c) pagina.dataset.corso = c.id
  else delete pagina.dataset.corso
  const colore = c ? getComputedStyle(pagina).getPropertyValue('--color-paper').trim() : barra
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', colore)
  document.title = c ? `${c.nome}, Mathsterclass` : 'Mathsterclass'
}
export const vaiAlCorso = (id: string, dove = '/') => {
  window.location.hash = `#/${id}${dove}`
}

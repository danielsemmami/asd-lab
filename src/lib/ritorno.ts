import { useEffect, useLayoutEffect, useRef } from 'react'
import { useLocation, useNavigate, useNavigationType } from 'react-router-dom'

/*
  Da una lezione si va a provare un algoritmo, e poi si vuole tornare al punto
  esatto in cui si era. Ogni collegamento di questo tipo porta con sé la pagina
  da cui parte, e in cima a quella di arrivo compare il tasto per tornare.
*/
export interface Da {
  to: string // dove tornare se la pagina di prima non è più nella cronologia
  nome: string // «alla lezione», «all’esercizio»
  idx: number // posizione nella cronologia della pagina di partenza
}
const indice = () => (window.history.state as { idx?: number } | null)?.idx ?? 0
export const portaDa = (to: string, nome: string): { da: Da } => ({ da: { to, nome, idx: indice() } })

/** La pagina da cui si arriva. Resta anche quando nella stessa pagina cambiano le schede. */
export function useDa(): { da: Da | null; torna: () => void } {
  const loc = useLocation()
  const nav = useNavigate()
  const tieni = useRef<{ via: string; da: Da } | null>(null)
  const nuovo = (loc.state as { da?: Da } | null)?.da
  if (nuovo) tieni.current = { via: loc.pathname, da: nuovo }
  else if (tieni.current && tieni.current.via !== loc.pathname) tieni.current = null
  const da = tieni.current?.da ?? null
  return { da, torna: () => da && (indice() === da.idx + 1 ? nav(-1) : nav(da.to)) }
}

const POSIZIONI = 'mathsterclass:posizioni'
function leggiPosizioni(): Map<string, number> {
  try {
    return new Map(Object.entries(JSON.parse(sessionStorage.getItem(POSIZIONI) ?? '{}') as Record<string, number>))
  } catch {
    return new Map()
  }
}
/** Una pagina nuova si apre dall'inizio, una a cui si torna si riapre dove la si era lasciata. */
export function useScorrimento() {
  const loc = useLocation()
  const tipo = useNavigationType()
  const dove = useRef<Map<string, number>>()
  dove.current ??= leggiPosizioni()
  const chiave = useRef(loc.key)
  chiave.current = loc.key
  useEffect(() => {
    window.history.scrollRestoration = 'manual'
    // anche ricaricando la pagina si resta dove si era
    const salva = () => {
      dove.current!.set(chiave.current, window.scrollY)
      try {
        sessionStorage.setItem(POSIZIONI, JSON.stringify(Object.fromEntries([...dove.current!].slice(-60))))
      } catch {
        /* memoria spenta: si riparte dall'alto */
      }
    }
    window.addEventListener('pagehide', salva)
    return () => window.removeEventListener('pagehide', salva)
  }, [])
  // la posizione si legge appena prima di cambiare pagina, quando quella vecchia è ancora lì
  useLayoutEffect(() => {
    const k = loc.key
    const m = dove.current!
    return () => void m.set(k, window.scrollY)
  }, [loc.key])
  useLayoutEffect(() => {
    const y = tipo === 'POP' ? dove.current!.get(loc.key) : undefined
    if (!y) {
      window.scrollTo({ top: 0 }) // oggi restituisce una promessa: un effetto non deve rimandarla a React
      return
    }
    // la pagina si ricompone in più tempi: si insiste finché è abbastanza lunga e il posto resta quello
    let fermi = 0
    let giri = 0
    const id = window.setInterval(() => {
      const lunga = document.documentElement.scrollHeight >= y + window.innerHeight - 4
      if (lunga && Math.abs(window.scrollY - y) > 1) {
        fermi = 0
        window.scrollTo({ top: y })
      } else if (lunga) fermi++
      if (fermi > 8 || ++giri > 60) fine()
    }, 50)
    const fine = () => {
      window.clearInterval(id)
      for (const e of ['wheel', 'touchstart', 'keydown', 'pointerdown']) window.removeEventListener(e, fine)
    }
    for (const e of ['wheel', 'touchstart', 'keydown', 'pointerdown']) window.addEventListener(e, fine, { passive: true })
    return fine
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loc.pathname])
}

/* Quello che si stava facendo in una pagina, per chi va a vedere un'altra cosa e torna. */
const sospesi = new Map<string, unknown>()
export const sospendi = (chiave: string, cosa: unknown) => void sospesi.set(chiave, cosa)
export function useRipresa<T>(chiave: string): T | undefined {
  const tipo = useNavigationType()
  const prima = useRef<{ v: T | undefined } | null>(null)
  prima.current ??= { v: tipo === 'POP' ? (sospesi.get(chiave) as T | undefined) : undefined }
  return prima.current.v
}

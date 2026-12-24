import { useSyncExternalStore } from 'react'
import { serviceWorker } from './fidato'

/*
  App installabile: il service worker tiene i file sul dispositivo, il browser
  avvisa quando si può installare e noi mostriamo il pulsante nel punto giusto.
*/
interface InstallEvent extends Event {
  prompt(): Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

export type Device = 'android' | 'ios' | 'desktop'
export function device(): Device {
  if (typeof navigator === 'undefined') return 'desktop'
  const ua = navigator.userAgent
  if (/android/i.test(ua)) return 'android'
  if (/iphone|ipad|ipod/i.test(ua) || (/macintosh/i.test(ua) && navigator.maxTouchPoints > 1)) return 'ios'
  return 'desktop'
}
/** L'app Android scaricata come file: il sito dentro una finestra sua, senza stampa né menu di condivisione del browser. */
export const inApk = () => typeof navigator !== 'undefined' && / MathsterclassApp\/\d+$/.test(navigator.userAgent)
export const isApp = () => typeof window !== 'undefined' && (inApk() || window.matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone === true)
export const puoStampare = () => typeof window !== 'undefined' && !inApk() && typeof window.print === 'function'
export const puoCondividere = () => typeof navigator !== 'undefined' && ('share' in navigator || inApk())
/** Apre la finestra di condivisione del telefono. Che cosa farne lo decide la persona. */
export function condividi(testo: string, url: string) {
  if (inApk()) window.location.href = `condividi:${encodeURIComponent(`${testo} ${url}`)}`
  else void navigator.share({ title: 'Mathsterclass', text: testo, url }).catch(() => {})
}
export const isLocal = () => ['localhost', '127.0.0.1', '[::1]'].includes(window.location.hostname) || window.location.protocol === 'file:'
export const appUrl = () => window.location.href.split('#')[0].split('?')[0].replace(/index\.html$/, '')

interface State {
  can: boolean // il browser ha offerto l'installazione
  installed: boolean
  update: ServiceWorker | null // versione nuova pronta
}
let state: State = { can: false, installed: false, update: null }
let deferred: InstallEvent | null = null
const subs = new Set<() => void>()
const set = (s: Partial<State>) => {
  state = { ...state, ...s }
  subs.forEach((f) => f())
}

export function usePwa() {
  return useSyncExternalStore(
    (f) => {
      subs.add(f)
      return () => subs.delete(f)
    },
    () => state,
  )
}

export async function install(): Promise<boolean> {
  if (!deferred) return false
  const e = deferred
  deferred = null
  await e.prompt()
  const { outcome } = await e.userChoice
  set({ can: false, installed: outcome === 'accepted' })
  return outcome === 'accepted'
}

export function applyUpdate() {
  if (!state.update) return
  navigator.serviceWorker.addEventListener('controllerchange', () => window.location.reload(), { once: true })
  state.update.postMessage('aggiorna')
}

export function startPwa() {
  set({ installed: isApp() })
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault()
    deferred = e as InstallEvent
    set({ can: true })
  })
  window.addEventListener('appinstalled', () => set({ can: false, installed: true }))
  // da installata, chiede al browser di non cancellare i progressi per fare spazio
  if (isApp()) navigator.storage?.persist?.().catch(() => {})

  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return
  const start = async () => {
    try {
      const reg = await navigator.serviceWorker.register(serviceWorker())
      const watch = (w: ServiceWorker | null) => {
        if (!w) return
        const ready = () => w.state === 'installed' && navigator.serviceWorker.controller && set({ update: w })
        ready()
        w.addEventListener('statechange', ready)
      }
      watch(reg.waiting)
      reg.addEventListener('updatefound', () => watch(reg.installing))
      // un'app resta aperta per giorni: ricontrolla quando torna in primo piano
      let last = Date.now()
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState !== 'visible' || Date.now() - last < 3600e3) return
        last = Date.now()
        reg.update().catch(() => {})
      })
    } catch {
      /* senza service worker l'app funziona lo stesso, ma solo online */
    }
  }
  if (document.readyState === 'complete') void start()
  else window.addEventListener('load', () => void start(), { once: true })
}

import { useEffect, useRef, useSyncExternalStore } from 'react'
import { salvataggio, type Riga } from '../lib/account'
import { Problema, chiama } from '../lib/cloud'
import { emptyProgress, useProgress } from '../lib/progress'
import { daSalvare, merge, ripulisci, uguali } from '../lib/unione'

export type StatoSync = { fase: 'attesa' | 'salvo' | 'salvato' | 'rete' | 'errore'; quando: number }
let stato: StatoSync = { fase: 'attesa', quando: 0 }
const ascolto = new Set<() => void>()
const segna = (fase: StatoSync['fase']) => {
  stato = { fase, quando: fase === 'salvato' ? Date.now() : stato.quando }
  ascolto.forEach((f) => f())
}
export const useSync = () =>
  useSyncExternalStore(
    (f) => {
      ascolto.add(f)
      return () => ascolto.delete(f)
    },
    () => stato,
  )

const PAUSA = 4000 // tra una modifica e il suo salvataggio, per raccoglierne più d'una

/**
 * Tiene allineati dispositivo e account. Si studia sempre sulla copia locale;
 * qui la si unisce a quella nel database all'apertura, quando si torna sull'app,
 * quando torna la rete e poco dopo ogni modifica.
 */
export function Sync() {
  const { p, accogli } = useProgress()
  const ref = useRef(p)
  ref.current = p
  const remoto = useRef<{ dati: unknown; versione: number } | null>(null)
  const corso = useRef<Promise<boolean> | null>(null)

  const giro = useRef(async (rileggi: boolean): Promise<boolean> => {
    try {
      for (let k = 0; k < 4; k++) {
        if (rileggi || !remoto.current) {
          const riga = await chiama<Riga | null>('leggi_progressi')
          remoto.current = riga ? { dati: riga.dati, versione: riga.versione } : { dati: null, versione: 0 }
          if (riga) {
            const loro = ripulisci(riga.dati, emptyProgress)
            const unito = merge(ref.current, loro)
            if (!uguali(unito, ref.current)) {
              ref.current = unito
              accogli((q) => merge(q, loro))
            }
          }
        }
        const miei = daSalvare(ref.current)
        if (uguali(miei, remoto.current.dati)) break
        segna('salvo')
        const v = await chiama<number | null>('salva_progressi', { nuovi: miei, da_versione: remoto.current.versione })
        if (v) {
          remoto.current = { dati: miei, versione: v }
          break
        }
        rileggi = true // un altro dispositivo ha salvato prima di noi
        if (k === 3) throw new Problema('altro')
      }
      segna('salvato')
      return true
    } catch (e) {
      segna(e instanceof Problema && (e.tipo === 'rete' || e.tipo === 'sessione') ? 'rete' : 'errore')
      return false
    }
  })
  const fai = useRef((rileggi = false): Promise<boolean> => {
    const prima = corso.current ?? Promise.resolve(true)
    const io = prima.then(() => giro.current(rileggi))
    corso.current = io
    void io.finally(() => corso.current === io && (corso.current = null))
    return io
  })

  useEffect(() => {
    const f = fai.current
    void f(true)
    salvataggio.ora = () => f()
    const vista = () => void f(document.visibilityState === 'visible')
    const rete = () => void f(true)
    document.addEventListener('visibilitychange', vista)
    window.addEventListener('online', rete)
    return () => {
      salvataggio.ora = null
      segna('attesa')
      document.removeEventListener('visibilitychange', vista)
      window.removeEventListener('online', rete)
    }
  }, [])

  // la prima modifica fa partire l'attesa e le successive non la spostano:
  // così si salva anche durante una serie di risposte senza pause
  const attesa = useRef(0)
  useEffect(() => {
    if (attesa.current || (remoto.current && uguali(daSalvare(p), remoto.current.dati))) return
    attesa.current = window.setTimeout(() => {
      attesa.current = 0
      void fai.current()
    }, PAUSA)
  }, [p])
  useEffect(
    () => () => {
      window.clearTimeout(attesa.current)
      attesa.current = 0
    },
    [],
  )

  return null
}

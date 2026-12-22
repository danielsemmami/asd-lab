import { useEffect, useRef, useState } from 'react'

/** Cronometro che avanza solo mentre `running` è vero (si ferma sulle spiegazioni). */
export function useClock(running: boolean, resetKey: unknown = 0) {
  const [t, setT] = useState(0)
  const base = useRef(0)
  const value = useRef(0)
  useEffect(() => {
    base.current = 0
    value.current = 0
    setT(0)
  }, [resetKey])
  useEffect(() => {
    if (!running) return
    const t0 = performance.now()
    const tick = () => {
      value.current = base.current + (performance.now() - t0) / 1000
      setT(value.current)
    }
    const id = window.setInterval(tick, 200)
    return () => {
      window.clearInterval(id)
      tick()
      base.current = value.current
    }
  }, [running, resetKey])
  return { t, now: () => value.current }
}

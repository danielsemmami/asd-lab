import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react'
import type { RelaxHover, RelaxInstance, RelaxParams } from './relaxCore'

export interface RelaxHandle {
  regenerate: (params?: Partial<RelaxParams>) => void
  spawnCenter: () => void
  saveImage: (name: string) => void
}

interface Props {
  params?: Partial<RelaxParams>
  className?: string
  onHover?: (info: RelaxHover | null) => void
  onSpawn?: (count: number) => void
  label?: string
}

/** Tavola generativa "Rilassamento": p5 caricato al primo uso, in pausa fuori schermo. */
export const RelaxCanvas = forwardRef<RelaxHandle, Props>(function RelaxCanvas({ params, className = '', onHover, onSpawn, label = 'Disegno che cresce, con onde di cammini minimi su un grafo' }, ref) {
  const box = useRef<HTMLDivElement>(null)
  const inst = useRef<RelaxInstance | null>(null)
  const hooks = useRef({ onHover, onSpawn })
  hooks.current = { onHover, onSpawn }
  const [ready, setReady] = useState(false)
  const paramsRef = useRef(params)
  paramsRef.current = params

  useImperativeHandle(ref, () => ({
    regenerate: (p) => inst.current?.regenerate(p),
    spawnCenter: () => {
      const el = box.current
      if (el) inst.current?.spawnAt(el.clientWidth * (0.3 + Math.random() * 0.4), el.clientHeight * (0.3 + Math.random() * 0.4))
    },
    saveImage: (name) => inst.current?.saveCanvas(name, 'png'),
  }))

  useEffect(() => {
    let cancelled = false
    let ro: ResizeObserver | null = null
    let io: IntersectionObserver | null = null
    const el = box.current!
    Promise.all([import('p5'), import('./relaxCore')]).then(([{ default: P5 }, core]) => {
      if (cancelled) return
      const size = { width: Math.max(200, el.clientWidth), height: Math.max(200, el.clientHeight) }
      const sketch = core.relaxSketch(
        { ...paramsRef.current, ...size, parent: el },
        {
          onHover: (i) => hooks.current.onHover?.(i),
          onSpawn: (n) => hooks.current.onSpawn?.(n),
        },
      )
      inst.current = new P5(sketch) as RelaxInstance
      setReady(true)
      let t: number | undefined
      ro = new ResizeObserver(() => {
        window.clearTimeout(t)
        t = window.setTimeout(() => {
          const w = Math.round(el.clientWidth)
          const h = Math.round(el.clientHeight)
          if (inst.current && (Math.abs(w - inst.current.width) > 4 || Math.abs(h - inst.current.height) > 4)) inst.current.regenerate({ width: w, height: h })
        }, 180)
      })
      ro.observe(el)
      io = new IntersectionObserver(([e]) => {
        if (!inst.current) return
        if (e.isIntersecting) inst.current.loop()
        else inst.current.noLoop()
      })
      io.observe(el)
    })
    return () => {
      cancelled = true
      ro?.disconnect()
      io?.disconnect()
      inst.current?.remove()
      inst.current = null
    }
  }, [])

  return (
    <div ref={box} role="img" aria-label={label} className={`overflow-hidden [&_canvas]:block ${className || 'relative'}`} onMouseLeave={() => { inst.current?.clearHover(); onHover?.(null) }}>
      {!ready && <div className="halftone absolute inset-0 animate-pulse text-pink/30" aria-hidden />}
    </div>
  )
})

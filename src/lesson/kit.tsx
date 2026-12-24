import { ConNome } from '../components/Tex'
import { useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from 'react'
import { inline } from '../components/Md'

export const INKS = { a: 'var(--color-blue)', b: 'var(--color-pink-deep)', c: '#20702c', d: 'var(--color-orange-deep)', e: 'var(--color-violet)', ink: 'var(--color-ink)', rule: 'var(--color-rule)', lead: 'var(--color-lead)' }
export const serif = { fontFamily: "var(--font-read)" }
export const serifI = { fontFamily: "var(--font-read)", fontStyle: 'italic' as const }

/**
  La larghezza vera a disposizione del disegno. Con questa le figure si ridisegnano su
  misura: sul telefono si stringono le distanze, le scritte restano grandi uguali.
*/
export function useLargo(base = 600, min = 280): [RefObject<HTMLDivElement>, number] {
  const ref = useRef<HTMLDivElement>(null)
  const [w, setW] = useState(base)
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const misura = () => el.clientWidth && setW(Math.max(min, Math.min(base, Math.round(el.clientWidth))))
    misura()
    const o = new ResizeObserver(misura)
    o.observe(el)
    return () => o.disconnect()
  }, [base, min])
  return [ref, w]
}

/** Figura da muovere: titolo, disegno, comandi, e una riga che dice cosa si vede. */
export function Fig({ title, hint, children, say }: { title: string; hint?: string; children: ReactNode; say?: string }) {
  return (
    <figure className="overflow-hidden rounded-(--radius-scheda) border-[1.5px] border-line bg-white">
      <div className="px-4 pt-4 sm:px-6">
        <h3 className="font-display text-[1.3rem] font-semibold">{inline(title, '', false)}</h3>
        {hint && <p className="mt-1 max-w-[62ch] text-[15.5px] text-ink-soft">{inline(hint, '', false)}</p>}
      </div>
      <div className="px-3 py-4 sm:px-6">{children}</div>
      {say && (
        <figcaption aria-live="polite" className="border-t border-line px-4 py-3 text-[16px] font-medium leading-snug sm:px-6" style={{ background: 'var(--accent-soft)' }}>
          {inline(say, '', false)}
        </figcaption>
      )}
    </figure>
  )
}

export function Slide({ label, value, min, max, step = 1, onChange, show }: { label: string; value: number; min: number; max: number; step?: number; onChange: (v: number) => void; show?: string }) {
  return (
    <div className="flex min-w-[min(100%,140px)] flex-1 flex-col gap-1">
      <span className="flex items-baseline justify-between text-[15px] font-medium">
        <span>{inline(label, '', false)}</span>
        <output className="text-[17px] font-bold">{show ?? value}</output>
      </span>
      <input type="range" aria-label={label.replace(/\$/g, '')} min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} className="h-8 w-full" style={{ ['--fill' as string]: `linear-gradient(90deg, var(--accent) ${((value - min) / (max - min)) * 100}%, #fff 0)` }} />
    </div>
  )
}

export function Pick<T extends string | number>({ value, options, onChange, label }: { value: T; options: { id: T; label: string }[]; onChange: (v: T) => void; label: string }) {
  return (
    <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-2">
      {options.map((o) => (
        <button key={String(o.id)} role="radio" aria-checked={value === o.id} onClick={() => onChange(o.id)} className={`rounded-xl border-[1.5px] border-line px-3 py-1.5 text-[15.5px] font-semibold transition ${value === o.id ? 'bg-pine text-white' : 'bg-white hover:bg-paper'}`}>
          <ConNome s={o.label}>{inline(o.label, '', false)}</ConNome>
        </button>
      ))}
    </div>
  )
}

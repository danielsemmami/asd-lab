// Piccolo bus di eventi: i progressi annunciano XP, livelli e traguardi,
// lo strato degli effetti (FxLayer) li mostra.
export type FxEvent =
  | { type: 'xp'; amount: number; combo?: number }
  | { type: 'level'; n: number; name: string }
  | { type: 'achievement'; id: string; title: string; desc: string; icon: string }
  | { type: 'confetti'; x?: number; y?: number; power?: number }
  | { type: 'nota'; f: number }
  | { type: 'sound'; kind: 'ok' | 'ko' | 'tick' | 'win' | 'pop' | 'qua' }

type Fn = (e: FxEvent) => void
const subs = new Set<Fn>()

export const bus = {
  on(fn: Fn) {
    subs.add(fn)
    return () => {
      subs.delete(fn)
    }
  },
  emit(e: FxEvent) {
    subs.forEach((f) => f(e))
  },
}

/** Coriandoli centrati su un elemento (o sul centro dello schermo). */
export function celebrate(el?: Element | null, power = 1) {
  if (el) {
    const r = el.getBoundingClientRect()
    bus.emit({ type: 'confetti', x: r.left + r.width / 2, y: r.top + r.height / 2, power })
  } else bus.emit({ type: 'confetti', power })
}

import { lazy, type ComponentType } from 'react'

/** I giochi che esistono solo in questo corso. Gli id sono quelli di content/formati.ts. */
export const GIOCHI: Record<string, { el: ComponentType; wide?: boolean }> = {
  golf: { el: lazy(() => import('./Golf')), wide: true },
  domino: { el: lazy(() => import('./Domino')) },
  zero: { el: lazy(() => import('./Zero')) },
  occhio: { el: lazy(() => import('./Occhio')) },
  fette: { el: lazy(() => import('./Fette')) },
  immagini: { el: lazy(() => import('./Immagini')) },
  bit: { el: lazy(() => import('./Bit')) },
}

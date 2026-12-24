import { CalendarDays, Dumbbell, GraduationCap, Layers, NotebookPen, Puzzle, Sun, Swords, type LucideIcon } from 'lucide-react'
import { useLocation } from 'react-router-dom'
import { corso } from '../corsi/attivo'
import { DAILY_COUNT, dailyKey } from '../lib/daily'
import { dayKey, useProgress } from '../lib/progress'
import { dueCards } from '../lib/ripasso'
import { daGiocare, daVedere, useMie } from '../sfide/stato'

/* Le destinazioni dell'app, una volta sola: le leggono la barra del computer, il menu del telefono e le linguette in basso. */
export interface Voce {
  to: string
  nome: string
  breve?: string
  icona: LucideIcon
  tinta: string
  /** Cose che aspettano, con la parola che le spiega a chi non vede il numero. */
  n?: number
  cosa?: string
}

/** La voce resta accesa anche nelle pagine che ci stanno sotto. */
export const qui = (path: string, to: string) => path === to || path.startsWith(`${to}/`) || (to === corso.principale.to && path.startsWith('/algoritmo/')) || (to === '/esercizi' && path.startsWith('/scritto/'))

export function useVoci() {
  const { pathname } = useLocation()
  const { p } = useProgress()
  const mie = useMie()
  const carte = dueCards(p, dayKey()).length
  const oggi = Math.max(0, DAILY_COUNT - (p.flags[dailyKey()] ?? 0))
  // tocca a te, oppure sono finite mentre eri altrove
  const sfide = daGiocare(mie.dati).length + daVedere(mie).length
  const gruppi: { titolo: string; voci: Voce[] }[] = [
    {
      titolo: 'Studia',
      voci: [
        { to: '/carte', nome: 'Carte', icona: Layers, tinta: 'var(--t-viola)', n: carte, cosa: 'da ripassare' },
        { to: '/piano', nome: 'Piano di studio', breve: 'Piano', icona: CalendarDays, tinta: 'var(--t-blu)' },
        ...corso.menu,
      ],
    },
    {
      titolo: 'Esercitati',
      voci: [
        { to: '/sfida', nome: 'Domande di oggi', breve: 'Oggi', icona: Sun, tinta: 'var(--t-giallo)', n: oggi, cosa: 'da fare' },
        { to: '/esercizi', nome: 'Esercizi', icona: Dumbbell, tinta: 'var(--t-arancio)' },
        { to: '/esame', nome: 'Prova d’esame', icona: GraduationCap, tinta: 'var(--t-verde)' },
        { to: '/libretto', nome: 'Libretto', icona: NotebookPen, tinta: 'var(--t-viola)' },
      ],
    },
    {
      titolo: 'Gioca',
      voci: [
        { to: '/arena', nome: 'Giochi', icona: Puzzle, tinta: 'var(--t-rosa)' },
        { to: '/sfide', nome: 'Sfide online', icona: Swords, tinta: 'var(--t-teal)', n: sfide, cosa: 'da guardare' },
      ],
    },
  ]
  return { pathname, gruppi, principale: { ...corso.principale, tinta: 'var(--color-yellow)' } as Voce, carte, sfide }
}

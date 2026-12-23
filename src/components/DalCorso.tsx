import type { ComponentProps } from 'react'
import { corso } from '../corsi/attivo'
import type { Corso } from '../corsi/tipi'

/* Disegni che ogni corso fa a modo suo. */
export const ChapterCover = (p: ComponentProps<Corso['Copertina']>) => <corso.Copertina {...p} />
export const FormatArt = (p: ComponentProps<Corso['ArteFormato']>) => <corso.ArteFormato {...p} />
export const Anteprima = (p: ComponentProps<Corso['Anteprima']>) => <corso.Anteprima {...p} />

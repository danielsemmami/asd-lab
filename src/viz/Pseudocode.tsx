import { motion } from 'framer-motion'
import { Foglio, Riga, passoDi } from '../components/Codice'
import { corso } from '../corsi/attivo'

/** Il codice accanto all'animazione. La fascia segue la riga che si sta eseguendo. */
export function Pseudocode({ lines, active }: { lines: string[]; active?: number }) {
  const python = !!corso.codice.python
  const passo = passoDi(lines)
  return (
    <Foglio lingua={python ? 'Python' : 'Pseudocodice'} testo={lines.join('\n')} className="foglio-fitto">
      <ol className="righe" aria-label={python ? 'Codice Python' : 'Pseudocodice'}>
        {lines.map((l, i) => {
          const viva = active === i + 1
          return (
            <li key={i} className="riga" aria-current={viva ? 'step' : undefined}>
              {viva && <motion.span layoutId="riga-viva" className="riga-viva" transition={{ type: 'spring', stiffness: 520, damping: 40 }} />}
              <span className="num" aria-hidden>{l.trim() ? i + 1 : ''}</span>
              <Riga testo={l} passo={passo} pseudo={!python} />
            </li>
          )
        })}
      </ol>
    </Foglio>
  )
}

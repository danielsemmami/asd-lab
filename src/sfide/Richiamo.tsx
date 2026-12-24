import { Swords } from 'lucide-react'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { corso } from '../corsi/attivo'
import type { Riassunto } from './rete'
import { daGiocare, daVedere, resta, spento, useMie } from './stato'

const CLASSE = 'salta flex flex-wrap items-center gap-x-6 gap-y-3 rounded-(--radius-scheda) bg-ink p-5 text-white sm:p-6'

function Fascia({ s, titolo, testo, tasto, className }: { s?: Riassunto; titolo: string; testo: string; tasto: string; className: string }) {
  const dentro: ReactNode = (
    <>
      <Swords size={40} strokeWidth={1.7} className="shrink-0 text-yellow" aria-hidden />
      <span className="min-w-0 flex-1 basis-64">
        <span className="block font-display text-[1.5rem] font-semibold leading-tight [overflow-wrap:anywhere]">{titolo}</span>
        <span className="mt-1 block text-[16.5px]">{testo}</span>
      </span>
      <span className="btn btn-yellow">{tasto}</span>
    </>
  )
  return s && s.corso !== corso.scheda.id ? <a href={`#/${s.corso}/sfide/${s.id}`} className={`${CLASSE} ${className}`}>{dentro}</a> : <Link to={s ? `/sfide/${s.id}` : '/sfide'} className={`${CLASSE} ${className}`}>{dentro}</Link>
}

/** Porta alle sfide online. Con `soloNovita` compare soltanto se c'è qualcosa che aspetta chi guarda. */
export function Richiamo({ soloNovita = false, className = '' }: { soloNovita?: boolean; className?: string }) {
  const mie = useMie()
  const [tocca, finite] = [daGiocare(mie.dati), daVedere(mie)]
  if (tocca.length > 1) return <Fascia titolo={`Hai ${tocca.length} sfide da giocare`} testo={`La prima scade fra ${resta(tocca.map((s) => s.scade).sort()[0])}.`} tasto="Guarda quali" className={className} />
  if (tocca.length) {
    const s = tocca[0]
    return <Fascia s={s} titolo={s.modo === 'caso' && s.altro ? `Manca la tua parte con ${s.altro}` : s.mia ? (s.altro ? `Manca la tua parte con ${s.altro}` : 'La tua sfida è pronta') : `${s.altro ?? 'Qualcuno'} ti sfida`} testo={`Sette domande, hai ancora ${resta(s.scade)} per giocare.`} tasto={s.iniziato ? 'Riprendi' : 'Gioca'} className={className} />
  }
  if (finite.length > 1) return <Fascia titolo={`${finite.length} sfide sono finite`} testo="I tuoi avversari hanno giocato." tasto="Guarda i risultati" className={className} />
  if (finite.length) return <Fascia s={finite[0]} titolo={`${finite[0].altro ?? 'Il tuo avversario'} ha giocato`} testo={finite[0].esito === 'vinta' ? 'Hai vinto tu.' : finite[0].esito === 'pari' ? 'Avete pareggiato.' : 'Stavolta ti ha superato.'} tasto="Guarda il risultato" className={className} />
  if (soloNovita || (!mie.dati && spento(mie.errore))) return null
  return <Fascia titolo="Sfida qualcuno online" testo="Stesse domande per tutti e due, conta chi risponde bene e chi lo fa prima." tasto="Trova un avversario" className={className} />
}

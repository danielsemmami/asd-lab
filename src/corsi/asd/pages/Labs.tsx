import { Testata } from '../../../components/Testata'
import { motion } from 'framer-motion'
import { ArrowLeft, Binary, Check, Hash, Network, Shuffle, Timer } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { LabArt } from '../components/LabArt'
import { HashLab, PivotLab, SortRace } from '../labs/Experiments'
import { GraphLab } from '../labs/GraphLab'
import { StructLab } from '../labs/StructLab'
import { medio } from '../../../lib/palette'
import { useProgress } from '../../../lib/progress'

export const LABS = [
  { id: 'grafi', name: 'Disegna un grafo', ink: '#4fc0b5', icon: Network, ch: '11–14', desc: 'Metti dei punti sul foglio, collegali con il dito o con il mouse e scegli un algoritmo da far partire. Lo guardi mentre esplora il tuo disegno, oppure indovini tu la prossima mossa.', el: <GraphLab /> },
  { id: 'strutture', name: 'Costruisci un albero', ink: '#7550cf', icon: Binary, ch: '5, 6, 8, 9', desc: 'Aggiungi un numero, cercalo, toglilo e guarda come si riorganizza l’albero. Ci sono i BST, gli AVL, gli heap e gli insiemi di Union-Find, e ogni passo è spiegato.', el: <StructLab /> },
  { id: 'gara', name: 'Gara degli ordinamenti', ink: '#ee829c', icon: Timer, ch: '3', desc: 'Sei algoritmi partono insieme con gli stessi numeri da ordinare. Guarda chi arriva prima, poi cambia i numeri e scopri che a volte vince un altro.', el: <SortRace /> },
  { id: 'pivot', name: 'Il pivot di QuickSort', ink: '#f29c55', icon: Shuffle, ch: '3', desc: 'QuickSort divide i numeri intorno a uno di loro, il pivot. Prova a sceglierlo in modi diversi e guarda quanto lavoro si risparmia, o quanto se ne aggiunge.', el: <PivotLab /> },
  { id: 'hash', name: 'Riempi una tabella hash', ink: '#d03a28', icon: Hash, ch: '7', desc: 'Finché c’è spazio ogni chiave trova subito il suo posto. Aggiungine ancora e guarda dove cominciano ad accumularsi e quanto si allunga la ricerca.', el: <HashLab /> },
]

export default function Labs() {
  const { tab: id } = useParams()
  const { p } = useProgress()
  const lab = LABS.find((l) => l.id === id)

  if (lab) {
    const Icon = lab.icon
    return (
      <div>
        <Link to="/laboratorio" className="mb-3 inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-ink-soft hover:text-ink">
          <ArrowLeft size={16} /> Tutti i laboratori
        </Link>
        <header className="mb-6 flex flex-wrap items-center gap-4">
          <span className="grid h-14 w-14 place-items-center rounded-2xl border-[1.5px] border-line" style={{ background: medio(lab.ink) }}>
            <Icon size={28} />
          </span>
          <div>
            <h1 className="font-display text-[clamp(30px,4.2vw,46px)] font-semibold leading-[1.12]">
              {lab.name}
            </h1>
            <p className="mt-1 max-w-[70ch] text-ink-soft">{lab.desc}</p>
          </div>
        </header>
        {lab.el}
      </div>
    )
  }

  return (
    <div>
      <Testata titolo="Laboratori" oggetto="ampolla" frasi={['Qui non si rompe niente. Prova anche i valori assurdi.', 'Prima di premere, indovina cosa succederà. Poi guarda se avevi ragione.', 'La gara degli ordinamenti con i numeri già in ordine riserva sorprese.']}>
        Qui non ci sono domande né punteggi. Metti i numeri che vuoi, sposta un cursore e guarda cosa cambia.
      </Testata>
      <ul className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-6">
        {LABS.map((l, i) => {
          const visited = (p.flags[`lab:${l.id}`] ?? 0) > 0
          return (
            <motion.li key={l.id} initial="rest" animate="rest" whileHover="hover" whileFocus="hover" className={`flex ${i < 2 ? 'lg:col-span-3' : 'lg:col-span-2'}`}>
              <Link to={`/laboratorio/${l.id}`} className="poster flex w-full flex-col overflow-hidden rounded-2xl border-[1.5px] border-line bg-white">
                <span className="relative block aspect-[2/1] border-b border-line" style={{ background: medio(l.ink) }}>
                  <LabArt id={l.id} />
                </span>
                <span className="flex flex-1 flex-col p-4">
                  <span className="flex items-baseline justify-between gap-3">
                    <span className={`font-display font-semibold leading-[1.12] ${i < 2 ? 'text-[26px]' : 'text-xl'}`}>{l.name}</span>
                    <span className="shrink-0 text-[13px] font-semibold text-lead">cap. {l.ch}</span>
                  </span>
                  <span className="mt-1.5 flex-1 text-[15px] leading-snug text-ink-soft">{l.desc}</span>
                  {visited && (
                    <span className="mt-2.5 flex items-center gap-1 text-[13.5px] font-semibold text-green-deep">
                      <Check size={15} strokeWidth={3} /> Già esplorato
                    </span>
                  )}
                </span>
              </Link>
            </motion.li>
          )
        })}
      </ul>
    </div>
  )
}

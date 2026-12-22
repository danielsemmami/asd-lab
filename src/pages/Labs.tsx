import { motion } from 'framer-motion'
import { ArrowLeft, Binary, Check, Hash, Network, Shuffle, Timer } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { LabArt } from '../components/LabArt'
import { HashLab, PivotLab, SortRace } from '../labs/Experiments'
import { GraphLab } from '../labs/GraphLab'
import { StructLab } from '../labs/StructLab'
import { onHex } from '../lib/palette'
import { useProgress } from '../lib/progress'

export const LABS = [
  { id: 'grafi', name: 'Editor di grafi', ink: '#009aa1', icon: Network, ch: '11–14', desc: 'Disegna il tuo grafo con il mouse o il dito e fai girare BFS, DFS, Kruskal, Prim, Dijkstra, Bellman-Ford e Floyd-Warshall, guardando o rispondendo tu.', el: <GraphLab /> },
  { id: 'strutture', name: 'Playground delle strutture', ink: '#7445e8', icon: Binary, ch: '5, 6, 8, 9', desc: 'BST, AVL, max-heap e Union-Find vivi: inserisci, cancella, cerca e guarda cosa succede, con ogni passo spiegato.', el: <StructLab /> },
  { id: 'gara', name: 'Gara degli ordinamenti', ink: '#ff3d9a', icon: Timer, ch: '3', desc: 'Sei ordinamenti sullo stesso input, fianco a fianco, operazione per operazione. Poi il grafico di come crescono con n.', el: <SortRace /> },
  { id: 'pivot', name: 'Il pivot di QuickSort', ink: '#ff6a2b', icon: Shuffle, ch: '3', desc: 'Ultimo, primo, centrale, mediana di 3, casuale: misura quanto conta la scelta del pivot su input ordinati, casuali e con ripetizioni.', el: <PivotLab /> },
  { id: 'hash', name: 'Collisioni e fattore di carico', ink: '#dc2434', icon: Hash, ch: '7', desc: 'Riempi una tabella hash e guarda nascere i cluster. Ispezioni misurate contro i limiti teorici al crescere di α.', el: <HashLab /> },
]

export default function Labs() {
  const { id } = useParams()
  const { p } = useProgress()
  const lab = LABS.find((l) => l.id === id)

  if (lab) {
    const Icon = lab.icon
    return (
      <div>
        <Link to="/laboratorio" className="mb-3 inline-flex items-center gap-1 text-sm font-bold text-ink-soft hover:text-ink">
          <ArrowLeft size={16} /> Tutti i laboratori
        </Link>
        <header className="mb-6 flex flex-wrap items-center gap-4">
          <span className="grid h-14 w-14 place-items-center rounded-2xl border-2 border-ink shadow-[3px_3px_0_#1d1b4b]" style={{ background: lab.ink, color: onHex(lab.ink) }}>
            <Icon size={28} />
          </span>
          <div>
            <h1 className="font-display text-[clamp(30px,4.2vw,46px)] font-black leading-none" style={{ fontStretch: '118%' }}>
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
      <h1 className="font-display text-[clamp(40px,7vw,72px)] font-black leading-[0.9]" style={{ fontStretch: '122%' }}>
        Laboratori
      </h1>
      <p className="mt-3 max-w-[60ch] text-[17px] text-ink-soft">Cinque banchi di prova senza domande: metti i tuoi dati, cambia un parametro e guarda come cambiano passi, confronti e ispezioni.</p>
      <ul className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-6">
        {LABS.map((l, i) => {
          const visited = (p.flags[`lab:${l.id}`] ?? 0) > 0
          return (
            <motion.li key={l.id} initial="rest" animate="rest" whileHover="hover" whileFocus="hover" className={`flex ${i < 2 ? 'lg:col-span-3' : 'lg:col-span-2'}`}>
              <Link to={`/laboratorio/${l.id}`} className="poster flex w-full flex-col overflow-hidden rounded-2xl border-2 border-ink bg-white">
                <span className="relative block aspect-[2/1] border-b-2 border-ink" style={{ background: l.ink }}>
                  <LabArt id={l.id} />
                </span>
                <span className="flex flex-1 flex-col p-4">
                  <span className="flex items-baseline justify-between gap-3">
                    <span className={`font-display font-black leading-[1.02] ${i < 2 ? 'text-[26px]' : 'text-xl'}`}>{l.name}</span>
                    <span className="shrink-0 text-[13px] font-bold text-lead">cap. {l.ch}</span>
                  </span>
                  <span className="mt-1.5 flex-1 text-[15px] leading-snug text-ink-soft">{l.desc}</span>
                  {visited && (
                    <span className="mt-2.5 flex items-center gap-1 text-[13.5px] font-bold text-green-deep">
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

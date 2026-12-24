import { ArrowLeft, Check } from 'lucide-react'
import { lazy, Suspense, type ComponentType } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { Testata } from '../../../components/Testata'
import { Pick } from '../../../lesson/kit'
import { chVars } from '../../../lib/palette'
import { useProgress } from '../../../lib/progress'
import { Copertina } from '../componenti/Copertina'
import { LABORATORI } from '../laboratori/elenco'

const EL: Record<string, ComponentType> = {
  'macchina:retta': lazy(() => import('../laboratori/Macchina').then((m) => ({ default: m.Retta }))),
  'macchina:formule': lazy(() => import('../laboratori/Macchina').then((m) => ({ default: m.Formule }))),
  trasforma: lazy(() => import('../laboratori/Trasforma')),
  comprimi: lazy(() => import('../laboratori/Comprimi')),
  curva: lazy(() => import('../laboratori/Curva')),
  zeri: lazy(() => import('../laboratori/Zeri')),
  discesa: lazy(() => import('../laboratori/Discesa')),
  campo: lazy(() => import('../laboratori/Campo')),
  filtri: lazy(() => import('../laboratori/Filtri')),
}

export default function Laboratori() {
  const { tab } = useParams()
  const [params, setParams] = useSearchParams()
  const { p, flag } = useProgress()
  const lab = LABORATORI.find((l) => l.id === tab)
  if (!lab)
    return (
      <div>
        <Testata titolo="Laboratori" oggetto="ampolla" frasi={['Prova anche i valori assurdi. È lì che si capisce come funziona.', 'Prima di spostare un cursore, prova a indovinare che cosa succederà.', 'Nel laboratorio degli zeri puoi scrivere la funzione dell’esercizio che stai facendo.']}>
          Qui decidi tu i numeri. Scrivi una funzione, carica una foto, sposta le frecce e guarda che cosa cambia.
        </Testata>
        <ul className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {LABORATORI.map((l) => (
            <li key={l.id} className="flex">
              <Link to={`/laboratorio/${l.id}`} className="salta flex w-full flex-col overflow-hidden rounded-(--radius-scheda) border border-line bg-white">
                <span className="block aspect-[2/1] overflow-hidden">
                  <Copertina n={l.cap} className="h-full w-full" />
                </span>
                <span className="flex flex-1 flex-col p-4">
                  <span className="font-display text-[1.3rem] font-semibold leading-tight">{l.nome}</span>
                  <span className="mt-1.5 flex-1 text-[15.5px] leading-snug text-ink-soft">{l.desc}</span>
                  <span className="mt-3 flex items-center justify-between text-[14.5px] text-lead">
                    {l.ch.length === 1 ? `Capitolo ${l.ch[0]}` : `Capitoli ${l.ch.slice(0, -1).join(', ')} e ${l.ch[l.ch.length - 1]}`}
                    {(p.flags[`lab:${l.id}`] ?? 0) > 0 && <span className="flex items-center gap-1 font-semibold text-green-deep"><Check size={16} strokeWidth={3} aria-hidden /> provato</span>}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    )
  const parte = lab.parti?.find((q) => q.id === params.get('parte')) ?? lab.parti?.[0]
  const El = EL[parte ? `${lab.id}:${parte.id}` : lab.id]
  const segna = () => !p.flags[`lab:${lab.id}`] && flag(`lab:${lab.id}`)
  return (
    <div style={chVars(lab.cap)} onPointerUpCapture={segna} onKeyUpCapture={segna}>
      <Link to="/laboratorio" className="mb-3 inline-flex min-h-11 items-center gap-1 text-[15px] font-semibold text-ink-soft hover:text-ink">
        <ArrowLeft size={17} /> Tutti i laboratori
      </Link>
      <h1 className="font-display text-[clamp(30px,5vw,46px)] font-semibold leading-[1.1]">{lab.nome}</h1>
      <p className="mt-2 max-w-[68ch] text-[17px] text-ink-soft">{lab.desc}</p>
      {lab.parti && (
        <div className="mt-4">
          <Pick label="Parte del laboratorio" value={parte!.id} onChange={(v) => setParams({ parte: v }, { replace: true })} options={lab.parti.map((q) => ({ id: q.id, label: q.nome }))} />
        </div>
      )}
      <div className="mt-5">
        <Suspense fallback={<div className="min-h-[560px]" />}>
          <El key={parte?.id ?? lab.id} />
        </Suspense>
      </div>
      <p className="mt-5 text-[16px]">
        Per la teoria dietro questo laboratorio apri{' '}
        {lab.ch.map((c, i) => (
          <span key={c}>
            {i > 0 && (i === lab.ch.length - 1 ? ' o ' : ', ')}
            <Link to={`/studia/${c}`} className="link whitespace-nowrap">il capitolo {c}</Link>
          </span>
        ))}
        .
      </p>
    </div>
  )
}

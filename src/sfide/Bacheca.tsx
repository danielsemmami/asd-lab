import { Link2, Loader2, Swords, Trophy, UserSearch, Users } from 'lucide-react'
import { useEffect, useId, useState, type FormEvent, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { corso } from '../corsi/attivo'
import { schedaDi } from '../corsi/indice'
import { useAccount } from '../lib/account'
import { NOME } from '../lib/cloud'
import { Ritratto } from './pezzi'
import * as rete from './rete'
import type { Classifica, Mie, Riassunto } from './rete'
import { aggiornaMie, argomento, frase, resta, segnaViste, spento, useAggiornaMie, useMie } from './stato'

const h2 = 'font-display text-[clamp(1.35rem,3.4vw,1.75rem)] font-semibold leading-tight'

/* ------------------------------------------------------- lancia una sfida */
function Lancia() {
  const { conto } = useAccount()
  const nav = useNavigate()
  const [area, setArea] = useState('')
  const [nome, setNome] = useState('')
  const [occupato, setOccupato] = useState<'' | rete.Stato['modo']>('')
  const [errore, setErrore] = useState('')
  const idNome = useId()
  const aree = corso.aree.filter((a) => a.ch.length > 0)
  const vai = async (tipo: rete.Stato['modo']) => {
    if (occupato) return
    setErrore('')
    setOccupato(tipo)
    try {
      const id = await rete.crea(corso.scheda.id, tipo, tipo === 'nome' ? nome.trim().toLowerCase() : undefined, tipo === 'caso' ? [] : (aree.find((a) => a.id === area)?.ch ?? []))
      void aggiornaMie()
      nav(`/sfide/${id}`)
    } catch (e) {
      setErrore(frase(e))
      setOccupato('')
    }
  }
  const perNome = (e: FormEvent) => {
    e.preventDefault()
    if (!NOME.test(nome.trim().toLowerCase())) return setErrore('Un nome ha da 3 a 20 caratteri, solo lettere minuscole senza accenti, numeri e trattino basso.')
    void vai('nome')
  }
  return (
    <section aria-label="Lancia una sfida" className="overflow-hidden rounded-(--radius-scheda) border border-line bg-white">
      <div className="grid items-center gap-x-8 gap-y-5 bg-(--t-notte) p-5 sm:grid-cols-[auto_minmax(0,1fr)] sm:p-7">
        <span className="flex items-center max-sm:justify-center" aria-hidden>
          <Ritratto nome={conto?.nome ?? null} className="h-[92px] w-[92px] sm:h-[116px] sm:w-[116px]" />
          <Ritratto nome={null} className="-ml-5 h-[92px] w-[92px] sm:h-[116px] sm:w-[116px]" />
        </span>
        <div>
          <h2 className={h2}>Contro chi capita</h2>
          <p className="mt-1 max-w-[46ch] text-[16.5px] leading-relaxed">Entri nella sfida di chi sta aspettando. Se non aspetta nessuno, giochi tu per primo.</p>
          <button type="button" onClick={() => vai('caso')} disabled={!!occupato} className="btn btn-ink mt-4 !px-6 !py-3 text-lg">
            {occupato === 'caso' ? <Loader2 size={19} className="animate-spin" aria-hidden /> : <Swords size={19} aria-hidden />} Trova un avversario
          </button>
        </div>
      </div>
      <div className="p-5 sm:p-7">
        <h2 className={h2}>Contro qualcuno che conosci</h2>
        <fieldset className="mt-3">
          <legend className="text-[16px]">Su quali argomenti</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {[{ id: '', nome: 'Tutto il programma' }, ...aree].map((a) => (
              <button key={a.id} type="button" aria-pressed={area === a.id} onClick={() => setArea(a.id)} className="chip min-h-11 !px-3.5 text-[15.5px]">{a.nome}</button>
            ))}
          </div>
        </fieldset>
        <div className="mt-5 grid grid-cols-1 gap-x-8 gap-y-5 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
          <form onSubmit={perNome}>
            <label htmlFor={idNome} className="block text-[16px] font-semibold">Il suo nome nell’app</label>
            <span className="mt-1.5 flex gap-2.5">
              <input id={idNome} value={nome} onChange={(e) => setNome(e.target.value)} maxLength={24} autoCapitalize="none" autoCorrect="off" autoComplete="off" spellCheck={false} placeholder="per esempio gauss_77" className="field min-w-0 flex-1 !py-2.5" />
              <button type="submit" disabled={!!occupato || !nome.trim()} className="btn btn-ink">
                {occupato === 'nome' ? <Loader2 size={18} className="animate-spin" aria-hidden /> : <UserSearch size={18} aria-hidden />} Sfida
              </button>
            </span>
          </form>
          <div>
            <p className="text-[16px] font-semibold">Oppure con un link</p>
            <button type="button" onClick={() => vai('link')} disabled={!!occupato} className="btn mt-1.5 !py-2.5">
              {occupato === 'link' ? <Loader2 size={18} className="animate-spin" aria-hidden /> : <Link2 size={18} aria-hidden />} Crea il link
            </button>
          </div>
        </div>
        <p role="alert" className="mt-4 min-h-6 text-[16px] font-semibold text-red empty:hidden">{errore}</p>
      </div>
    </section>
  )
}

/* ---------------------------------------------------------- le mie sfide */
const verso = (s: Riassunto) => (s.corso === corso.scheda.id ? `/sfide/${s.id}` : null)
function Vai({ s, children, className }: { s: Riassunto; children: ReactNode; className: string }) {
  const qui = verso(s)
  // un altro corso si apre dal suo indirizzo intero
  return qui ? <Link to={qui} className={className}>{children}</Link> : <a href={`#/${s.corso}/sfide/${s.id}`} className={className}>{children}</a>
}
const ESITI = { vinta: 'Vinta', persa: 'Persa', pari: 'Pari' }
const dove = (s: Riassunto) => (s.corso === corso.scheda.id ? argomento(s.capitoli) : schedaDi(s.corso)?.breve ?? s.corso)

function Riga({ s }: { s: Riassunto }) {
  const nome = s.altro ?? (s.stato === 'aperta' ? (s.modo === 'link' ? 'Chi apre il link' : 'Chi arriva') : 'nessuno')
  const mia = s.stato === 'aperta' && !s.finito
  const sotto = mia
    ? `${s.suo_finito ? 'Ha già giocato, ' : ''}${s.suo_finito ? 'hai' : 'Hai'} ancora ${resta(s.scade)}`
    : s.stato === 'aperta' ? `Hai fatto ${s.miei} punti, ${s.suo_iniziato ? 'sta giocando adesso' : `ha ancora ${resta(s.scade)}`}` : s.stato === 'scaduta' ? 'Scaduta senza un risultato' : <><span className="sm:hidden">{ESITI[s.esito ?? 'pari']}, </span>{s.miei} a {s.suoi}</>
  return (
    <li className="flex items-center gap-x-3.5 border-b border-line py-3.5 last:border-0 sm:gap-x-4">
      <Ritratto nome={s.altro} className="h-12 w-12" />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[17px] font-semibold">{nome}</span>
        <span className="block text-[15.5px] text-ink-soft">{sotto}</span>
        <span className="block text-[15px] text-lead">{dove(s)}</span>
      </span>
      {s.stato === 'finita' && s.esito && <span className={`rounded-full px-3 py-1 text-[15px] font-semibold max-sm:hidden ${s.esito === 'vinta' ? 'bg-green-soft' : s.esito === 'pari' ? 'bg-yellow-soft' : 'bg-paper-deep'}`}>{ESITI[s.esito]}</span>}
      <Vai s={s} className={`btn ${mia ? 'btn-ink' : ''}`}>{mia ? (s.iniziato ? 'Riprendi' : 'Gioca') : 'Guarda'}</Vai>
    </li>
  )
}
function Elenco({ titolo, righe, id }: { titolo: string; righe: Riassunto[]; id: string }) {
  const [tutte, setTutte] = useState(false)
  if (!righe.length) return null
  return (
    <section className="mt-9" aria-labelledby={id}>
      <h2 id={id} className={h2}>{titolo}</h2>
      <ul className="mt-2">{(tutte ? righe : righe.slice(0, 6)).map((s) => <Riga key={s.id} s={s} />)}</ul>
      {righe.length > 6 && !tutte && <button type="button" onClick={() => setTutte(true)} className="btn mt-2">Mostra le altre {righe.length - 6}</button>}
    </section>
  )
}

/* ------------------------------------------------- punti e classifica */
function Interruttore({ su, cambia, children, occupato }: { su: boolean; cambia: () => void; children: ReactNode; occupato: boolean }) {
  return (
    <button type="button" role="switch" aria-checked={su} onClick={cambia} disabled={occupato} className="flex min-h-12 w-full items-center gap-3 py-1.5 text-left text-[16px] leading-snug">
      <span className={`relative h-7 w-12 shrink-0 rounded-full border-[1.5px] transition-colors ${su ? 'border-pine bg-pine' : 'border-edge bg-white'}`} aria-hidden>
        <span className={`absolute top-[2px] h-5 w-5 rounded-full transition-[left] ${su ? 'left-[23px] bg-white' : 'left-[2px] bg-edge'}`} />
      </span>
      {children}
    </button>
  )
}

function Punti({ mie }: { mie: Mie }) {
  const [c, setC] = useState<Classifica | null>(null)
  const [occupato, setOccupato] = useState(false)
  const p = mie.punti[corso.scheda.id]
  const giocate = p?.giocate ?? 0
  useEffect(() => {
    let vivo = true
    rete.classifica(corso.scheda.id).then((x) => vivo && setC(x)).catch(() => {})
    return () => {
      vivo = false
    }
  }, [mie.in_classifica, giocate])
  const cambia = async (classifica: boolean, inviti: boolean) => {
    setOccupato(true)
    await rete.preferenze(classifica, inviti).then(() => aggiornaMie()).catch(() => {})
    setOccupato(false)
  }
  return (
    <aside className="paper h-fit p-5 sm:p-6" aria-label="Punti e classifica">
      <h2 className={h2}>I tuoi punti</h2>
      <p className="mt-2 font-display text-[52px] font-semibold leading-none tabular-nums">{p?.punti ?? 1000}</p>
      <p className="mt-2 text-[16px] leading-relaxed text-ink-soft">
        {giocate ? `${giocate} ${giocate === 1 ? 'sfida giocata' : 'sfide giocate'}, ${p!.vinte} ${p!.vinte === 1 ? 'vinta' : 'vinte'}${p!.pari ? ` e ${p!.pari} pari` : ''}. ` : 'Si parte da 1000. '}
        Battere chi ne ha più di te vale di più.
      </p>
      <h3 className="mt-6 flex items-center gap-2 font-display text-[20px] font-semibold"><Trophy size={20} aria-hidden /> Classifica</h3>
      {c && c.primi.length > 0 ? (
        <ol className="mt-2">
          {c.primi.slice(0, 10).map((r, i) => (
            <li key={r.nome} className={`flex items-center gap-2.5 rounded-lg px-1.5 py-1.5 text-[16px] ${r.io ? 'bg-yellow-soft font-semibold' : ''}`}>
              <span className="w-6 text-right tabular-nums text-ink-soft">{i + 1}</span>
              <Ritratto nome={r.nome} className="h-8 w-8" />
              <span className="min-w-0 flex-1 truncate">{r.nome}</span>
              <span className="tabular-nums">{r.punti}</span>
            </li>
          ))}
        </ol>
      ) : <p className="mt-1.5 text-[16px] text-ink-soft">{c ? 'Per ora non c’è nessuno.' : 'La sto cercando.'}</p>}
      {c && mie.in_classifica && giocate > 0 && c.posto > 10 && <p className="mt-2 text-[16px]">Tu sei al posto {c.posto}.</p>}
      <div className="mt-4 border-t border-line pt-2">
        <Interruttore su={mie.in_classifica} occupato={occupato} cambia={() => cambia(!mie.in_classifica, mie.riceve_inviti)}>Mostra il mio nome in classifica</Interruttore>
        <Interruttore su={mie.riceve_inviti} occupato={occupato} cambia={() => cambia(mie.in_classifica, !mie.riceve_inviti)}>Chi conosce il mio nome può sfidarmi</Interruttore>
      </div>
    </aside>
  )
}

export function Bacheca() {
  useAggiornaMie(15000)
  const { dati, errore } = useMie()
  useEffect(() => {
    if (dati) segnaViste()
  }, [dati])
  const manca = !dati && spento(errore)
  const s = dati?.sfide ?? []
  const [mie, sue, fatte] = [s.filter((x) => x.stato === 'aperta' && !x.finito), s.filter((x) => x.stato === 'aperta' && x.finito), s.filter((x) => x.stato !== 'aperta')]
  return (
    <div>
      <h1 className="font-display text-[clamp(2rem,6.4vw,3.2rem)] font-semibold leading-[1.08]">Sfide online</h1>
      <p className="mt-2 max-w-[60ch] text-[17.5px] leading-relaxed text-ink-soft">Sette domande, le stesse per tutti e due. Potete giocare insieme o in momenti diversi, entro 48 ore.</p>
      {manca ? (
        <div className="paper mt-7 max-w-2xl p-6">
          <h2 className={h2}>Le sfide online non sono ancora attive</h2>
          <p className="mt-2 text-[16.5px] leading-relaxed">Intanto si può giocare in due sullo stesso schermo, una metà per uno.</p>
          <Link to="/arena/duello" className="btn btn-ink mt-4"><Users size={18} aria-hidden /> Apri Testa a testa</Link>
        </div>
      ) : (
        <div className="mt-7 grid grid-cols-1 gap-x-9 gap-y-9 xl:grid-cols-[minmax(0,1fr)_340px]">
          <div className="min-w-0">
            <Lancia />
            {!dati && (errore ? <p role="alert" className="mt-6 text-[16.5px] font-semibold">{frase(errore)} <button type="button" onClick={() => void aggiornaMie()} className="link">Riprova</button></p> : <p className="mt-6 text-[16.5px] text-ink-soft">Cerco le tue sfide.</p>)}
            <Elenco id="tocca" titolo="Tocca a te" righe={mie} />
            <Elenco id="attesa" titolo="Tocca all’altro" righe={sue} />
            <Elenco id="finite" titolo="Ultime partite" righe={fatte} />
            {dati && !s.length && <p className="mt-7 text-[16.5px] leading-relaxed text-ink-soft">Qui compariranno le tue partite. Se siete nella stessa stanza c’è anche <Link to="/arena/duello" className="link">Testa a testa</Link>, in due sullo stesso schermo.</p>}
          </div>
          {dati && <Punti mie={dati} />}
        </div>
      )}
    </div>
  )
}

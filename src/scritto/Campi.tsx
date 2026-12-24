import { ConNome } from '../components/Tex'
import { Check, X } from 'lucide-react'
import { Fragment, useRef } from 'react'
import { Md, inline } from '../components/Md'
import { M } from '../components/Tex'
import { AlberoVivo } from './AlberoVivo'
import { norma, uguali, vuota } from './correggi'
import type { Esito, Nodo, Passo, Risposta } from './tipi'

interface Props<K extends Passo['k'] = Passo['k']> {
  p: Extract<Passo, { k: K }>
  r: Risposta
  cambia: (r: Risposta) => void
  fermo?: boolean
  esito?: Esito // se c'è, si vede che cosa è giusto e che cosa no
  mostra?: boolean // scrive le risposte giuste
}
/** Una risposta data dall'app, dove chi studia non aveva scritto niente. */
const DATA = 'bg-yellow-soft'

const segno = (ok: boolean) => (ok ? <Check size={16} strokeWidth={3.2} className="shrink-0 text-pine" aria-label="giusto" /> : <X size={16} strokeWidth={3.2} className="shrink-0 text-red" aria-label="sbagliato" />)

function Scelta({ p, r, cambia, fermo, esito, mostra }: Props<'scelta'> | Props<'molte'>) {
  const tante = p.k === 'molte'
  const scelte = tante ? ((Array.isArray(r) ? r : []) as string[]) : [String(r ?? '')]
  const tocca = (i: number) => {
    if (!tante) return cambia(String(i))
    cambia(scelte.includes(String(i)) ? scelte.filter((x) => x !== String(i)) : [...scelte, String(i)])
  }
  return (
    <div className="grid gap-2.5" role={tante ? 'group' : 'radiogroup'} aria-label="Risposte">
      {p.opz.map((o, i) => {
        const presa = scelte.includes(String(i))
        const giusta = p.k === 'molte' ? p.ok.includes(i) : p.ok === i
        const tinta = mostra && giusta ? '!bg-green-soft' : esito && presa && !giusta ? '!bg-red-soft' : presa ? '!bg-yellow-soft !border-ink' : ''
        return (
          <button key={i} type="button" role={tante ? 'checkbox' : 'radio'} aria-checked={presa} disabled={fermo} onClick={() => tocca(i)} className={`btn min-h-12 !justify-start !whitespace-normal !px-3.5 !py-2.5 text-left text-[16.5px] !font-medium disabled:!opacity-100 ${tinta} ${fermo && !presa && !(mostra && giusta) ? '!opacity-60' : ''}`}>
            <span className={`grid h-6 w-6 shrink-0 place-items-center border-[1.5px] border-edge bg-white text-[13px] font-semibold ${tante ? 'rounded-md' : 'rounded-full'}`} aria-hidden>
              {mostra && giusta ? <Check size={15} strokeWidth={3.4} /> : esito && presa && !giusta ? <X size={15} strokeWidth={3.4} /> : presa ? <span className={`h-3 w-3 bg-ink ${tante ? 'rounded-[3px]' : 'rounded-full'}`} /> : null}
            </span>
            <ConNome s={o}>
              <span className="min-w-0">{inline(o)}</span>
            </ConNome>
          </button>
        )
      })}
    </div>
  )
}

/** Una voce di menu come «n log n» si legge meglio composta, le parole restano parole. */
const voce = (x: string) => (/^[a-z]($|[ ²³⁴√·])/.test(x) && !/[a-z]{2}/.test(x.replace(/log/g, '')) ? <M>{tex(x)}</M> : inline(x))

/** Una tabella in cui si scrive. Con le frecce ci si sposta da una cella all'altra. */
function Celle({ p, r, cambia, fermo, esito, mostra }: Props<'celle'>) {
  const m = (Array.isArray(r) ? r : []) as string[][]
  const griglia = useRef<HTMLDivElement>(null)
  const ultima = useRef<[number, number]>([0, 0])
  const n = Math.max(...p.righe.map((x) => x.ok.length))
  const metti = (i: number, j: number, v: string) => cambia(p.righe.map((riga, a) => riga.ok.map((_, b) => (a === i && b === j ? v : (m[a]?.[b] ?? '')))))
  const vai = (i: number, j: number) => {
    const c = griglia.current?.querySelector<HTMLElement>(`[data-c="${i},${j}"]`)
    c?.focus()
    if (c instanceof HTMLInputElement) c.select()
    return !!c
  }
  const sposta = (e: React.KeyboardEvent<HTMLElement>, i: number, j: number) => {
    const [di, dj] = { ArrowUp: [-1, 0], ArrowDown: [1, 0], Enter: [0, 1], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[e.key] ?? [0, 0]
    if (!di && !dj) return
    const c = e.currentTarget
    // a sinistra e a destra solo quando il cursore è già al bordo del testo
    if (c instanceof HTMLInputElement && ((e.key === 'ArrowLeft' && c.selectionStart !== 0) || (e.key === 'ArrowRight' && c.selectionEnd !== c.value.length))) return
    e.preventDefault()
    for (let k = 1; k <= n; k++) if (vai(i + di * k, j + dj * k)) return
    if (e.key === 'Enter') for (let k = 0; k < n; k++) if (vai(i + 1, k)) return
  }
  // le celle si stringono fin dove serve, così sul telefono si vede tutta la riga
  const largo = Math.max(1, ...p.righe.flatMap((x) => x.ok.map((v) => v.length + (/.∞/.test(v) ? 1 : 0))))
  const testata = p.righe.some((x) => x.nome) ? Math.max(p.angolo?.length ?? 0, ...p.righe.map((x) => x.nome.replace(/[$\\{}]/g, '').length)) : 0
  const stile = p.opz ? { minWidth: '7rem' } : { width: `clamp(${Math.max(2.05, largo * 0.55 + 0.95)}rem, calc((100cqw - ${testata ? testata * 0.52 + 0.8 : 0}rem) / ${n} - 6px), ${Math.max(2.75, largo * 0.62 + 1.5)}rem)` }
  const cella = (i: number, j: number) => {
    const riga = p.righe[i]
    const ok = riga.ok[j]
    if (riga.dati?.[j]) return <span className="grid h-11 place-items-center rounded-md border border-line bg-paper px-0.5 text-ink-soft" style={stile}>{inline(ok)}</span>
    const s = (esito?.segni as (boolean | null)[][] | undefined)?.[i]?.[j]
    const v = m[i]?.[j] ?? ''
    const nome = `${riga.nome || 'riga'}, ${p.colonne?.[j] ?? `posizione ${j + 1}`}`
    if (mostra && s === false && !norma(v)) return <span className={`grid h-11 min-w-min place-items-center rounded-md border-[1.5px] border-edge px-0.5 font-semibold ${DATA}`} style={stile} aria-label={`${nome}, la risposta è ${ok}`}>{voce(ok)}</span>
    const tinta = s === true ? 'bg-green-soft' : s === false ? 'bg-red-soft' : 'bg-white'
    return (
      <>
        {p.opz ? (
          <select data-c={`${i},${j}`} aria-label={nome} disabled={fermo} value={v} onChange={(e) => metti(i, j, e.target.value)} className={`h-11 min-w-28 rounded-md border-[1.5px] border-edge px-2 text-[16px] disabled:opacity-100 ${tinta}`}>
            <option value="">scegli</option>
            {p.opz.map((o) => <option key={o} value={o}>{o}</option>)}
          </select>
        ) : (
          <input data-c={`${i},${j}`} aria-label={nome} readOnly={fermo} value={v} inputMode={p.tasti ? 'text' : 'decimal'} autoCapitalize="off" autoComplete="off" spellCheck={false} onFocus={() => (ultima.current = [i, j])} onChange={(e) => metti(i, j, e.target.value.slice(0, 12))} onKeyDown={(e) => sposta(e, i, j)} className={`h-11 rounded-md border-[1.5px] border-edge px-1 text-center text-[16px] font-medium outline-none focus:border-pine focus:ring-3 focus:ring-pine/25 ${tinta}`} style={stile} />
        )}
        {mostra && s === false && <span className="mt-0.5 block text-center text-[14px] font-semibold text-pine">{ok === '' ? 'vuota' : voce(ok)}</span>}
      </>
    )
  }
  return (
    <div ref={griglia} className="@container">
      {p.righe.length === 1 && !p.righe[0].nome ? (
        // un array sta su più righe quando lo schermo è stretto
        <div className="flex flex-wrap gap-x-1.5 gap-y-2.5 text-[16px] tabular-nums">
          {p.righe[0].ok.map((_, j) => (
            <div key={j} className="grid justify-items-center gap-0.5">
              {p.colonne && <span className="text-[14.5px] font-semibold text-ink-soft" aria-hidden>{inline(p.colonne[j])}</span>}
              {cella(0, j)}
            </div>
          ))}
        </div>
      ) : (
        <div className="overflow-x-auto pb-1">
          <table className="border-separate border-spacing-x-1 border-spacing-y-1 text-[16px] tabular-nums">
            {p.colonne && (
              <thead>
                <tr>
                  {p.righe.some((x) => x.nome) && <th className="px-1 text-left text-[14.5px] font-medium text-ink-soft">{p.angolo && inline(p.angolo)}</th>}
                  {p.colonne.map((c, j) => <th key={j} scope="col" className="px-1 pb-0.5 text-center text-[15px] font-semibold text-ink-soft">{inline(c)}</th>)}
                </tr>
              </thead>
            )}
            <tbody>
              {p.righe.map((riga, i) => (
                <tr key={i}>
                  {p.righe.some((x) => x.nome) && <th scope="row" className={`sticky left-0 z-10 bg-white py-1 pr-2 text-left text-[15px] font-semibold ${riga.nome.length > 14 ? 'min-w-[7.5rem] sm:min-w-[11rem]' : 'whitespace-nowrap'}`}>{inline(riga.nome)}</th>}
                  {riga.ok.map((_, j) => <td key={j} className="p-0 align-top">{cella(i, j)}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {!fermo && p.tasti && (
        <div className="mt-1.5 flex flex-wrap items-center gap-2">
          {p.tasti.map((t) => (
            <button key={t} type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => { const [i, j] = ultima.current; metti(i, j, t); vai(i, j) }} className="btn min-w-11" aria-label={`Scrivi ${t} nella cella`}>{t}</button>
          ))}
          <span className="text-[14.5px] text-ink-soft">{p.tasti.length === 1 ? 'Il tasto scrive' : 'I tasti scrivono'} nella cella in cui sei.</span>
        </div>
      )}
    </div>
  )
}

/** Tabella con concatenamento: ogni casella ha la sua lista, dalla testa alla fine. */
function Liste({ p, r, cambia, fermo, esito, mostra }: Props<'liste'>) {
  const m = (Array.isArray(r) ? r : []) as string[]
  return (
    <ol className="grid grid-cols-2 gap-x-4 gap-y-1.5 sm:grid-cols-3">
      {p.ok.map((ok, i) => {
        const s = (esito?.segni as boolean[] | undefined)?.[i]
        const scritto = !!m[i]?.trim() || ok.length > 0
        const data = !!mostra && s === false && !m[i]?.trim()
        return (
          <li key={i} className="flex items-start gap-2">
            <label htmlFor={`lista-${i}`} className="mt-2.5 w-6 shrink-0 text-right text-[15.5px] font-semibold tabular-nums text-ink-soft">{i}</label>
            <span className="min-w-0 flex-1">
              <input id={`lista-${i}`} aria-label={`Lista della casella ${i}`} readOnly={fermo} value={data ? ok.join(', ') : (m[i] ?? '')} inputMode="text" autoComplete="off" onChange={(e) => cambia(p.ok.map((_, j) => (j === i ? e.target.value.slice(0, 30) : (m[j] ?? ''))))} className={`h-11 w-full rounded-md border-[1.5px] border-edge px-2.5 text-[16px] font-medium outline-none focus:border-pine focus:ring-3 focus:ring-pine/25 ${data ? DATA : s === false ? 'bg-red-soft' : s && scritto ? 'bg-green-soft' : 'bg-white'}`} />
              {mostra && s === false && !data && <span className="mt-0.5 block text-[14.5px] font-semibold text-pine">{ok.length ? ok.join(', ') : 'vuota'}</span>}
            </span>
          </li>
        )
      })}
    </ol>
  )
}

/** Pseudocodice con dei buchi. Le alternative sono quelle in cui si sbaglia davvero. */
function Buchi({ p, r, cambia, fermo, esito, mostra }: Props<'codice'>) {
  const a = (Array.isArray(r) ? r : []) as string[]
  const segni = esito?.segni as boolean[] | undefined
  return (
    <ol className="rounded-(--radius-scheda) border-[1.5px] border-line bg-white @container py-3 pr-2 font-mono text-[14.5px] leading-7" aria-label="Pseudocodice da completare">
      {p.righe.map((riga, i) => {
        const [testo, rientro] = rientri(riga)
        return (
          <li key={i} style={rientro} className="ml-3 py-[3px]">
            {testo.split(/(\[\[\d+\]\])/).map((x, j) => {
              const b = /^\[\[(\d+)\]\]$/.exec(x)
              if (!b) return <Riga key={j} t={x} />
              const n = Number(b[1])
              const s = segni?.[n]
              const { opz, ok } = p.buchi[n]
              const data = !!mostra && s === false && !a[n]
              return (
                <Fragment key={j}>
                  <select aria-label={`Buco ${n + 1}, riga ${i + 1}`} disabled={fermo} value={data ? ok : (a[n] ?? '')} onChange={(e) => cambia(p.buchi.map((_, k) => (k === n ? e.target.value : (a[k] ?? ''))))} className={`h-10 max-w-full rounded-md border-[1.5px] px-1.5 align-middle text-[14.5px] font-semibold disabled:opacity-100 ${data ? `border-edge ${DATA}` : s === false ? 'border-red bg-red-soft' : s ? 'border-pine bg-green-soft' : a[n] ? 'border-ink bg-yellow-soft' : 'border-dashed border-ink bg-yellow-soft'}`}>
                    <option value="">scegli</option>
                    {opz.map((o, k) => <option key={k} value={k}>{o}</option>)}
                  </select>
                  {a[n] && !fermo && opz[Number(a[n])].length > 20 && <span className="mb-1 block text-[13.5px] leading-5 text-ink-soft @md:hidden" style={{ textIndent: 0 }}>{opz[Number(a[n])]}</span>}
                  {mostra && s === false && !data && <span className="ml-1 rounded bg-green-soft px-1.5 font-semibold text-pine">{opz[ok]}</span>}
                </Fragment>
              )
            })}
          </li>
        )
      })}
    </ol>
  )
}
/** Il rientro di una riga. Se è troppo lunga va a capo restando allineata a sé stessa. */
const rientri = (riga: string): [string, React.CSSProperties] => {
  const n = /^ */.exec(riga)![0].length
  return [riga.slice(n), { paddingLeft: `${n + 2}ch`, textIndent: '-2ch' }]
}
const CHIAVI = /\b(function|if|then|else|for each|for|while|do|return|repeat|until|and|or|not|in|to)\b/g
/** Una riga di pseudocodice, con le parole chiave più marcate e i commenti più chiari. */
export function Riga({ t }: { t: string }) {
  const [codice, nota] = t.split('▷')
  const out: React.ReactNode[] = []
  let da = 0
  for (const m of codice.matchAll(CHIAVI)) {
    out.push(codice.slice(da, m.index), <b key={m.index}>{m[0]}</b>)
    da = m.index + m[0].length
  }
  out.push(codice.slice(da))
  return <span className="whitespace-pre-wrap [overflow-wrap:anywhere]">{out}{nota !== undefined && <span className="text-ink-soft">▷{nota}</span>}</span>
}
export function Listato({ righe }: { righe: string[] }) {
  let n = 0
  return (
    <ol className="rounded-(--radius-scheda) border-[1.5px] border-line bg-white py-3 pr-3 font-mono text-[14.5px] leading-7" aria-label="Pseudocodice">
      {righe.map((r, i) => {
        const [testo, rientro] = rientri(r)
        return (
          <li key={i} className="flex">
            <span className="w-9 shrink-0 select-none pr-2 text-right text-lead" aria-hidden>{testo ? ++n : ''}</span>
            <span className="min-w-0 flex-1" style={rientro}><Riga t={testo || ' '} /></span>
          </li>
        )
      })}
    </ol>
  )
}

/** T(n) = a T(n/b) + f(n), con i tre pezzi da scegliere. */
function Ricorrenza({ p, r, cambia, fermo, esito, mostra }: Props<'ricorrenza'>) {
  const a = (Array.isArray(r) ? r : []) as string[]
  const segni = esito?.segni as boolean[] | undefined
  const metti = (i: number, v: string) => cambia([0, 1, 2].map((k) => (k === i ? v : (a[k] ?? ''))))
  const niente = !!mostra && !a.some(Boolean)
  const campo = (i: number, nome: string, opz: string[]) => (
    <select aria-label={nome} disabled={fermo} value={niente ? p.ok[i] : (a[i] ?? '')} onChange={(e) => metti(i, e.target.value)} className={`h-11 rounded-md border-[1.5px] px-1.5 text-[18px] font-semibold disabled:opacity-100 ${niente ? `border-edge ${DATA}` : segni?.[i] === false ? 'border-red bg-red-soft' : segni?.[i] ? 'border-pine bg-green-soft' : 'border-edge bg-white'}`} style={{ fontFamily: 'var(--font-read)' }}>
      <option value="">?</option>
      {opz.map((o) => <option key={o} value={o}>{o}</option>)}
    </select>
  )
  const pezzo = 'inline-flex items-center gap-1.5 whitespace-nowrap'
  return (
    <div>
      <div className="flex flex-wrap items-center gap-x-1.5 gap-y-2.5 text-[19px]">
        <span className={pezzo}><M>{`${p.nome}(n) =`}</M>{campo(0, 'Quante chiamate ricorsive', ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'])}</span>
        <span className={pezzo}><M>{`\\cdot\\, ${p.nome}(`}</M>{campo(1, 'Dimensione passata alla chiamata', p.argomenti)}<M>)</M></span>
        <span className={pezzo}><M>{'+ \\;\\Theta('}</M>{campo(2, 'Costo di tutto il resto', p.resti)}<M>)</M></span>
      </div>
      {mostra && !niente && segni?.some((x) => !x) && <p className="mt-2.5 text-[16px] font-semibold text-pine">Giusta così <M>{`${p.nome}(n) = ${p.ok[0] === '1' ? '' : p.ok[0]}\\,${p.nome}(${tex(p.ok[1])}) + \\Theta(${tex(p.ok[2])})`}</M></p>}
    </div>
  )
}
/** Le voci dei menu a tendina sono testo semplice, qui diventano formule. */
export const tex = (s: string) =>
  s.replace('log²', '\\log^2').replace('log³', '\\log^3').replace(/(?<!\\)\blog\b/g, '\\log').replace(/√(\w+)/g, '\\sqrt{$1}').replace('²', '^2').replace('³', '^3').replace('⁴', '^4').replace(/−/g, '-').replace('2ⁿ', '2^n').replace('·', '\\cdot ')

export function CampoPasso(x: Props) {
  const { p, r, cambia, fermo, esito, mostra } = x
  switch (p.k) {
    case 'scelta':
    case 'molte':
      return <Scelta {...(x as Props<'scelta'>)} />
    case 'numero':
    case 'fila': {
      const giusta = p.k === 'numero' ? (p.ok === Infinity ? '∞' : String(p.ok).replace('-', '−').replace('.', ',')) : p.ok.join(', ')
      const data = !!mostra && vuota(p, r)
      return (
        <div>
          <span className="flex max-w-md items-center gap-2.5">
            <input aria-label="Risposta" readOnly={fermo} value={data ? giusta : String(r ?? '')} onChange={(e) => cambia(e.target.value.slice(0, 90))} inputMode={p.k === 'numero' ? 'decimal' : 'text'} autoComplete="off" autoCapitalize="off" placeholder={p.k === 'fila' ? (p.segnaposto ?? 'separati da una virgola') : ''} className={`field h-12 min-w-0 text-[17px] font-medium ${p.k === 'numero' ? 'w-32' : 'flex-1'} ${data ? '!bg-yellow-soft' : esito ? (esito.quota === 1 ? '!bg-green-soft' : '!bg-red-soft') : ''}`} />
            {esito && !data && segno(esito.quota === 1)}
          </span>
          {mostra && !data && esito?.quota !== 1 && <p className="mt-1.5 text-[16px] font-semibold text-pine">{inline(giusta)}</p>}
        </div>
      )
    }
    case 'celle':
      return <Celle {...(x as Props<'celle'>)} />
    case 'liste':
      return <Liste {...(x as Props<'liste'>)} />
    case 'codice':
      return <Buchi {...(x as Props<'codice'>)} />
    case 'ricorrenza':
      return <Ricorrenza {...(x as Props<'ricorrenza'>)} />
    case 'albero': {
      const suo = r === undefined || r === null ? p.parti : (r as Nodo)
      const giusto = esito?.quota === 1
      // chi ha chiesto di vedere la soluzione senza toccare niente vede solo quella
      const solo = !!mostra && !giusto && (!suo || uguali(suo, p.parti))
      return (
        <div>
          {!solo && <AlberoVivo valore={suo} chiavi={p.chiavi} parti={p.parti} inOrdine={p.inOrdine} ruota={p.ruota} fermo={fermo} cambia={(n) => cambia(n ?? null)} />}
          {esito && !solo && <p className="mt-2 flex items-center gap-1.5 text-[16px] font-semibold">{segno(giusto)} {giusto ? 'Albero giusto' : 'Non è ancora questo'}</p>}
          {mostra && !giusto && (
            <div className={solo ? '' : 'mt-3'}>
              {!solo && <p className="mb-1.5 text-[16px] font-semibold text-pine">Quello giusto</p>}
              <AlberoVivo valore={p.ok} chiavi={[]} fermo cambia={() => {}} />
            </div>
          )}
        </div>
      )
    }
  }
}
export const Testo = ({ t, className = '' }: { t: string; className?: string }) => <Md text={t} className={`text-[17px] leading-relaxed [&>*:first-child]:!mt-0 [&>*:last-child]:!mb-0 ${className}`} />

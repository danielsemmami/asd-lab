import { ImageUp, RotateCcw } from 'lucide-react'
import { useId, useMemo, useRef, useState, type ReactNode } from 'react'
import { inline } from '../../../components/Md'
import { ConNome, M } from '../../../components/Tex'
import { provaFormula, type Formula, type Var } from '../num/espressione'
import type { Mat } from '../num/matrici'
import { QUADRI, quadro } from '../num/quadri'

/* Pezzi comuni ai laboratori: il banco, il campo per scrivere una funzione, la scelta dell'immagine. */

/** Disegno e commento a sinistra, comandi a destra. Sul telefono il commento sta fra i due, con lo spazio già pronto perché i cursori non si spostino sotto il dito. */
export function Banco({ disegno, comandi, dice, sotto }: { disegno: ReactNode; comandi: ReactNode; dice?: string; sotto?: ReactNode }) {
  return (
    <div className="grid overflow-hidden rounded-(--radius-scheda) border-[1.5px] border-line bg-white lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] lg:grid-rows-[1fr_auto_auto]">
      <div className="min-w-0 p-3 sm:p-5">{disegno}</div>
      {dice && (
        <p aria-live="polite" className="border-t border-line px-4 py-3.5 text-[17px] font-medium leading-snug max-lg:min-h-[6.3rem] sm:px-6 lg:col-start-1 lg:min-h-[4.9rem]" style={{ background: 'var(--accent-soft)' }}>
          {inline(dice)}
        </p>
      )}
      <div className="flex min-w-0 flex-col gap-5 border-line p-4 [&>*]:flex-none max-lg:border-t sm:p-6 lg:col-start-2 lg:row-span-3 lg:row-start-1 lg:border-l">{comandi}</div>
      {sotto && <div className="min-w-0 border-t border-line p-4 sm:p-5 lg:col-start-1">{sotto}</div>}
    </div>
  )
}

export function Voce({ titolo, children }: { titolo: string; children: ReactNode }) {
  return (
    <div>
      <h3 className="mb-2 font-display text-[1.12rem] font-semibold">{titolo}</h3>
      {children}
    </div>
  )
}

/** Un valore con il suo nome, in una tabella di due colonne. */
export function Valori({ righe }: { righe: [string, string, string?][] }) {
  return (
    <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-1.5 text-[16.5px]">
      {righe.map(([k, v, nota]) => (
        <div key={k} className="contents">
          <dt className="text-ink-soft">{inline(k)}</dt>
          <dd className="min-w-0 text-right font-semibold tabular-nums">
            {inline(v)}
            {nota && <span className="block text-[14px] font-normal text-lead">{inline(nota)}</span>}
          </dd>
        </div>
      ))}
    </dl>
  )
}

/** Campo in cui si scrive una funzione. Finché la formula non si legge resta in uso l'ultima buona. */
export function useFunzione(inizio: string, vars: Var[] = ['x']) {
  const [testo, setTesto] = useState(inizio)
  const buona = useRef<Formula | null>(null)
  const { ok, errore } = useMemo(() => provaFormula(testo, vars), [testo, vars.join()]) // eslint-disable-line react-hooks/exhaustive-deps
  if (ok) buona.current = ok
  return { testo, setTesto, errore, f: buona.current ?? provaFormula(inizio, vars).ok! }
}
export function CampoFunzione({ nome, stato, esempi, onScelta }: { nome: string; stato: ReturnType<typeof useFunzione>; esempi?: { s: string; nota?: string }[]; onScelta?: (s: string) => void }) {
  const id = useId()
  return (
    <div>
      <label htmlFor={id} className="flex items-baseline gap-2 text-[16px] font-semibold">
        <ConNome s={`$${nome}$`}>
          <M>{nome}</M>
        </ConNome>
      </label>
      <input id={id} value={stato.testo} onChange={(e) => stato.setTesto(e.target.value)} maxLength={120} autoCapitalize="off" autoCorrect="off" spellCheck={false} aria-invalid={!!stato.errore} aria-describedby={`${id}-e`} className={`field mt-1 w-full text-[17px] ${stato.errore ? '!border-red' : ''}`} style={{ fontFamily: 'var(--font-mono)' }} />
      <p id={`${id}-e`} aria-live="polite" className={`mt-1.5 min-h-[1.6em] text-[15.5px] ${stato.errore ? 'font-medium text-red' : ''}`}>
        {stato.errore ?? <M>{stato.f.tex}</M>}
      </p>
      {esempi && (
        <div className="mt-1 flex flex-wrap gap-2" role="group" aria-label="Esempi">
          {esempi.map((e) => (
            <button
              key={e.s}
              type="button"
              onClick={() => {
                stato.setTesto(e.s)
                onScelta?.(e.s)
              }}
              aria-pressed={stato.testo === e.s}
              className="chip !px-3 !py-1.5 text-[15px]"
            >
              <ConNome s={`$${provaFormula(e.s, ['x', 'y', 't']).ok!.tex}$`}>
                <M>{provaFormula(e.s, ['x', 'y', 't']).ok!.tex}</M>
              </ConNome>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

/** Riduce una foto a una matrice di grigi, tutto nel telefono di chi la sceglie. */
async function inGrigi(file: File, n: number): Promise<Mat> {
  const b = await createImageBitmap(file)
  const lato = Math.min(b.width, b.height)
  const c = document.createElement('canvas')
  c.width = c.height = n
  const k = c.getContext('2d', { willReadFrequently: true })!
  k.imageSmoothingQuality = 'high'
  k.drawImage(b, (b.width - lato) / 2, (b.height - lato) / 2, lato, lato, 0, 0, n, n)
  b.close()
  const d = k.getImageData(0, 0, n, n).data
  return Array.from({ length: n }, (_, i) => Array.from({ length: n }, (__, j) => {
    const q = 4 * (i * n + j)
    return (0.299 * d[q] + 0.587 * d[q + 1] + 0.114 * d[q + 2]) / 255
  }))
}
export function useImmagine(inizio: string, n: number) {
  const [id, setId] = useState(inizio)
  const [foto, setFoto] = useState<Mat | null>(null)
  const [errore, setErrore] = useState('')
  const X = useMemo(() => (id === 'foto' && foto ? foto : quadro(id === 'foto' ? inizio : id, n)), [id, foto, n, inizio])
  const carica = async (f?: File) => {
    if (!f) return
    try {
      setFoto(await inGrigi(f, n))
      setId('foto')
      setErrore('')
    } catch {
      setErrore('Non riesco ad aprire questa immagine. Prova con una foto JPG o PNG.')
    }
  }
  return { id, setId, X, foto, carica, errore }
}
export function SceltaImmagine({ stato }: { stato: ReturnType<typeof useImmagine> }) {
  const file = useRef<HTMLInputElement>(null)
  return (
    <div>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Immagine">
        {QUADRI.map((q) => (
          <button key={q.id} type="button" aria-pressed={stato.id === q.id} onClick={() => stato.setId(q.id)} className="chip !px-3 !py-1.5 text-[15px]">
            {q.nome}
          </button>
        ))}
        <button type="button" aria-pressed={stato.id === 'foto'} onClick={() => (stato.foto && stato.id !== 'foto' ? stato.setId('foto') : file.current?.click())} className="chip !px-3 !py-1.5 text-[15px]">
          <ImageUp size={16} aria-hidden /> Una tua foto
        </button>
        <input ref={file} type="file" accept="image/*" hidden onChange={(e) => { void stato.carica(e.target.files?.[0]); e.target.value = '' }} />
      </div>
      <p className={`mt-2 text-[14.5px] ${stato.errore ? 'font-medium text-red' : 'text-lead'}`} aria-live="polite">
        {stato.errore || 'La foto resta sul tuo dispositivo, non viene inviata a nessuno.'}
      </p>
    </div>
  )
}

export const Ricomincia = ({ onClick, children = 'Ricomincia' }: { onClick: () => void; children?: ReactNode }) => (
  <button type="button" onClick={onClick} className="btn self-start">
    <RotateCcw size={16} /> {children}
  </button>
)

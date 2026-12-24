import { useMemo, useState } from 'react'
import { M } from '../../../components/Tex'
import { Pick, Slide } from '../../../lesson/kit'
import { leggiNumero } from '../../../lib/numero'
import { makeRng } from '../../../lib/rng'
import { num, numTex } from '../../../viz/Piano'
import { Immagine } from '../componenti/Immagine'
import { convolvi, psnr } from '../num/immagini'
import type { Mat } from '../num/matrici'
import { Banco, SceltaImmagine, useImmagine, Valori, Voce } from './pezzi'

const N = 96
const NUCLEI: { id: string; nome: string; K: number[]; div: number; segno?: boolean; che: string }[] = [
  { id: 'niente', nome: 'Identità', K: [0, 0, 0, 0, 1, 0, 0, 0, 0], div: 1, che: 'Prende solo il pixel centrale, quindi non cambia niente.' },
  { id: 'media', nome: 'Media', K: [1, 1, 1, 1, 1, 1, 1, 1, 1], div: 9, che: 'Ogni pixel diventa la media dei nove che ha intorno. Il rumore cala e i dettagli pure.' },
  { id: 'gauss', nome: 'Gaussiano', K: [1, 2, 1, 2, 4, 2, 1, 2, 1], div: 16, che: 'Una media in cui conta di più chi è vicino al centro.' },
  { id: 'sobelx', nome: 'Bordi verticali', K: [-1, 0, 1, -2, 0, 2, -1, 0, 1], div: 1, segno: true, che: 'I pesi sommano zero. Dove l’immagine è piatta risponde zero, dove cambia da sinistra a destra risponde forte.' },
  { id: 'sobely', nome: 'Bordi orizzontali', K: [-1, -2, -1, 0, 0, 0, 1, 2, 1], div: 1, segno: true, che: 'Come prima, ma sente i cambi dall’alto al basso.' },
  { id: 'laplace', nome: 'Laplaciano', K: [0, 1, 0, 1, -4, 1, 0, 1, 0], div: 1, segno: true, che: 'Confronta il centro con i quattro vicini. Trova i bordi in tutte le direzioni e anche il rumore.' },
  { id: 'nitido', nome: 'Nitidezza', K: [0, -1, 0, -1, 5, -1, 0, -1, 0], div: 1, che: 'L’immagine meno il suo laplaciano. I bordi risaltano, e risalta anche il rumore.' },
]
/** Un nucleo 3 per 3 da scrivere a mano e l'immagine che ne esce. */
export default function Filtri() {
  const im = useImmagine('lettera', N)
  const [k, setK] = useState<string[]>(NUCLEI[3].K.map(String))
  const [div, setDiv] = useState('1')
  const [rum, setRum] = useState(0)
  const [verso, setVerso] = useState<'c' | 'n'>('n')
  const [px, setPx] = useState<[number, number]>([48, 34])
  const valori = k.map((s) => leggiNumero(s))
  const d = leggiNumero(div)
  const buono = valori.every(Number.isFinite) && Number.isFinite(d) && d !== 0
  const chiave = buono ? `${valori.join()}|${d}` : ''
  const K = useMemo((): Mat => {
    const [v, q] = chiave ? chiave.split('|') : ['0,0,0,0,1,0,0,0,0', '1']
    const w = v.split(',').map((s) => Number(s) / Number(q))
    return [w.slice(0, 3), w.slice(3, 6), w.slice(6, 9)]
  }, [chiave])
  const X = useMemo(() => {
    if (!rum) return im.X
    const r = makeRng(77)
    return im.X.map((riga) => riga.map((v) => Math.max(0, Math.min(1, v + rum * (r.next() + r.next() + r.next() - 1.5)))))
  }, [im.X, rum])
  const Y = useMemo(() => convolvi(X, K, 'replica', verso === 'c'), [X, K, verso])
  const somma = K.flat().reduce((a, b) => a + b, 0)
  const segno = Math.abs(somma) < 1e-9
  const noto = NUCLEI.find((n) => n.div === d && n.K.every((v, i) => v === valori[i]))
  const [i, j] = px
  const intorno = [-1, 0, 1].map((p) => [-1, 0, 1].map((q) => X[Math.max(0, Math.min(N - 1, i + p))][Math.max(0, Math.min(N - 1, j + q))] * 255))
  const W = verso === 'c' ? K.map((r) => [...r].reverse()).reverse() : K
  const tocca = (e: React.MouseEvent<HTMLElement>) => {
    const b = e.currentTarget.getBoundingClientRect()
    setPx([Math.max(0, Math.min(N - 1, Math.floor(((e.clientY - b.top) / b.height) * N))), Math.max(0, Math.min(N - 1, Math.floor(((e.clientX - b.left) / b.width) * N)))])
  }
  const mirino = <span aria-hidden className="pointer-events-none absolute rounded-[2px] border-2 border-(--color-segno) shadow-[0_0_0_1.5px_#fff]" style={{ left: `${((j - 1) / N) * 100}%`, top: `${((i - 1) / N) * 100}%`, width: `${300 / N}%`, height: `${300 / N}%` }} />
  const quadri = (A: Mat, nome: string) => (
    <button type="button" onClick={tocca} onKeyDown={(e) => { const m = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[e.key]; if (m) { e.preventDefault(); setPx([Math.max(0, Math.min(N - 1, i + m[0])), Math.max(0, Math.min(N - 1, j + m[1]))]) } }} aria-label={`${nome}. Tocca un pixel, o spostati con le frecce.`} className="relative block w-full cursor-crosshair">
      <Immagine A={A} nome={nome} segno={A === Y && segno} max={A === Y && segno ? 1.4 : 1} />
      {mirino}
    </button>
  )
  return (
    <Banco
      dice={!buono ? 'Nei nove pesi ci vogliono numeri. Vanno bene anche le frazioni.' : noto ? noto.che : `I pesi sommano $${numTex(somma, 3)}$. ${segno ? 'Sulle zone uniformi il risultato è zero, quindi restano solo i cambiamenti.' : somma > 1.001 ? 'Più di 1, quindi l’immagine si schiarisce.' : somma < 0.999 ? 'Meno di 1, quindi l’immagine si scurisce.' : 'Esattamente 1, quindi la luminosità media non cambia.'}`}
      disegno={
        <>
          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            <figure>{quadri(X, 'Immagine di partenza')}<figcaption className="mt-1.5 text-[15.5px]">prima</figcaption></figure>
            <figure>{quadri(Y, 'Immagine filtrata')}<figcaption className="mt-1.5 text-[15.5px]">dopo{segno && ', il grigio medio vale zero'}</figcaption></figure>
          </div>
          <div className="mt-4 overflow-x-auto pb-1 text-[16px] sm:text-[17px]">
            <M>{`\\begin{pmatrix} ${intorno.map((r) => r.map((v) => Math.round(v)).join(' & ')).join(' \\\\ ')} \\end{pmatrix} \\odot \\begin{pmatrix} ${W.map((r) => r.map((v) => numTex(v, 2)).join(' & ')).join(' \\\\ ')} \\end{pmatrix} \\;\\Rightarrow\\; ${numTex(Y[i][j] * 255, 0)}`}</M>
          </div>
          <p className="text-[15px] text-ink-soft">I nove pixel nel quadratino, da 0 a 255, moltiplicati uno a uno per i pesi e sommati. Tocca un altro punto dell’immagine per spostarlo.</p>
          <div className="mt-5"><Voce titolo="Immagine"><SceltaImmagine stato={im} /></Voce></div>
        </>
      }
      comandi={
        <>
          <Voce titolo="Nucleo">
            <div className="flex flex-wrap gap-2">
              {NUCLEI.map((n) => (
                <button key={n.id} type="button" aria-pressed={noto?.id === n.id} onClick={() => { setK(n.K.map(String)); setDiv(String(n.div)) }} className="chip !px-3 !py-1.5 text-[15px]">{n.nome}</button>
              ))}
            </div>
            <div className="mt-3 flex items-center gap-4">
              <div className="grid grid-cols-3 gap-1.5" role="group" aria-label="Pesi del nucleo">
                {k.map((s, q) => (
                  <input key={q} value={s} onChange={(e) => setK(k.map((v, z) => (z === q ? e.target.value : v)))} aria-label={`Riga ${Math.floor(q / 3) + 1}, colonna ${(q % 3) + 1}`} maxLength={7} aria-invalid={!Number.isFinite(valori[q])} className={`field h-12 w-16 !px-1 text-center text-[17px] font-semibold ${Number.isFinite(valori[q]) ? '' : '!border-red'}`} />
                ))}
              </div>
              <label className="text-[15.5px] font-medium">
                diviso
                <input value={div} onChange={(e) => setDiv(e.target.value)} maxLength={5} aria-invalid={!Number.isFinite(d) || d === 0} className={`field mt-1 block h-12 w-16 !px-1 text-center text-[17px] font-semibold ${Number.isFinite(d) && d !== 0 ? '' : '!border-red'}`} />
              </label>
            </div>
          </Voce>
          <Pick label="Come si applica" value={verso} onChange={setVerso} options={[{ id: 'n', label: 'Com’è scritto' }, { id: 'c', label: 'Girato di 180°' }]} />
          <Slide label="rumore aggiunto" value={rum} min={0} max={0.6} step={0.02} onChange={setRum} show={rum.toFixed(2)} />
          {!segno && <Valori righe={[['Somma dei pesi', `$${numTex(somma, 3)}$`], ...(rum ? [['PSNR prima del filtro', `${num(psnr(im.X, X), 1)} dB`], ['PSNR dopo il filtro', `${num(psnr(im.X, Y), 1)} dB`]] as [string, string][] : [])]} />}
        </>
      }
    />
  )
}

import { useMemo, useState } from 'react'
import { Slide } from '../../../lesson/kit'
import { Curva, Maniglia, num, numTex, Piano, Punto } from '../../../viz/Piano'
import { Immagine } from '../componenti/Immagine'
import { psnr } from '../num/immagini'
import { rangoK, svd } from '../num/matrici'
import { Banco, SceltaImmagine, useImmagine, Valori, Voce } from './pezzi'

const N = 96
/** Una foto tenuta con pochi valori singolari. */
export default function Comprimi() {
  const im = useImmagine('fiore', N)
  const [k, setK] = useState(8)
  const f = useMemo(() => svd(im.X), [im.X])
  const Y = useMemo(() => rangoK(f, k), [f, k])
  const D = useMemo(() => im.X.map((r, i) => r.map((v, j) => Math.abs(v - Y[i][j]))), [im.X, Y])
  const memoria = k * (2 * N + 1)
  const tot = f.s.reduce((a, s) => a + s * s, 0)
  const resta = f.s.slice(k).reduce((a, s) => a + s * s, 0)
  const pav = Math.max(1e-4, f.s[0] * 1e-5)
  const db = psnr(im.X, Y)
  const pari = Math.floor((N * N) / (2 * N + 1))
  return (
    <Banco
      dice={`Con ${k === 1 ? 'un solo valore singolare' : `${k} valori singolari`} su ${N} si salvano $${memoria}$ numeri invece di $${N * N}$. ${memoria > N * N ? 'Sono più di prima, quindi non conviene.' : `È il ${Math.round((100 * memoria) / (N * N))}% e l’immagine conserva il ${num((100 * (tot - resta)) / tot, 1)}% dell’energia.`}`}
      disegno={
        <div>
          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            <figure>
              <Immagine A={im.X} nome="Immagine di partenza" />
              <figcaption className="mt-1.5 text-[15.5px]">originale</figcaption>
            </figure>
            <figure>
              <Immagine A={Y} nome={`Immagine con rango ${k}`} />
              <figcaption className="mt-1.5 text-[15.5px]">rango {k}</figcaption>
            </figure>
          </div>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
            <div>
              <Piano x={[0.5, N + 0.5]} y={[pav, f.s[0] * 1.6]} logY forma={0.5} min={200} max={250} etX="i" etY="\sigma_i" nome="Valori singolari in ordine, in scala logaritmica">
                <Curva pts={f.s.map((s, i): [number, number] => [i + 1, Math.max(pav, s)])} colore="var(--serie-1)" spesso={2.4} />
                <Curva pts={[[k + 0.5, pav], [k + 0.5, f.s[0] * 1.6]]} colore="var(--serie-2)" spesso={1.8} tratti="4 5" />
                {f.s.slice(0, k).map((s, i) => <Punto key={i} x={i + 1} y={Math.max(pav, s)} r={3} colore="var(--serie-2)" />)}
                <Maniglia x={k} y={Math.max(pav, f.s[k - 1])} asse="x" passo={1} nome="Quanti valori singolari tenere" su={(v) => setK(Math.max(1, Math.min(N, Math.round(v))))} />
              </Piano>
              <p className="text-[15px] text-ink-soft">I valori singolari in ordine. A sinistra della linea ci sono quelli tenuti.</p>
            </div>
            <figure className="max-w-[220px]">
              <Immagine A={D} max={0.35} nome="Differenza fra le due immagini" />
              <figcaption className="mt-1.5 text-[15.5px]">differenza, più chiara dove si sbaglia di più</figcaption>
            </figure>
          </div>
        </div>
      }
      comandi={
        <>
          <Voce titolo="Immagine"><SceltaImmagine stato={im} /></Voce>
          <Slide label="valori singolari tenuti, $k$" value={k} min={1} max={N} onChange={setK} />
          <Valori
            righe={[
              ['Numeri da salvare', String(memoria), '$k(m + n + 1)$'],
              ['Conviene fino a', `$k = ${pari}$`],
              ['$\\|A - A_k\\|_2 = \\sigma_{k+1}$', k < N ? `$${numTex(f.s[k], 3)}$` : '$0$'],
              ['$\\|A - A_k\\|_F$', `$${numTex(Math.sqrt(resta), 3)}$`],
              ['PSNR', Number.isFinite(db) && db < 200 ? `${num(db, 1)} dB` : 'identiche'],
            ]}
          />
        </>
      }
    />
  )
}

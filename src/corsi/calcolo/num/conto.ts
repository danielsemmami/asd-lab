import { cifre, dec, esp, fl, mantissaA, meno, normaTex, per, somma, testo, type Dec, type Modo } from './decimale'

export type Op = '+' | '-' | '*'
export interface PassoConto {
  tex: string
  nota: string
}
const barra = (d: Dec, t: number) => {
  const s = cifre(d)
  const p = esp(d)
  const segno = d.c < 0n ? '-' : ''
  return s.length > t ? `${segno}0.${s.slice(0, t)}\\,\\big|\\,${s.slice(t)} \\cdot 10^{${p}}` : `${segno}0.${s} \\cdot 10^{${p}}`
}
/** Un'operazione in F(10, t) scritta passo per passo, come sul foglio. */
export function conto(xs: string, ys: string, op: Op, t: number, modo: Modo = 'tronca'): { passi: PassoConto[]; fx: Dec; fy: Dec; esatto: Dec; ris: Dec } {
  const [x, y] = [dec(xs), dec(ys)]
  const [fx, fy] = [fl(x, t, modo), fl(y, t, modo)]
  const verbo = modo === 'tronca' ? 'Si butta via tutto quello che sta a destra della barra.' : 'Si guarda la prima cifra a destra della barra. Da 5 in su l’ultima cifra tenuta aumenta di 1.'
  const passi: PassoConto[] = [
    { tex: `\\begin{aligned} \\mathrm{fl}(${testo(x)}) &= ${barra(x, t)} \\;\\to\\; ${normaTex(fx)} \\\\ \\mathrm{fl}(${testo(y)}) &= ${barra(y, t)} \\;\\to\\; ${normaTex(fy)} \\end{aligned}`, nota: `Prima i due numeri diventano numeri macchina, con ${t} cifre significative. ${cifre(x).length > t || cifre(y).length > t ? verbo : 'Qui ci stanno già tutti e due.'}` },
  ]
  let esatto: Dec
  if (op === '*') {
    esatto = per(fx, fy)
    const p = esp(fx) + esp(fy)
    passi.push({ tex: `${mantissaA(fx, esp(fx))} \\cdot ${mantissaA(fy, esp(fy))} = ${mantissaA(esatto, p)}, \\qquad 10^{${esp(fx)}} \\cdot 10^{${esp(fy)}} = 10^{${p}}`, nota: 'Le mantisse si moltiplicano, gli esponenti si sommano. Non c’è niente da allineare.' })
    if (esp(esatto) !== p) passi.push({ tex: `${mantissaA(esatto, p)} \\cdot 10^{${p}} = ${normaTex(esatto)}`, nota: 'La mantissa comincia con uno zero, quindi si sposta la virgola di un posto e l’esponente scende di 1.' })
  } else {
    esatto = op === '+' ? somma(fx, fy) : meno(fx, fy)
    const p = Math.max(esp(fx), esp(fy))
    const [a, b, c] = [fx, fy, esatto].map((d) => mantissaA(d, p))
    const dopo = Math.max(...[a, b, c].map((s) => (s.split('.')[1] ?? '').length))
    const riga = (s: string) => {
      const [i, f = ''] = s.split('.')
      return `${i}.${f}${'\\phantom{0}'.repeat(dopo - f.length)}`
    }
    if (esp(fx) !== esp(fy)) {
      const piccolo = esp(fx) < esp(fy) ? fx : fy
      passi.push({ tex: `${normaTex(piccolo)} = ${mantissaA(piccolo, p)} \\cdot 10^{${p}}`, nota: `Si porta il numero con l’esponente più piccolo a $10^{${p}}$. La virgola si sposta e in questo passo non si taglia nessuna cifra.` })
    }
    passi.push({ tex: `\\begin{array}{rl} ${riga(a)} & \\cdot 10^{${p}} \\\\ ${op === '+' ? '+' : '-'}\\; ${riga(b)} & \\cdot 10^{${p}} \\\\ \\hline ${riga(c)} & \\cdot 10^{${p}} \\end{array}`, nota: `Si incolonna e si ${op === '+' ? 'somma' : 'sottrae'} in modo esatto.` })
    if (esatto.c !== 0n && esp(esatto) !== p) passi.push({ tex: `${c} \\cdot 10^{${p}} = ${normaTex(esatto)}`, nota: esp(esatto) > p ? 'La mantissa ha superato 1, quindi si rinormalizza e l’esponente sale.' : 'Davanti sono rimasti degli zeri, quindi si rinormalizza e l’esponente scende.' })
  }
  const ris = fl(esatto, t, modo)
  passi.push({ tex: `${barra(esatto, t)} \\;\\to\\; ${normaTex(ris)} = ${testo(ris)}`, nota: cifre(esatto).length > t ? `Ultimo taglio a ${t} cifre. ${verbo}` : `Il risultato ha al massimo ${t} cifre, quindi non c’è altro da tagliare.` })
  return { passi, fx, fy, esatto, ris }
}

import { Check, Copy, Eye, EyeOff } from 'lucide-react'
import { Fragment, useEffect, useState } from 'react'

/*
  Il codice si presenta allo stesso modo in tutta l'app: un foglio bianco, un carattere solo e pochi colori.
  Si distinguono le parole chiave, il nome di quello che si definisce, i numeri, le stringhe e le note. Il resto è inchiostro.
*/
const PYTHON = {
  chiavi: /^(?:def|return|for|in|while|if|elif|else|import|from|as|lambda|and|or|not|is|try|except|pass|break|continue|with|class|raise)$/,
  costanti: /^(?:True|False|None)$/,
  pezzi: /(#.*$)|("""[\s\S]*?"""|f?"[^"\n]*"|f?'[^'\n]*')|(\b\d+\.?\d*(?:e[+-]?\d+)?\b|\.\d+)|([A-Za-z_]\w*)/gm,
}
const PSEUDO = {
  chiavi: /^(?:function|if|then|else|end|for|each|while|do|return|repeat|until|and|or|not|in|to|downto)$/,
  costanti: /^(?:NIL|true|false|∞|∅)$/,
  pezzi: /(▷.*$)|("[^"\n]*")|(\b\d+(?:[.,]\d+)?\b)|([\p{L}_][\p{L}\p{N}_]*|∞|∅)/gmu,
}

export function Colorato({ testo, pseudo }: { testo: string; pseudo?: boolean }) {
  const { chiavi, costanti, pezzi } = pseudo ? PSEUDO : PYTHON
  const out: React.ReactNode[] = []
  let da = 0
  let k = 0
  let prima = ''
  for (const m of testo.matchAll(pezzi)) {
    if (m.index > da) out.push(<Fragment key={k++}>{testo.slice(da, m.index)}</Fragment>)
    const [t, nota, stringa, numero, nome] = m
    const c = nota ? 'cod-nota' : stringa ? 'cod-testo' : numero ? 'cod-num' : !nome ? '' : chiavi.test(nome) ? 'cod-chiave' : costanti.test(nome) ? 'cod-num' : /^(?:def|function|class)$/.test(prima) ? 'cod-nome' : ''
    out.push(c ? <span key={k++} className={c}>{t}</span> : <Fragment key={k++}>{t}</Fragment>)
    da = m.index + t.length
    prima = t
  }
  if (da < testo.length) out.push(<Fragment key={k++}>{testo.slice(da)}</Fragment>)
  return <>{out}</>
}

/** Di quanti spazi rientra un listato a ogni livello. */
export const passoDi = (righe: string[]) => Math.min(8, ...righe.map((r) => r.search(/\S/)).filter((n) => n > 0))
/** Il rientro si disegna con le sue guide, e una riga lunga va a capo restando allineata a sé stessa. */
export const rientro = (riga: string, passo: number): [string, React.CSSProperties] => {
  const n = Math.max(0, riga.search(/\S/))
  return [riga.slice(n), { ['--n' as string]: n, ['--passo' as string]: passo }]
}

/** Una riga di codice. Le note stanno subito dopo l'istruzione, senza gli spazi che servivano a incolonnarle. */
export function Riga({ testo, passo, pseudo }: { testo: string; passo: number; pseudo?: boolean }) {
  const [t, stile] = rientro(pseudo ? testo.replace(/\s+▷\s*/, '  ▷ ') : testo, passo)
  return (
    <span className="cod" style={stile}>
      <Colorato testo={t || ' '} pseudo={pseudo} />
    </span>
  )
}

function Copia({ testo, soloIcona }: { testo: string; soloIcona?: boolean }) {
  const [fatto, setFatto] = useState(false)
  useEffect(() => {
    if (!fatto) return
    const id = window.setTimeout(() => setFatto(false), 1800)
    return () => window.clearTimeout(id)
  }, [fatto])
  return (
    <button type="button" onClick={() => void navigator.clipboard?.writeText(testo).then(() => setFatto(true), () => {})} className={`copia ${soloIcona ? 'copia-sola' : ''}`} title={soloIcona ? 'Copia il codice' : undefined}>
      {fatto ? <Check size={16} strokeWidth={2.6} aria-hidden /> : <Copy size={15} aria-hidden />}
      <span className={soloIcona ? 'sr-only' : ''} role="status">
        {fatto ? 'Copiato' : 'Copia'}
      </span>
    </button>
  )
}

/** Il foglio con la sua testata: che linguaggio è e il tasto per copiarlo. */
export function Foglio({ lingua, testo, className = '', children }: { lingua: string; testo: string; className?: string; children: React.ReactNode }) {
  return (
    <div className={`foglio ${className}`}>
      <div className="foglio-testa">
        {lingua}
        <Copia testo={testo} />
      </div>
      {children}
    </div>
  )
}

/** Un pezzo di codice dentro un testo, con l'uscita da indovinare prima di scoprirla. */
export function Codice({ testo, uscita, pseudo, className = '' }: { testo: string; uscita?: string; pseudo?: boolean; className?: string }) {
  const [vista, setVista] = useState(false)
  const righe = testo.split('\n')
  const passo = passoDi(righe)
  return (
    <figure className={`foglio foglio-breve ${className}`}>
      <Copia testo={testo} soloIcona />
      <pre>
        <code>
          {righe.map((r, i) => (
            <Riga key={i} testo={r} passo={passo} pseudo={pseudo} />
          ))}
        </code>
      </pre>
      {uscita !== undefined && (
        <figcaption>
          <button type="button" onClick={() => setVista(!vista)} aria-expanded={vista} className="codice-scopri">
            {vista ? <EyeOff size={17} aria-hidden /> : <Eye size={17} aria-hidden />} {vista ? 'Nascondi quello che stampa' : 'Cosa stampa? Pensaci, poi guarda'}
          </button>
          {vista && <pre className="codice-uscita">{uscita}</pre>}
        </figcaption>
      )}
    </figure>
  )
}

import { Eye, EyeOff } from 'lucide-react'
import { Fragment, useState } from 'react'

/* Python colorato quanto basta per leggerlo: parole chiave, stringhe, numeri, commenti. */
const CHIAVI = /^(?:def|return|for|in|while|if|elif|else|import|from|as|lambda|and|or|not|is|try|except|pass|break|continue|with|class|raise)$/
const COSTANTI = /^(?:True|False|None)$/
const PEZZI = /(#.*$)|("""[\s\S]*?"""|f?"[^"\n]*"|f?'[^'\n]*')|(\b\d+\.?\d*(?:e[+-]?\d+)?\b|\.\d+)|([A-Za-z_]\w*)|(@|\*\*|[-+*/%=<>!]=?)/gm

export function Colorato({ testo }: { testo: string }) {
  const out: React.ReactNode[] = []
  let da = 0
  let k = 0
  for (const m of testo.matchAll(PEZZI)) {
    if (m.index > da) out.push(<Fragment key={k++}>{testo.slice(da, m.index)}</Fragment>)
    const [t, commento, stringa, numero, nome, op] = m
    const c = commento ? 'py-nota' : stringa ? 'py-testo' : numero ? 'py-num' : op ? 'py-op' : nome && CHIAVI.test(nome) ? 'py-chiave' : nome && COSTANTI.test(nome) ? 'py-num' : ''
    out.push(c ? <span key={k++} className={c}>{t}</span> : <Fragment key={k++}>{t}</Fragment>)
    da = m.index + t.length
  }
  if (da < testo.length) out.push(<Fragment key={k++}>{testo.slice(da)}</Fragment>)
  return <>{out}</>
}

/** Un pezzo di codice, con l'uscita da indovinare prima di scoprirla. */
export function Codice({ testo, uscita, className = '' }: { testo: string; uscita?: string; className?: string }) {
  const [vista, setVista] = useState(false)
  return (
    <figure className={`codice ${className}`}>
      <pre tabIndex={0}>
        <code>
          <Colorato testo={testo} />
        </code>
      </pre>
      {uscita !== undefined && (
        <figcaption>
          <button type="button" onClick={() => setVista(!vista)} aria-expanded={vista} className="codice-scopri">
            {vista ? <EyeOff size={17} /> : <Eye size={17} />} {vista ? 'Nascondi quello che stampa' : 'Cosa stampa? Pensaci, poi guarda'}
          </button>
          {vista && <pre className="codice-uscita">{uscita}</pre>}
        </figcaption>
      )}
    </figure>
  )
}

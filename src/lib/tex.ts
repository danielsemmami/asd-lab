/*
  Dalla scrittura "a tastiera" (Θ(n log n), log_b a, 2ⁿ, ⌊i/2⌋) al TeX.
  I contenuti dell'app restano leggibili nel sorgente e vengono impaginati
  come matematica vera al momento di mostrarli.
*/

const SUP: Record<string, string> = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', '⁺': '+', '⁻': '-', '⁽': '(', '⁾': ')', ⁿ: 'n', ⁱ: 'i', ʰ: 'h', ᵏ: 'k', ᵈ: 'd', ᵀ: 'T', ʲ: 'j', ᵐ: 'm', ᵖ: 'p', ᵝ: '\\beta', ᵅ: '\\alpha' }
const SUB: Record<string, string> = { '₀': '0', '₁': '1', '₂': '2', '₃': '3', '₄': '4', '₅': '5', '₆': '6', '₇': '7', '₈': '8', '₉': '9', '₊': '+', '₋': '-', ₙ: 'n', ᵢ: 'i', ₕ: 'h', ₖ: 'k', ⱼ: 'j', ₐ: 'a', ₓ: 'x', ₘ: 'm', ₚ: 'p', ₛ: 's', ₜ: 't' }

const SYM: Record<string, string> = {
  Θ: '\\Theta', Ω: '\\Omega', ω: '\\omega', α: '\\alpha', β: '\\beta', γ: '\\gamma', δ: '\\delta', Δ: '\\Delta', φ: '\\varphi', ϕ: '\\varphi', π: '\\pi', σ: '\\sigma', ε: '\\varepsilon', λ: '\\lambda',
  '≤': '\\le', '≥': '\\ge', '≠': '\\ne', '≈': '\\approx', '≪': '\\ll', '≫': '\\gg', '∞': '\\infty', '−': '-', '–': '-', '·': '\\cdot', '×': '\\times', '÷': '\\div', '±': '\\pm', '→': '\\to', '⇒': '\\Rightarrow', '⇔': '\\Leftrightarrow', '←': '\\leftarrow',
  '∈': '\\in', '∉': '\\notin', '∪': '\\cup', '∩': '\\cap', '⊆': '\\subseteq', '∖': '\\setminus', '∅': '\\varnothing', '∀': '\\forall', '∃': '\\exists', '¬': '\\lnot', '∧': '\\land', '∨': '\\lor',
  Σ: '\\sum', '∑': '\\sum', '∏': '\\prod', '⌊': '\\lfloor', '⌋': '\\rfloor', '⌈': '\\lceil', '⌉': '\\rceil', '⟨': '\\langle', '⟩': '\\rangle', '…': '\\dots', ℝ: '\\mathbb{R}', ℕ: '\\mathbb{N}', ℤ: '\\mathbb{Z}', '½': '\\tfrac12', '¼': '\\tfrac14', '¾': '\\tfrac34', '′': "'", '’': "'",
  '%': '\\%', '#': '\\#', '&': '\\&', '{': '\\{', '}': '\\}', $: '\\$', '*': '\\ast ', ' ': ' ',
}

const FN = new Set(['log', 'ln', 'max', 'min', 'lim', 'deg'])
const MATHWORD = new Set(['log', 'ln', 'mod', 'lim', 'max', 'min', 'deg'])

const isLetter = (c: string | undefined) => !!c && /[A-Za-zÀ-ÿ]/.test(c)
const isDigit = (c: string | undefined) => !!c && /[0-9]/.test(c)

/** Indice della parentesi che chiude quella in `i`, o -1. */
function closing(s: string, i: number): number {
  const open = s[i]
  const close = { '(': ')', '[': ']', '{': '}', '⌊': '⌋', '⌈': '⌉', '⟨': '⟩' }[open]
  if (!close) return -1
  let d = 0
  for (let j = i; j < s.length; j++) {
    if (s[j] === open) d++
    if (s[j] === close && --d === 0) return j
  }
  return -1
}

/** Legge l'argomento di ^, _ o √ a partire da `i`: [tex, prossimo indice]. */
function argument(s: string, i: number): [string, number] {
  while (s[i] === ' ') i++
  if (s[i] === '(' || s[i] === '{') {
    const j = closing(s, i)
    if (j > 0) return [uniToTex(s.slice(i + 1, j)), j + 1]
  }
  let j = i
  if (s[j] === '−' || s[j] === '-') j++
  if (isDigit(s[j])) while (isDigit(s[j]) || (s[j] === '.' && isDigit(s[j + 1]))) j++
  else if (isLetter(s[j])) while (isLetter(s[j]) || isDigit(s[j])) j++
  else j++
  return [uniToTex(s.slice(i, j)), j]
}

export function uniToTex(s: string): string {
  let out = ''
  let i = 0
  while (i < s.length) {
    const c = s[i]
    if (c in SUP) {
      let e = ''
      while (s[i] in SUP) e += SUP[s[i++]]
      out += `^{${e}}`
      continue
    }
    if (c in SUB) {
      let e = ''
      while (s[i] in SUB) e += SUB[s[i++]]
      out += `_{${e}}`
      continue
    }
    if (c === '^' || c === '_') {
      const [a, j] = argument(s, i + 1)
      out += `${c}{${a}}`
      i = j
      continue
    }
    if (c === '√') {
      const [a, j] = argument(s, i + 1)
      out += `\\sqrt{${a}}`
      i = j
      continue
    }
    if (isLetter(c)) {
      let j = i
      while (isLetter(s[j])) j++
      const w = s.slice(i, j)
      const low = w.toLowerCase()
      if (FN.has(low) && w === low) out += `\\${w} `
      else if (w === 'mod') out += '\\bmod '
      else if (w === 'sx' || w === 'dx') out += `\\mathrm{${w}}`
      else if (w.length === 1) {
        out += w
        // X1, P2: l'indice scritto accanto alla lettera
        if (isDigit(s[j]) && !isDigit(s[i - 1])) {
          let e = j
          while (isDigit(s[e])) e++
          out += `_{${s.slice(j, e)}}`
          j = e
        }
      }
      else if (w.length === 2 && !/^[A-Z]{2}$/.test(w) && !['dt', 'ft', 'se', 'di', 'da', 'in', 'ed', 'con'].includes(w)) out += w
      else if (s[j] === '(' || s[j] === '[' || s[i - 1] === '.') out += `\\mathrm{${w}}`
      else {
        // una o più parole: testo dentro la formula, con i suoi spazi
        while (s[j] === ' ' && isLetter(s[j + 1]) && /^[A-Za-zÀ-ÿ]{2,}/.test(s.slice(j + 1)) && !MATHWORD.has((s.slice(j + 1).match(/^[A-Za-zÀ-ÿ]+/) ?? [''])[0])) {
          j++
          while (isLetter(s[j])) j++
        }
        const pre = s[i - 1] === ' ' ? ' ' : ''
        const post = s[j] === ' ' ? ' ' : ''
        out += `\\text{${pre}${s.slice(i, j)}${post}}`
      }
      i = j
      continue
    }
    if (c === '.' && s[i + 1] === '.') {
      while (s[i] === '.') i++
      out += '\\dots '
      continue
    }
    if (c === ':' && s[i + 1] !== '=') {
      out += '\\colon '
      i++
      continue
    }
    if (c === ',') {
      // un elenco lungo può andare a capo
      out += ',\\allowbreak '
      i++
      continue
    }
    if (c in SYM) {
      const t = SYM[c]
      out += /^\\[a-zA-Z]+$/.test(t) ? `${t} ` : t
      i++
      continue
    }
    out += c
    i++
  }
  return out
}

/* ------------------------------------------------ matematica o codice? */

const STRONG = /[ΘΩωαβγδΔφϕπσελ≤≥≠≈≪≫∞Σ∑√⌊⌈∈∉∪∩⊆∀∃ℝℕℤ²³¹⁰⁴⁵⁶⁷⁸⁹⁺⁻ⁿⁱʰᵏᵀ₀₁₂₃₄₅₆₇₈₉ₙᵢₕₖⱼ₋₊½¼^]/

/** Un frammento tra apici inversi: va scritto come formula o come codice? */
export function looksMath(s: string): boolean {
  const t = s.trim()
  if (!t) return false
  if (/[;"“”]|==|!=|:=|\bNIL\b|\breturn\b|\bwhile\b|\bfor\b|\bif\b/.test(t)) return false
  if (/^[A-Za-z]$/.test(t)) return true
  const words = (t.match(/[A-Za-zÀ-ÿ]+/g) ?? []).filter((w) => w.length >= 3 && !MATHWORD.has(w))
  if (/[A-Za-z]\.[a-z]/.test(t)) return false // u.dist, A[j].key
  if (words.length) return STRONG.test(t) && words.every((w) => /^[a-zà-ÿ]+$/.test(w)) && !/^[A-Za-z]+\(/.test(t)
  if (/^[A-Z]{2,}$/.test(t)) return false
  if (/^[a-z]{2}$/.test(t)) return false
  if (/^[01]{2,}$/.test(t)) return false // codici binari
  if (/^([A-Z] )+[A-Z]$/.test(t)) return false // ordini di visita
  if (/^\/$|\+\+|^[a-z\d]+-[a-z\d]+$/i.test(t) || MATHWORD.has(t)) return false // archi u-v, separatori
  return true
}

/* ---------------------------------------- formule dentro il testo semplice */

type Kind = 'op' | 'fn' | 'strong' | 'weak' | 'word'
const OPS = new Set(['=', '≤', '≥', '<', '>', '≠', '≈', '+', '−', '·', '×', '/', '∈', '∪', '∩', '≪'])

function mathInside(s: string): boolean {
  // contenuto di una parentesi: tutto ciò che c'è dentro deve essere matematico
  return atoms(s.replace(/,/g, ' ')).every((a) => !a.s || a.k !== 'word' || /^\p{Lu}$/u.test(a.s) || /^[a-z]$/.test(a.s) || /^(log|ln|max|min|deg)\([a-z]\)$/.test(a.s))
}

function kind(a: string): Kind {
  if (OPS.has(a)) return 'op'
  if (/^(log|ln|mod|lim|max|min|deg|Σ|∑)$/.test(a) || /^log(_[a-z0-9]+|[₀-₉]+)$/.test(a)) return 'fn'
  if (/^[−+]?\d+([.,]\d+)?!?$/.test(a) || a === '…') return 'weak'
  if (a.includes('++')) return 'word'
  if (/^[a-zA-Zαβ]$/.test(a)) return /[αβ]/.test(a) ? 'strong' : 'weak'
  if (a === 'n!') return 'strong'
  // toglie i gruppi tra parentesi, verificandone il contenuto
  let rest = ''
  let grouped = false
  for (let i = 0; i < a.length; i++) {
    if ('([{⌊⌈'.includes(a[i])) {
      const j = closing(a, i)
      if (j < 0) return 'word'
      if (!mathInside(a.slice(i + 1, j))) return 'word'
      grouped = true
      rest += '§'
      i = j
    } else rest += a[i]
  }
  if (/[A-Za-zÀ-ÿ]{2,}/.test(rest.replace(/log|ln|max|min|mod|deg/g, '')) && !/^\d*[a-z]{2}$/.test(rest)) return 'word'
  if (/\.[a-z]/.test(rest) || /[«»“”"'’→]/.test(rest)) return 'word'
  if (/^[a-z]{2}$/.test(rest)) return 'word'
  if (STRONG.test(a)) return 'strong'
  if (grouped && /^\d*[A-Za-z]?§+/.test(rest) && rest !== '§') return 'strong'
  if (/^\|.+\|$/.test(rest)) return 'strong'
  if (/^[\dA-Za-z§]+([/·+−][\dA-Za-z§]+)+$/.test(rest) && /[A-Za-z]/.test(rest)) return 'strong'
  if (/^\d+[a-zA-Z]$/.test(rest)) return 'strong'
  if (rest === '§' && grouped) return 'weak'
  return 'word'
}

const balanced = (s: string) => s.split('(').length >= s.split(')').length

interface Atom {
  s: string
  k: Kind
  tail: string // punteggiatura che resta fuori dalla formula
  gap: string // spazio che precede
}

function atoms(text: string): Atom[] {
  const out: Atom[] = []
  let i = 0
  while (i < text.length) {
    let g = i
    while (g < text.length && /\s/.test(text[g])) g++
    const gap = text.slice(i, g)
    let j = g
    while (j < text.length && !/\s/.test(text[j])) {
      if ('([{⌊⌈'.includes(text[j])) {
        const c = closing(text, j)
        if (c > 0 && (j > g || kind(text.slice(g, c + 1)) !== 'word')) {
          j = c + 1
          continue
        }
      }
      j++
    }
    let s = text.slice(g, j)
    let tail = ''
    while (s.length > 1 && /[.,;:!?»)]$/.test(s) && s !== 'n!' && !(s.endsWith(')') && balanced(s))) {
      tail = s.slice(-1) + tail
      s = s.slice(0, -1)
    }
    if (s || gap) out.push({ s, k: s ? kind(s) : 'word', tail, gap })
    i = Math.max(j, i + 1)
  }
  return out
}

/** Divide un testo in pezzi normali e formule riconosciute. */
export function splitMath(text: string): (string | { m: string })[] {
  if (!/[=ΘΩωOαβ²³ⁿ√≤≥≈−∈⌊^_₀₁₂ₙ/([|]|\blog\b/.test(text)) return [text]
  const as = atoms(text)
  const out: (string | { m: string })[] = []
  let buf = ''
  let i = 0
  while (i < as.length) {
    // massima sequenza operando (operatore operando)* con log, mod… come prefissi
    let j = i
    let strong = false
    let letters = false
    let end = -1 // ultimo operando valido
    let expect = true
    while (j < as.length) {
      const a = as[j]
      if (a.k === 'word') break
      if (expect) {
        if (a.k === 'op') break
        if (a.k === 'fn') {
          strong = strong || a.s !== 'max'
          if (a.tail) break
          j++
          continue
        }
      } else if (a.k !== 'op' && a.k !== 'fn' && !/^(ln|log|√)/.test(a.s)) break
      if (a.k === 'fn') {
        expect = true
        j++
        continue
      }
      if (a.k === 'op') {
        expect = true
        if (j > i) strong = strong || letters || /[=≤≥<>≈]/.test(a.s)
        j++
        continue
      }
      if (a.k === 'strong') strong = true
      if (/[A-Za-z]/.test(a.s)) letters = true
      expect = false
      end = j
      j++
      if (a.tail) break
    }
    const n = end - i + 1
    const lone = n === 1 && as[i]?.k === 'weak'
    const plainNumbers = end >= i && as.slice(i, end + 1).every((a) => a.k === 'op' || /^[−+]?[\d.,]+$/.test(a.s))
    if (end >= i && strong && !lone && !plainNumbers && as[i].k !== 'op' && !(n === 1 && as[i].k === 'fn')) {
      if (n > 1 || as[i].k === 'strong') {
        buf += as[i].gap
        if (buf) out.push(buf)
        buf = ''
        const m = as.slice(i, end + 1).map((a, q) => (q ? a.gap : '') + a.s).join('')
        out.push({ m })
        buf = as[end].tail
        i = end + 1
        continue
      }
    }
    buf += as[i].gap + as[i].s + as[i].tail
    i++
  }
  if (buf) out.push(buf)
  return out
}

/** Una formula detta con parole semplici. Serve da nome ai pulsanti fatti solo di matematica, che altrimenti non ne avrebbero uno. */
export function leggibile(s: string): string {
  let t = s.replace(/\$/g, '')
  for (let prima = ''; prima !== t; ) {
    prima = t
    t = t
      .replace(/\\[dt]?frac\s*\{([^{}]*)\}\s*\{([^{}]*)\}/g, ' $1 fratto $2 ')
      .replace(/\\sqrt\s*\{([^{}]*)\}/g, ' radice di $1 ')
      .replace(/\\(?:text|mathrm|mathbf|mathbb|mathcal|operatorname|alg|tilde|hat|bar|vec)\s*\{([^{}]*)\}/g, ' $1 ')
      .replace(/\^\{([^{}]*)\}/g, ' alla $1 ')
      .replace(/_\{([^{}]*)\}/g, ' $1 ')
  }
  return t
    .replace(/\^T\b/g, ' trasposta')
    .replace(/\^(\w)/g, ' alla $1 ')
    .replace(/_(\w)/g, ' $1 ')
    .replace(/\\(?:cdot|times)\b/g, ' per ')
    .replace(/\\leq?\b|≤/g, ' minore o uguale a ')
    .replace(/\\geq?\b|≥/g, ' maggiore o uguale a ')
    .replace(/\\neq?\b|≠/g, ' diverso da ')
    .replace(/\\infty\b|∞/g, ' infinito ')
    .replace(/\\(?:left|right|big|Big|quad|qquad|displaystyle|,|;|!|:| )/g, ' ')
    .replace(/\\([a-zA-Z]+)/g, ' $1 ')
    .replace(/[\\{}&]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}
/** Il nome da dare a un pulsante, solo se dentro non c'è nemmeno una parola. */
export function nomeFormula(s: string): string | undefined {
  const parole = /\p{L}{3}/u
  if (s.includes('$')) return parole.test(s.replace(/\$[^$]*\$/g, '')) ? undefined : leggibile(s)
  // nei corsi senza dollari la formula si riconosce dal testo, oppure sta fra apici inversi come `n/2`
  const nudo = s.replaceAll('`', '')
  const pezzi = splitMath(nudo)
  if (pezzi.some((x) => typeof x === 'string' && parole.test(x))) return undefined
  return nudo !== s || pezzi.some((x) => typeof x !== 'string') ? leggibile(uniToTex(nudo)) : undefined
}

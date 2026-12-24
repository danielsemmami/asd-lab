/*
  L'unico punto dell'app da cui passa HTML già scritto, quello che KaTeX produce per le formule. La pagina chiede al
  browser di non accettarne da nessun'altra parte (require-trusted-types-for, in scripts/protezioni.mjs): un errore
  altrove non basta a infilare qualcosa di estraneo.
*/
interface Politica {
  createHTML(s: string): string
  createScriptURL(s: string): string
}
const SW = './sw.js'
// KaTeX scrive soltanto span, svg e MathML: collegamenti, immagini, script e gestori di eventi non ne escono mai
const ESTRANEO = /<(?:script|iframe|object|embed|link|meta|base|form|input|button|img|image|a|use|foreignObject|style)\b|<[a-z][^>]*[\s/]on\w+\s*=/i

export const regole: Politica = {
  createHTML(s) {
    if (ESTRANEO.test(s)) throw new TypeError('HTML non previsto')
    return s
  },
  createScriptURL(s) {
    if (s !== SW) throw new TypeError('script non previsto')
    return s
  },
}
const fabbrica = (globalThis as { trustedTypes?: { createPolicy(nome: string, r: Politica): Politica } }).trustedTypes
const politica = fabbrica?.createPolicy('mathsterclass', regole) ?? regole

export const htmlDiKatex = (s: string) => politica.createHTML(s)
export const serviceWorker = () => politica.createScriptURL(SW)

// Plugin Vite: nel build scrive in index.html la Content Security Policy.
// La pagina esegue solo i propri file e parla solo con il proprio database: se
// qualcuno riuscisse a infilare dello script nel testo, il browser non lo farebbe partire.
// Le ultime due righe vietano anche di scrivere HTML fuori da src/lib/fidato.ts.
import { readFileSync } from 'node:fs'

export function protezioni() {
  const { url } = JSON.parse(readFileSync(new URL('../supabase/config.json', import.meta.url), 'utf8'))
  const db = process.env.VITE_SUPABASE_URL || url
  const csp = [
    "default-src 'none'",
    "script-src 'self'",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self' data:",
    `connect-src 'self'${db ? ` ${new URL(db).origin}` : ''}`,
    "frame-src 'none'",
    "worker-src 'self'",
    "manifest-src 'self'",
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'none'",
    "require-trusted-types-for 'script'",
    'trusted-types mathsterclass',
  ].join('; ')
  return {
    name: 'mathsterclass-protezioni',
    apply: 'build',
    // p5 crea codice da una stringa solo per trovare l'oggetto globale: glielo si dà direttamente
    transform(code, id) {
      if (!/[\\/]p5[\\/]lib[\\/]p5(\.min)?\.js/.test(id)) return null
      const out = code.replaceAll('Function("return this")()', 'globalThis').replaceAll('Function("r","regeneratorRuntime = r")(t)', 'globalThis.regeneratorRuntime=t')
      if (out === code) this.error('p5 è cambiato: controllare le chiamate a Function()')
      return { code: out, map: null }
    },
    transformIndexHtml: () => [
      { tag: 'meta', attrs: { 'http-equiv': 'Content-Security-Policy', content: csp }, injectTo: 'head-prepend' },
      { tag: 'meta', attrs: { name: 'referrer', content: 'no-referrer' }, injectTo: 'head-prepend' },
    ],
  }
}

import { NOME } from './cloud'

const COMUNI = ['password', 'qwerty', 'asdfgh', 'zxcvbn', 'iloveyou', 'letmein', 'administrator', 'welcome', 'ciaociao', 'juventus', 'napoli', 'forzainter', 'forzamilan', 'francesco', 'alessandro', 'amoremio', 'tiamo', 'bologna', 'algoritmi', 'asdlab', 'unibo']
const FILE = ['01234567890123456789', '09876543210987654321', 'abcdefghijklmnopqrstuvwxyz', 'qwertyuiopasdfghjklzxcvbnm']

export function problemaNome(nome: string): string {
  if (NOME.test(nome)) return ''
  if (/[^a-z0-9_]/.test(nome)) return 'Solo lettere senza accenti, numeri e _.'
  return nome.length < 3 ? 'Servono almeno 3 caratteri.' : 'Al massimo 20 caratteri.'
}

/** Le password che chi attacca prova per prime, più i limiti di bcrypt. Vuoto se va bene. */
export function problemaPassword(pw: string, nome = ''): string {
  if (pw.length < 10) return `Servono almeno 10 caratteri${pw.length ? `, ne mancano ${10 - pw.length}` : ''}.`
  if (new TextEncoder().encode(pw).length > 72) return 'È troppo lunga, si arriva al massimo a 72 caratteri.'
  const s = pw.toLowerCase()
  if (nome.length >= 3 && s.includes(nome)) return 'Non usare il tuo nome utente dentro la password.'
  // tolta la parte prevedibile, quello che resta deve bastare
  let resto = s
  for (const c of COMUNI) resto = resto.split(c).join('')
  for (const f of FILE) for (let n = 8; n >= 4; n--) for (let i = 0; i + n <= f.length; i++) resto = resto.split(f.slice(i, i + n)).join('')
  if (resto.length < 5 || new Set(s).size < 5) return 'È una password molto comune e si indovina facilmente. Tre parole a caso vanno molto meglio.'
  return ''
}

/** Da 0 a 4 per la barra sotto il campo. Zero vuol dire che così non va. */
export function forzaPassword(pw: string, nome = ''): number {
  if (problemaPassword(pw, nome)) return 0
  const tipi = [/[a-z]/, /[A-Z]/, /\d/, /[^a-zA-Z0-9]/].filter((r) => r.test(pw)).length
  return 1 + Number(pw.length >= 14) + Number(pw.length >= 18 || tipi >= 3) + Number(new Set(pw.toLowerCase()).size >= 10)
}

import { perCorso } from '../corsi/attivo'
import type { Corso } from '../corsi/tipi'
import { hashStr } from '../lib/daily'
import { makeRng } from '../lib/rng'

/*
  Le domande delle sfide online. Il testo sta nell'app, il database conosce soltanto
  l'identificativo e quale risposta è giusta (la parte in fondo a supabase/schema.sql).
  L'identificativo finisce con un'impronta del contenuto: se una domanda cambia,
  cambia anche lui, e il database non può correggere un testo diverso da quello letto.
  Dopo aver toccato le domande: `npm run banca`, poi si riesegue lo schema.
*/
export interface DomandaSfida {
  id: string
  ch: number
  q: string
  o: string[]
  ok: number
  why: string
}

const conId = (base: string, d: Omit<DomandaSfida, 'id'>): DomandaSfida => ({ id: `${base}.${hashStr(JSON.stringify([d.q, d.o, d.ok])).toString(36)}`, ...d })

/** Domande che si leggono e si risolvono in meno di un minuto. */
export const breve = (q: string, o: string[]) => q.length <= 130 && !q.includes('```') && !q.includes('begin{') && o.every((x) => x.length <= 46 && !x.includes('begin{'))

function quesiti(c: Corso): DomandaSfida[] {
  return c.quesiti.filter((q) => breve(q.q, q.o)).map((q) => conId(q.id, { ch: q.ch, q: q.q, o: q.o, ok: q.ok, why: q.why }))
}

/** Dove il corso non ha una banca di domande: vero o falso, più gli esercizi a scelta senza figura. */
const PER_TIPO = 8
function daEsercizi(c: Corso): DomandaSfida[] {
  const viste = new Set<string>()
  const out: DomandaSfida[] = []
  const metti = (base: string, d: Omit<DomandaSfida, 'id'>) => {
    const chiave = JSON.stringify([d.q, [...d.o].sort()])
    if (viste.has(chiave)) return
    viste.add(chiave)
    out.push(conId(base, d))
  }
  for (const [ch, t, vera, why] of c.facts) metti(`v${hashStr(t).toString(36).slice(0, 5)}`, { ch, q: `**Vero o falso?** ${t}`, o: ['Vero', 'Falso'], ok: vera ? 0 : 1, why })
  for (const g of c.generators) {
    const prima = out.length
    for (let s = 1; s <= 60 && out.length < prima + PER_TIPO; s++) {
      const e = g.gen(makeRng(s))
      if (e.kind !== 'choice' || e.view || e.options!.length < 2) continue
      metti(`${g.id}-${s}`, { ch: g.chapter, q: e.prompt, o: e.options!, ok: e.answer as number, why: e.explain })
    }
  }
  return out
}

export const domande = perCorso<Map<string, DomandaSfida>>((c) => new Map((c.quesiti.length ? quesiti(c) : daEsercizi(c)).map((d) => [d.id, d])))

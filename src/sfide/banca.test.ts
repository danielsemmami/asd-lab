import { describe, expect, it } from 'vitest'
// @ts-expect-error modulo di servizio senza tipi
import { aggiorna, leggiSchema, scriviSchema } from '../../scripts/supabase-locale.mjs'
import { asd } from '../corsi/asd'
import { attiva } from '../corsi/attivo'
import { calcolo } from '../corsi/calcolo'
import { domande } from './banca'

/*
  Le risposte giuste stanno anche nel database. Questo test tiene le due copie uguali;
  con `npm run banca` riscrive la parte in fondo allo schema.
*/
const CORSI = [
  { c: asd, quante: 7, secondi: 45 },
  { c: calcolo, quante: 7, secondi: 60 },
]
const [INIZIO, FINE] = ['-- BANCA INIZIO\n', '-- BANCA FINE']

function sql() {
  const righe = [`insert into privato.corsi (id, quante, secondi) values ${CORSI.map(({ c, quante, secondi }) => `('${c.scheda.id}', ${quante}, ${secondi})`).join(', ')}`, 'on conflict (id) do update set quante = excluded.quante, secondi = excluded.secondi;', 'update privato.banca set attiva = false where attiva;']
  for (const { c } of CORSI) {
    attiva(c)
    const voci = [...domande().values()].map((d) => `${d.id}:${d.ch}:${d.o.length}:${d.ok}`)
    righe.push('insert into privato.banca (corso, id, capitolo, risposte, giusta)', `select '${c.scheda.id}', split_part(v, ':', 1), split_part(v, ':', 2)::smallint, split_part(v, ':', 3)::smallint, split_part(v, ':', 4)::smallint from unnest(string_to_array('`)
    let riga = ''
    for (const v of voci) {
      if (riga.length + v.length > 150) {
        righe.push(riga)
        riga = ''
      }
      riga += `${riga ? ' ' : ''}${v}`
    }
    righe.push(riga, `', ' ')) v`)
    righe.push('on conflict (corso, id) do update set capitolo = excluded.capitolo, risposte = excluded.risposte, giusta = excluded.giusta, attiva = true;')
  }
  // una sola riga di testo per lista: gli a capo dentro le virgolette diventano spazi
  return `${righe.join('\n').replace(/string_to_array\('\n([^']*)\n', ' '\)/g, (_, x: string) => `string_to_array(replace('${x}', E'\\n', ' '), ' ')`)}\n`
}

describe('banca delle sfide', () => {
  for (const { c, quante } of CORSI)
    it(`${c.scheda.id}: domande valide e abbastanza per ogni argomento`, () => {
      attiva(c)
      const tutte = [...domande().values()]
      expect(tutte.length).toBeGreaterThan(120)
      expect(new Set(tutte.map((d) => d.id)).size).toBe(tutte.length)
      for (const d of tutte) {
        expect(d.id, d.id).toMatch(/^[a-z0-9._-]{3,60}$/)
        expect(d.o.length, d.id).toBeGreaterThanOrEqual(2)
        expect(new Set(d.o).size, d.id).toBe(d.o.length)
        expect(d.o[d.ok], d.id).toBeTruthy()
        expect(d.q.length, d.id).toBeLessThan(420)
      }
      for (const a of c.aree) expect(tutte.filter((d) => a.ch.includes(d.ch)).length, a.nome).toBeGreaterThanOrEqual(quante * 2)
    })
  it('lo schema del database ha le stesse risposte', () => {
    const testo: string = leggiSchema()
    const [a, b] = [testo.indexOf(INIZIO) + INIZIO.length, testo.indexOf(FINE)]
    if (aggiorna) scriviSchema(testo.slice(0, a) + sql() + testo.slice(b))
    else expect(testo.slice(a, b), 'le domande sono cambiate: npm run banca').toBe(sql())
  })
})

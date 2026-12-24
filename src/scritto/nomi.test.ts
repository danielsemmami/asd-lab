import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { inline } from '../components/Md'
import { ConNome } from '../components/Tex'
import { asd } from '../corsi/asd'
import { attiva } from '../corsi/attivo'
import { crea } from './genera'

attiva(asd)

/** Le parole che restano togliendo le formule disegnate, cioè quello che sente chi ascolta la pagina. */
function letto(s: string): string {
  let html = renderToStaticMarkup(createElement(ConNome, { s, children: inline(s) }))
  for (let i = html.indexOf('<span class="katex'); i >= 0; i = html.indexOf('<span class="katex')) {
    let aperti = 0
    let j = i
    do {
      const m = /<(\/?)span\b[^>]*>/g
      m.lastIndex = j
      const x = m.exec(html)!
      aperti += x[1] ? -1 : 1
      j = m.lastIndex
    } while (aperti)
    html = html.slice(0, i) + html.slice(j)
  }
  return html.replace(/<[^>]+>/g, '').trim()
}

describe('le risposte da scegliere', () => {
  it('hanno tutte un nome da leggere ad alta voce', () => {
    const mute = new Set<string>()
    for (const f of asd.scritto!.famiglie)
      for (let v = 0; v < f.varianti.length; v++)
        for (let seme = 1; seme <= 12; seme++)
          for (const p of crea(asd.scritto!, f, seme, v).s.passi)
            if (p.k === 'scelta' || p.k === 'molte') for (const o of p.opz) if (!letto(o)) mute.add(`${f.id}: ${o}`)
    expect([...mute]).toEqual([])
  })
})

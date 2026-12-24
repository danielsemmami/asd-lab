import { describe, expect, it } from 'vitest'
import { cambiaSegno } from './tastiera'

const file = Object.entries(import.meta.glob<string>('/src/**/*.tsx', { query: '?raw', import: 'default', eager: true }))

describe('numeri negativi su iPhone', () => {
  it('mette e toglie il meno', () => {
    expect(['', '3', ' 3,5', '-3', '−3', ' - 3'].map(cambiaSegno)).toEqual(['-', '-3', '-3,5', '3', '3', '3'])
  })
  it('ogni campo con la tastiera dei numeri sa come scrivere il meno', () => {
    expect(file.length).toBeGreaterThan(50)
    expect(file.filter(([, t]) => t.includes("'decimal'") && !t.includes('<CambiaSegno')).map(([f]) => f)).toEqual([])
  })
  it('nessun campo ha il testo sotto i 16 pixel, altrimenti Safari ingrandisce la pagina', () => {
    const piccoli = file.flatMap(([f, t]) =>
      [...t.matchAll(/<(?:input|textarea|select)\b/g)].flatMap((m) => {
        let i = m.index + m[0].length
        for (let g = 0; i < t.length; i++) {
          if (t[i] === '{') g++
          else if (t[i] === '}') g--
          else if (t[i] === '>' && !g && t[i - 1] !== '=') break
        }
        const tag = t.slice(m.index, i)
        return !/type="(checkbox|radio|range|file|hidden)"/.test(tag) && /\btext-(xs|sm|\[1[0-5](\.\d+)?px\])/.test(tag) ? [`${f}:${t.slice(0, m.index).split('\n').length}`] : []
      }),
    )
    expect(piccoli).toEqual([])
  })
})

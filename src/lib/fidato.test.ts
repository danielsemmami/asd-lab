import katex from 'katex'
import { describe, expect, it } from 'vitest'
import { htmlDiKatex, regole } from './fidato'

describe('HTML già scritto', () => {
  it('lascia passare le formule', () => {
    for (const f of ['x^2', '\\sqrt{x}', '\\begin{pmatrix}1&2\\\\3&4\\end{pmatrix}', '\\text{ one = due }', 'a < b > c', '\\overline{AB}', '\\text{<script>alert(1)</script>}']) {
      const h = katex.renderToString(f, { throwOnError: false, output: 'htmlAndMathml' })
      expect(htmlDiKatex(h)).toBe(h)
    }
  })
  it('ferma tutto il resto', () => {
    for (const h of ['<script>x</script>', '<img src=x onerror=alert(1)>', '<span onclick="x()">a</span>', '<a href="javascript:x">b</a>', '<svg><use href="#x"/></svg>', '<iframe src="https://altro.it"></iframe>', '<svg/onload=alert(1)>', '<style>*{}</style>']) expect(() => regole.createHTML(h), h).toThrow()
  })
  it('conosce un solo service worker', () => {
    expect(regole.createScriptURL('./sw.js')).toBe('./sw.js')
    for (const u of ['https://altro.it/sw.js', '../sw.js', 'sw.js?x', 'data:text/javascript,1']) expect(() => regole.createScriptURL(u), u).toThrow()
  })
})

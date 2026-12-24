import { describe, expect, it } from 'vitest'
import { tex } from '../prova'
import { cifreT, formula, provaFormula } from './espressione'

describe('formule scritte a mano', () => {
  const casi: [string, number, number, number][] = [
    // testo, x, valore, derivata
    ['x^2 - 2', 3, 7, 6],
    ['2x + 1', 4, 9, 2],
    ['3sin(x)', 0, 0, 3],
    ['x sin x', Math.PI / 2, Math.PI / 2, 1],
    ['-x^2', 3, -9, -6],
    ['(-x)^2', 3, 9, 6],
    ['2^3^2', 1, 512, 0],
    ['x^3 + 4x^2 - 10', 1.5, 2.375, 18.75],
    ['e^x', 0, 1, 1],
    ['exp(-x)', 0, 1, -1],
    ['ln(x)', 1, 0, 1],
    ['log(x)', 1, 0, 1],
    ['sqrt(x)', 4, 2, 0.25],
    ['√x', 4, 2, 0.25],
    ['|x - 3|', 1, 2, -1],
    ['2|x|', -4, 8, -2],
    ['|x| + |x-1|', 3, 5, 2],
    ['(4x-7)/(x-2)', 1, 3, -1],
    ['cos(x) - x', 0, 1, -1],
    ['sin^2(x)', Math.PI / 4, 0.5, 1],
    ['x(x+1)', 2, 6, 5],
    ['0,5x', 2, 1, 0.5],
    ['x**2', 5, 25, 10],
    ['2·x − 1', 5, 9, 2],
    ['1/x', 2, 0.5, -0.25],
    ['x^-1', 2, 0.5, -0.25],
    ['2^x', 3, 8, 8 * Math.LN2],
    ['pi x', 1, Math.PI, Math.PI],
    ['sen(x)', 0, 0, 1],
    ['x²', 3, 9, 6],
    ['1 - 2 - 3', 0, -4, 0],
    ['8/4/2', 0, 1, 0],
    ['--x', 2, 2, 1],
  ]
  for (const [s, x, v, d] of casi)
    it(s, () => {
      const f = formula(s)
      expect(f.f(x)).toBeCloseTo(v, 10)
      expect(f.d(x)[0]).toBeCloseTo(d, 10)
      tex(f.tex, s)
    })
  it('derivate parziali uguali a quelle numeriche', () => {
    for (const s of ['x^2 y - 3x y^3', 'sin(x y) + exp(x - y)', '(1-x)^2 + 5(y-x^2)^2', 'sqrt(x^2 + y^2 + 1)/(1 + y^2)', 'x^y']) {
      const f = formula(s, ['x', 'y'])
      const [x, y, h] = [1.3, 0.7, 1e-6]
      const [a, b] = f.d(x, y)
      expect(a).toBeCloseTo((f.f(x + h, y) - f.f(x - h, y)) / (2 * h), 5)
      expect(b).toBeCloseTo((f.f(x, y + h) - f.f(x, y - h)) / (2 * h), 5)
      tex(f.tex, s)
    }
  })
  it('conta come una macchina con poche cifre', () => {
    expect(cifreT(2 / 3, 3)).toBe(0.666)
    expect(cifreT(2 / 3, 3, false)).toBe(0.667)
    expect(cifreT(-0.019996, 4)).toBe(-0.01999)
    expect(cifreT(12345, 1)).toBe(10000)
    expect(cifreT(0.3, 5)).toBe(0.3)
    // sottrazione fra numeri vicini: con 4 cifre restano solo cifre sbagliate
    expect(formula('sqrt(x + 1) - sqrt(x)').conT(4)(1000)).toBeCloseTo(0.01, 10)
    expect(formula('1/(sqrt(x + 1) + sqrt(x))').conT(4)(1000)).toBeCloseTo(0.0158, 4)
  })
  it('scrive formule leggibili', () => {
    expect(formula('2x^2 - (x - 1)').tex).toBe('2x^{2} - (x - 1)')
    expect(formula('-(x+1)').tex).toBe('-(x + 1)')
    expect(formula('(x+1)^2').tex).toBe('(x + 1)^{2}')
    expect(formula('1/(x+1)').tex).toBe('\\frac{1}{x + 1}')
  })
  it('spiega gli errori senza eseguire niente', () => {
    for (const s of ['', 'x +', '(x', 'x)', 'alert(1)', 'constructor', '__proto__', 'x;y', 'window', 'x = 2', 'sin', '1 2 +', '|x', 'y^2', 'toString', '`x`', '[1]', 'x'.repeat(300)]) {
      const r = provaFormula(s)
      expect(r.ok, s).toBeNull()
      expect(r.errore!.length, s).toBeGreaterThan(8)
    }
  })
})

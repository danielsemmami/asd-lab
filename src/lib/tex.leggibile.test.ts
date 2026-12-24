import { describe, expect, it } from 'vitest'
import { leggibile, nomeFormula } from './tex'

describe('formule dette a parole', () => {
  it('traduce i segni più comuni', () => {
    expect(leggibile('$x^2$')).toBe('x alla 2')
    expect(leggibile('$\\frac{1}{2}$')).toBe('1 fratto 2')
    expect(leggibile('$\\sqrt{x_{k}}$')).toBe('radice di x k')
    expect(leggibile('$A^T A$')).toBe('A trasposta A')
    expect(leggibile('$\\Theta(n \\log n)$')).toBe('Theta (n log n)')
    expect(leggibile('$a \\le b$')).toBe('a minore o uguale a b')
  })
  it('dà un nome solo a chi non ha parole', () => {
    expect(nomeFormula('$x^2$')).toBe('x alla 2')
    expect(nomeFormula('Quando $x = 2$')).toBeUndefined()
    expect(nomeFormula('Bisezione')).toBeUndefined()
    expect(nomeFormula('O(n²)')).toBe('O(n alla 2 )')
    expect(nomeFormula('`n/2`')).toBe('n/2')
    expect(nomeFormula('`heapify`')).toBeUndefined()
    expect(nomeFormula('Costa O(n²) in ogni caso')).toBeUndefined()
  })
})

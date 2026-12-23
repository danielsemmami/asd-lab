import { describe, expect, it } from 'vitest'
import { leggiNumero } from './numero'

describe('numeri scritti a mano', () => {
  const casi: [string, number][] = [
    ['3', 3], ['-2', -2], ['−2', -2], ['0,75', 0.75], ['.5', 0.5], ['3/4', 0.75], ['-2/3', -2 / 3], ['1.5e-3', 0.0015], ['10^-3', 0.001], ['10^(-3)', 0.001],
    ['2·10^-4', 2e-4], ['2*10^-4', 2e-4], ['3 x 10^2', 300], ['10⁻³', 0.001], ['√2', Math.SQRT2], ['3√5', 3 * Math.sqrt(5)], ['sqrt(40)', Math.sqrt(40)], ['1/√2', 1 / Math.SQRT2], ['2/2^8', 2 / 256], ['+4', 4], ['∞', Infinity],
  ]
  it.each(casi)('%s', (t, v) => expect(leggiNumero(t)).toBeCloseTo(v, 12))
  it.each(['', 'ciao', '1/2/3', '1..2', '--3', '3+4', '1/', 'alert(1)', '9'.repeat(60)])('rifiuta %s', (t) => expect(leggiNumero(t)).toBeNaN())
})

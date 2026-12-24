import { describe, expect, it } from 'vitest'

const sorgenti = import.meta.glob<string>('../**/*.tsx', { query: '?raw', import: 'default', eager: true })

/** I componenti di un file, uno per pezzo: ognuno comincia a inizio riga. */
const componenti = (testo: string) => testo.split(/^(?=(?:export )?(?:default )?(?:const|function) )/m)

/** Chi fa entrare e uscire le carte non può tenere anche la loro posizione: la condividerebbero, e quella nuova seguirebbe quella che se ne va. */
const condivide = (testo: string) => componenti(testo).filter((c) => c.includes('<AnimatePresence') && /\buseMotionValue\(/.test(c))

describe('carte che entrano ed escono', () => {
  it('ognuna ha la sua posizione', () => {
    const file = Object.entries(sorgenti)
    expect(file.filter(([, t]) => t.includes('useMotionValue(')).length).toBeGreaterThan(2)
    expect(file.filter(([, t]) => condivide(t).length).map(([f]) => f)).toEqual([])
  })

  it('il controllo riconosce una posizione in comune', () => {
    expect(condivide('export function Mazzo() {\n  const x = useMotionValue(0)\n  return <AnimatePresence><motion.div key={i} style={{ x }} /></AnimatePresence>\n}')).toHaveLength(1)
    expect(condivide('function Carta() {\n  const x = useMotionValue(0)\n}\n\nexport function Mazzo() {\n  return <AnimatePresence><Carta key={i} /></AnimatePresence>\n}')).toHaveLength(0)
  })
})

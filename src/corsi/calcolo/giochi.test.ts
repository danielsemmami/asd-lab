import { describe, expect, it } from 'vitest'
import { bodyOf, codeOf, firstError, freeStarts, makePieces } from '../../arena/pezzi'
import { nextSteps } from '../../arena/prove'
import { makeRng } from '../../lib/rng'
import { attiva } from '../attivo'
import { calcolo } from '.'
import { algorithms } from './algorithms'
import { BUGS } from './content/bugs'
import { aree, chapters } from './content/capitoli'
import { FATTI } from './content/fatti'
import { FORMATI, SETTIMANE } from './content/formati'
import { FORMULARIO } from './content/formulario'
import { MISTERI } from './content/misteri'
import { PUZZLE } from './content/puzzle'
import { QUESITI } from './content/quesiti'
import { RAGIONAMENTI } from './content/ragionamenti'
import { traguardi } from './content/traguardi'
import { CORTE, lampo } from './lampo'
import { testo } from './prova'

attiva(calcolo)
const capitoli = chapters.map((c) => c.n)
const nomi = new Map(algorithms.map((a) => [a.id, a.name]))

describe('vero o falso', () => {
  it('testi leggibili, nessun doppione, tutti i capitoli', () => {
    FATTI.forEach(([, t, , why]) => {
      testo(t, t)
      testo(why, t)
      expect(why.length, t).toBeGreaterThan(15)
      expect(t.length, t).toBeLessThan(190)
    })
    expect(new Set(FATTI.map((f) => f[1])).size).toBe(FATTI.length)
    for (const n of capitoli) {
      const f = FATTI.filter((x) => x[0] === n)
      expect(f.length, `capitolo ${n}`).toBeGreaterThanOrEqual(7)
      expect(new Set(f.map((x) => x[2])).size, `capitolo ${n} ha sia veri sia falsi`).toBe(2)
    }
  })
  it('veri e falsi si equivalgono', () => {
    const q = FATTI.filter((f) => f[2]).length / FATTI.length
    expect(q).toBeGreaterThan(0.4)
    expect(q).toBeLessThan(0.6)
  })
})

describe('caccia al bug', () => {
  for (const b of BUGS)
    it(`${b.algo}: ${b.ok}`, () => {
      expect(nomi.has(b.algo)).toBe(true)
      const righe = codeOf(b.algo)
      expect(righe.filter((l) => l.includes(b.ok)).length, 'la riga giusta è una sola').toBe(1)
      const src = righe.find((l) => l.includes(b.ok))!
      expect(righe, 'la riga sbagliata non è già nel codice').not.toContain(src.replace(b.ok, b.ko))
      expect(new Set([b.ok, b.ko, ...b.alt]).size).toBe(4)
      expect(b.why.length).toBeGreaterThan(40)
      testo(b.why, b.algo)
    })
  it('ogni metodo ha almeno un bug', () => {
    for (const a of algorithms) expect(BUGS.some((b) => b.algo === a.id), a.id).toBe(true)
  })
})

describe('codice a pezzi', () => {
  for (const p of PUZZLE)
    it(p.id, () => {
      expect(nomi.has(p.algo)).toBe(true)
      const { body } = bodyOf(p.algo, p.fn)
      expect(body.length).toBeGreaterThanOrEqual(3)
      const giuste = body.map((l) => l.text)
      expect(freeStarts(p, body).every((s) => s >= 0), 'gruppi scambiabili trovati').toBe(true)
      expect(firstError(p, body, giuste)).toBe(-1)
      const r = makeRng(7)
      for (let k = 0; k < 40; k++) {
        const pezzi = makePieces(p, r, 2)
        const vere = pezzi.filter((x) => !x.fake).map((x) => x.text)
        expect([...vere].sort()).toEqual([...giuste].sort())
        expect(firstError(p, body, vere)).toBeGreaterThanOrEqual(0)
        for (const f of pezzi.filter((x) => x.fake)) expect(giuste).not.toContain(f.text)
      }
      freeStarts(p, body).forEach((s, g) => {
        if ((p.free![g].before ?? []).some(([a, b]) => a === 0 && b === 1)) return
        const x = [...giuste]
        ;[x[s], x[s + 1]] = [x[s + 1], x[s]]
        expect(firstError(p, body, x)).toBe(-1)
      })
    })
})

describe('ragionamenti a pezzi', () => {
  for (const p of RAGIONAMENTI)
    it(p.id, () => {
      testo(p.t, p.id)
      testo(p.title, p.id)
      expect(p.steps.length).toBeGreaterThanOrEqual(4)
      p.steps.forEach((s) => testo(s, p.id))
      expect(p.fakes.length).toBeGreaterThanOrEqual(2)
      p.fakes.forEach(([f, why]) => {
        testo(f, p.id)
        testo(why, p.id)
        expect(p.steps).not.toContain(f)
        expect(why.length).toBeGreaterThan(20)
      })
      expect(new Set([...p.steps, ...p.fakes.map((f) => f[0])]).size).toBe(p.steps.length + p.fakes.length)
      // i gruppi liberi sono passi vicini e la soluzione si può sempre completare
      for (const g of p.free) expect(g).toEqual(g.map((_, i) => g[0] + i))
      const messi: number[] = []
      while (messi.length < p.steps.length) messi.push(nextSteps(p, messi)[0])
      expect(messi).toEqual(p.steps.map((_, i) => i))
    })
  it('coprono tutti i capitoli', () => {
    expect(new Set(RAGIONAMENTI.map((p) => p.ch)).size).toBe(13)
    expect(new Set(RAGIONAMENTI.map((p) => p.id)).size).toBe(RAGIONAMENTI.length)
  })
})

describe('indovinelli', () => {
  it('cinque indizi diversi che non dicono il nome', () => {
    for (const m of MISTERI) {
      expect(nomi.has(m.algo), m.algo).toBe(true)
      expect(new Set(m.clues).size).toBe(5)
      m.clues.forEach((c) => testo(c, m.algo))
      expect(m.clues.join(' ').toLowerCase()).not.toContain(nomi.get(m.algo)!.toLowerCase())
    }
    expect(new Set(MISTERI.map((m) => m.algo)).size).toBe(algorithms.length)
  })
})

describe('domande lampo', () => {
  it('corte, con la risposta giusta al suo posto', () => {
    expect(CORTE.length).toBeGreaterThan(80)
    const r = makeRng(3)
    for (let k = 0; k < 400; k++) {
      const d = lampo(r, [], new Set())!
      const q = QUESITI.find((x) => x.id === d.id)!
      expect(d.opts[d.ok]).toBe(q.o[q.ok])
      expect([...d.opts].sort()).toEqual([...q.o].sort())
    }
  })
  it('non ripete quelle già viste e copre ogni area', () => {
    for (const a of aree) {
      const usate = new Set<string>()
      let n = 0
      for (let d = lampo(makeRng(9), a.ch, usate); d; d = lampo(makeRng(9 + n), a.ch, usate)) {
        expect(usate.has(d.id)).toBe(false)
        usate.add(d.id)
        n++
      }
      expect(n, a.nome).toBeGreaterThanOrEqual(8)
    }
  })
})

describe('formulario', () => {
  it('formule valide in ogni capitolo', () => {
    expect(FORMULARIO.map((x) => x.ch)).toEqual(capitoli)
    for (const { ch, voci } of FORMULARIO) {
      expect(voci.length).toBeGreaterThanOrEqual(4)
      for (const v of voci) {
        testo(`$${v.f}$`, `formulario ${ch} ${v.n}`)
        testo(v.t, `formulario ${ch} ${v.n}`)
        testo(v.n)
      }
      expect(new Set(voci.map((v) => v.n)).size).toBe(voci.length)
    }
  })
})

describe('catalogo', () => {
  it('formati e settimane', () => {
    expect(new Set(FORMATI.map((f) => f.id)).size).toBe(FORMATI.length)
    for (const f of FORMATI) expect(f.desc.length, f.id).toBeGreaterThan(25)
    for (const s of SETTIMANE) for (const c of s.chapters) expect(capitoli).toContain(c)
    expect(new Set(SETTIMANE.flatMap((s) => s.chapters)).size).toBe(13)
  })
  it('traguardi con un id solo', () => {
    expect(new Set(traguardi.map((t) => t.id)).size).toBe(traguardi.length)
    traguardi.forEach((t) => testo(t.desc, t.id))
  })
})

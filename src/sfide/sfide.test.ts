import { beforeAll, describe, expect, it } from 'vitest'
// @ts-expect-error modulo di servizio senza tipi
import { come as comeJs, creaDb, leggiSchema } from '../../scripts/supabase-locale.mjs'
import type { Stato } from './rete'

/* Le sfide sullo schema vero: prima una partita come si deve, poi chi prova a barare. */
type Riga = Record<string, unknown>
let db: { query: (q: string, v?: unknown[]) => Promise<{ rows: Riga[] }> }
type Chi = { sub: string } | null
const come = (chi: Chi, sql: string, v: unknown[] = []): Promise<Riga[]> => comeJs(db, chi, sql, v)
const persona = async (nome: string) => ({ sub: (await db.query('insert into auth.users (email) values ($1) returning id', [`${nome}@danielsemmami.github.io`])).rows[0].id as string })
const crea = (chi: Chi, tipo: string, nome: string | null = null, materia = 'calcolo', argomenti: number[] = []) => come(chi, 'select public.sfida_crea($1, $2, $3, $4) as x', [materia, tipo, nome, argomenti]).then((r) => r[0].x as string)
const apri = (chi: Chi, id: string, parti = false) => come(chi, 'select public.sfida_apri($1, $2) as x', [id, parti]).then((r) => r[0].x as Stato)
const rispondi = (chi: Chi, id: string, n: number | null, scelta: number | null) => come(chi, 'select public.sfida_rispondi($1, $2, $3) as x', [id, n, scelta]).then((r) => r[0].x as Stato)
const mie = (chi: Chi) => come(chi, 'select public.sfide_mie() as x').then((r) => r[0].x as { sfide: Riga[]; punti: Record<string, { punti: number; giocate: number; vinte: number; pari: number }>; in_classifica: boolean })
const chiave = async (corso: string) => Object.fromEntries((await db.query('select id, giusta from privato.banca where corso = $1', [corso])).rows.map((r) => [r.id, r.giusta])) as Record<string, number>
let giuste: Record<string, number>
/** Gioca un turno intero azzeccando le prime `quante` risposte. */
async function gioca(chi: Chi, id: string, quante: number) {
  let s = await apri(chi, id, true)
  for (let n = 0; n < s.quante; n++) {
    const ok = giuste[s.domande![n]]
    s = await rispondi(chi, id, n, n < quante ? ok : (ok + 1) % 2)
  }
  return s
}
let ada: { sub: string }
let bob: { sub: string }
let eva: { sub: string }

beforeAll(async () => {
  db = await creaDb()
  ;[ada, bob, eva] = [await persona('ada'), await persona('bob'), await persona('eva')]
  giuste = await chiave('calcolo')
})

describe('una sfida per nome', () => {
  it('dall’invito al risultato', async () => {
    const id = await crea(ada, 'nome', ' Bob ')
    const prima = await apri(ada, id)
    expect(prima).toMatchObject({ stato: 'aperta', quante: 7, domande: null, mia: true, io: { nome: 'ada', iniziato: false }, altro: { nome: 'bob', c_e: true, iniziato: false } })
    expect((await mie(bob)).sfide[0]).toMatchObject({ id, altro: 'ada', mia: false, iniziato: false })

    const a = await gioca(ada, id, 5)
    expect(a.io.finito).toBe(true)
    expect(a.stato).toBe('aperta')
    expect(a.io.mosse.filter((m) => m[1] > 0)).toHaveLength(5)
    // subito giuste: cento punti più quasi tutto il premio per la velocità
    expect(a.io.mosse[0][1]).toBeGreaterThan(145)
    // bob vede che ada ha finito ma non quanto ha fatto
    const daBob = (await mie(bob)).sfide[0]
    expect(daBob).toMatchObject({ suo_finito: true, suoi: null })
    expect((await apri(bob, id)).altro.mosse).toEqual([])

    const b = await gioca(bob, id, 6)
    expect(b).toMatchObject({ stato: 'finita', esito: 'vinta', variazione: 16 })
    expect(b.altro.mosse).toHaveLength(7)
    expect(await apri(ada, id)).toMatchObject({ stato: 'finita', esito: 'persa', variazione: -16 })
    expect((await mie(bob)).punti.calcolo).toEqual({ punti: 1016, giocate: 1, vinte: 1, pari: 0 })
    expect((await mie(ada)).punti.calcolo).toEqual({ punti: 984, giocate: 1, vinte: 0, pari: 0 })
  })
  it('le domande sono uguali per tutti e due e di capitoli diversi', async () => {
    const id = await crea(ada, 'nome', 'eva')
    const a = await apri(ada, id, true)
    const e = await apri(eva, id, true)
    expect(a.domande).toEqual(e.domande)
    const cap = await db.query('select count(distinct capitolo)::int as n from privato.banca where corso = $1 and id = any($2)', ['calcolo', a.domande])
    expect(cap.rows[0].n).toBe(7)
  })
  it('mentre si gioca si vede l’altro solo fino al proprio punto', async () => {
    const id = await crea(bob, 'nome', 'eva')
    const s = await apri(bob, id, true)
    await rispondi(bob, id, 0, giuste[s.domande![0]])
    await rispondi(bob, id, 1, giuste[s.domande![1]])
    expect((await apri(eva, id, true)).altro).toMatchObject({ fatte: 2, mosse: [] })
    const e = await rispondi(eva, id, 0, 0)
    expect(e.altro.mosse).toHaveLength(1)
    expect(e.altro.mosse[0][0]).toBeNull() // quanto ha preso sì, che cosa ha risposto no
  })
  it('un argomento solo prende domande solo da lì', async () => {
    const id = await crea(ada, 'link', null, 'calcolo', [10, 11])
    const s = await apri(ada, id, true)
    const cap = await db.query('select distinct capitolo from privato.banca where corso = $1 and id = any($2)', ['calcolo', s.domande])
    expect(cap.rows.every((r) => [10, 11].includes(r.capitolo as number))).toBe(true)
  })
  it('funziona anche nell’altro corso', async () => {
    const id = await crea(ada, 'link', null, 'asd')
    expect(await apri(ada, id, true)).toMatchObject({ corso: 'asd', quante: 7, secondi: 45 })
  })
})

describe('link e avversari a caso', () => {
  it('dal link entra uno solo, e chi guarda non occupa il posto', async () => {
    const id = await crea(ada, 'link')
    expect(await apri(bob, id)).toMatchObject({ stato: 'invito', altro: { nome: 'ada' }, domande: null })
    expect(await apri(eva, id)).toMatchObject({ stato: 'invito' })
    expect((await apri(eva, id, true)).io.iniziato).toBe(true)
    await expect(apri(bob, id)).rejects.toThrow(/non-trovata/)
    await expect(apri(bob, id, true)).rejects.toThrow(/non-trovata/)
  })
  it('il secondo che cerca entra nella sfida del primo', async () => {
    const [c, d] = [await persona('caso_uno'), await persona('caso_due')]
    const id = await crea(c, 'caso')
    expect(await crea(c, 'caso')).toBe(id) // chi preme due volte non sfida sé stesso
    expect(await crea(d, 'caso')).toBe(id)
    expect(await apri(d, id)).toMatchObject({ stato: 'aperta', altro: { nome: 'caso_uno' } })
    expect(await crea(await persona('caso_tre'), 'caso')).not.toBe(id)
  })
})

describe('chi prova a barare', () => {
  it('non salta domande, non cambia risposta, non risponde due volte', async () => {
    const id = await crea(ada, 'link')
    const s = await apri(ada, id, true)
    await expect(rispondi(ada, id, 1, 0)).rejects.toThrow(/non valida/)
    const sbagliata = (giuste[s.domande![0]] + 1) % 2
    const uno = await rispondi(ada, id, 0, sbagliata)
    const due = await rispondi(ada, id, 0, giuste[s.domande![0]])
    expect(due.io.mosse).toEqual(uno.io.mosse)
    expect(due.io.mosse[0][1]).toBe(0)
    for (const [n, r] of [[-1, 0], [7, 0], [1, 9], [1, -2], [null, 0], [1, null]] as [number | null, number | null][]) await expect(rispondi(ada, id, n, r)).rejects.toThrow()
    expect((await apri(ada, id)).io.mosse).toHaveLength(1)
  })
  it('non risponde prima di cominciare né dopo aver finito', async () => {
    const id = await crea(ada, 'link')
    await expect(rispondi(ada, id, 0, 0)).rejects.toThrow(/non valida/)
    const s = await gioca(ada, id, 2)
    await expect(rispondi(ada, id, 7, 0)).rejects.toThrow(/non valida/)
    expect((await rispondi(ada, id, 3, giuste[s.domande![3]])).io.mosse).toEqual(s.io.mosse)
  })
  it('non entra nelle sfide degli altri', async () => {
    const id = await crea(ada, 'nome', 'bob')
    await expect(apri(eva, id)).rejects.toThrow(/non-trovata/)
    await expect(apri(eva, id, true)).rejects.toThrow(/non-trovata/)
    await expect(rispondi(eva, id, 0, 0)).rejects.toThrow(/non-trovata/)
    expect((await come(eva, 'select public.sfida_lascia($1) as x', [id]))[0].x).toBe(false)
    expect((await mie(eva)).sfide.some((s) => s.id === id)).toBe(false)
    // una sfida che non esiste risponde allo stesso modo
    await expect(apri(eva, '00000000-0000-4000-8000-000000000000')).rejects.toThrow(/non-trovata/)
  })
  it('il tempo lo tiene il database', async () => {
    const id = await crea(ada, 'link')
    const s = await apri(ada, id, true)
    await db.query(`update privato.turni set iniziato = now() - interval '33 seconds' where sfida = $1`, [id])
    const a = await rispondi(ada, id, 0, giuste[s.domande![0]])
    expect(a.io.mosse[0][1]).toBeGreaterThan(120)
    expect(a.io.mosse[0][1]).toBeLessThan(130) // metà del premio
    await db.query(`update privato.mosse set quando = now() - interval '70 seconds' where sfida = $1`, [id])
    expect((await rispondi(ada, id, 1, giuste[s.domande![1]])).io.mosse[1][1]).toBe(0) // giusta ma tardi
  })
  it('chi non è entrato non fa nulla', async () => {
    for (const q of [`select public.sfida_crea('calcolo', 'link')`, 'select public.sfide_mie()', `select public.sfide_classifica('calcolo')`, 'select public.sfide_preferenze(true, true)', `select public.sfida_apri('00000000-0000-4000-8000-000000000000')`]) await expect(come(null, q)).rejects.toThrow(/permission denied/)
  })
  it('richieste storte e SQL injection non passano', async () => {
    const prima = (await db.query('select count(*)::int as n from privato.sfide')).rows[0].n
    for (const v of [`' or '1'='1`, `bob'; drop table privato.sfide; --`, `%`, `b_b`, `bob@danielsemmami.github.io`, `$$; select 1; $$`, '', null]) await expect(crea(ada, 'nome', v)).rejects.toThrow(/sconosciuto/)
    for (const [m, t] of [[`calcolo'; drop table privato.banca; --`, 'link'], ['calcolo', `link' --`], ['niente', 'link'], ['calcolo', 'altro']]) await expect(crea(ada, t, null, m)).rejects.toThrow(/non valida/)
    await expect(crea(ada, 'link', null, 'calcolo', Array.from({ length: 31 }, () => 1))).rejects.toThrow(/non valida/)
    await expect(crea(ada, 'link', null, 'calcolo', [99])).rejects.toThrow(/poche-domande/)
    await expect(crea(ada, 'nome', 'ada')).rejects.toThrow(/te-stesso/)
    expect((await db.query('select count(*)::int as n from privato.sfide')).rows[0].n).toBe(prima)
    expect((await db.query('select count(*)::int as n from privato.banca')).rows[0].n).toBeGreaterThan(300)
  })
  it('non inonda: venti sfide all’ora e tre in attesa per la stessa persona', async () => {
    const [m, n] = [await persona('molesto'), await persona('vittima')]
    for (let i = 0; i < 3; i++) await crea(m, 'nome', 'vittima')
    await expect(crea(m, 'nome', 'vittima')).rejects.toThrow(/gia-sfidato/)
    for (let i = 3; i < 20; i++) await crea(m, 'link')
    await expect(crea(m, 'link')).rejects.toThrow(/troppe/)
    await come(n, 'select public.sfide_preferenze(false, false)')
    await expect(crea(bob, 'nome', 'vittima')).rejects.toThrow(/non-riceve/)
  })
  it('contro la stessa persona contano tre sfide al giorno', async () => {
    const [x, y] = [await persona('coppia_x'), await persona('coppia_y')]
    for (let i = 0; i < 4; i++) {
      const id = await crea(x, 'nome', 'coppia_y')
      await gioca(x, id, 7)
      const s = await gioca(y, id, 0)
      expect(s.variazione === null).toBe(i === 3)
    }
    expect((await mie(x)).punti.calcolo).toMatchObject({ giocate: 3, vinte: 3 })
    const [a, b] = [(await mie(x)).punti.calcolo.punti, (await mie(y)).punti.calcolo.punti]
    expect(a + b).toBe(2000)
  })
})

describe('sfide lasciate a metà', () => {
  it('chi se ne va prende zero nelle domande che mancano', async () => {
    const [x, y] = [await persona('fugge'), await persona('resta')]
    const id = await crea(x, 'nome', 'resta')
    const s = await apri(x, id, true)
    await rispondi(x, id, 0, giuste[s.domande![0]])
    await gioca(y, id, 3)
    expect((await apri(y, id)).stato).toBe('aperta')
    await db.query(`update privato.turni set iniziato = now() - interval '10 minutes' where sfida = $1 and chi = 1`, [id])
    expect(await apri(y, id)).toMatchObject({ stato: 'finita', esito: 'vinta' })
    await expect(rispondi(x, id, 1, 0).then((r) => r.io.mosse.length)).resolves.toBe(1)
  })
  it('dopo 48 ore senza risposta scade e la classifica non cambia', async () => {
    const [x, y] = [await persona('sola'), await persona('assente')]
    const id = await crea(x, 'nome', 'assente')
    await gioca(x, id, 7)
    await db.query(`update privato.sfide set creata = now() - interval '49 hours' where id = $1`, [id])
    expect((await mie(x)).sfide[0]).toMatchObject({ stato: 'scaduta', esito: null })
    expect((await mie(x)).punti).toEqual({})
    expect((await apri(y, id, true)).io.iniziato).toBe(false)
  })
  it('si rifiuta o si annulla solo prima che lo sfidato cominci', async () => {
    const lascia = (chi: Chi, id: string) => come(chi, 'select public.sfida_lascia($1) as x', [id]).then((r) => r[0].x)
    const [x, y] = [await persona('lancia'), await persona('riceve')]
    const uno = await crea(x, 'nome', 'riceve')
    expect(await lascia(y, uno)).toBe(true)
    expect((await apri(x, uno)).stato).toBe('rifiutata')
    const due = await crea(x, 'nome', 'riceve')
    await apri(y, due, true)
    expect(await lascia(y, due)).toBe(false)
    expect(await lascia(x, due)).toBe(false)
  })
})

describe('classifica e account eliminati', () => {
  const classifica = (chi: Chi) => come(chi, `select public.sfide_classifica('calcolo') as x`).then((r) => r[0].x as { primi: { nome: string; io: boolean }[]; posto: number })
  it('si compare solo dopo averlo chiesto', async () => {
    expect((await classifica(ada)).primi).toEqual([])
    await come(bob, 'select public.sfide_preferenze(true, true)')
    expect((await classifica(ada)).primi.map((r) => [r.nome, r.io])).toEqual([['bob', false]])
    expect((await classifica(bob)).primi[0].io).toBe(true)
    await come(bob, 'select public.sfide_preferenze(false, true)')
    expect((await classifica(ada)).primi).toEqual([])
  })
  it('chi elimina l’account sparisce, all’avversario resta la partita senza nome', async () => {
    const [x, y] = [await persona('parte'), await persona('rimane')]
    const id = await crea(x, 'nome', 'rimane')
    await gioca(x, id, 4)
    await gioca(y, id, 5)
    await db.query('delete from auth.users where id = $1', [x.sub])
    expect(await apri(y, id)).toMatchObject({ stato: 'finita', esito: 'vinta', altro: { nome: null, c_e: false } })
    expect((await db.query('select 1 from privato.punteggi where id = $1', [x.sub])).rows).toEqual([])
    const z = { sub: y.sub, amr: [{ method: 'password', timestamp: Math.floor(Date.now() / 1000) }] }
    await come(z, 'select public.elimina_conto()')
    expect((await db.query('select 1 from privato.sfide where id = $1', [id])).rows).toEqual([])
  })
  it('rieseguire lo schema non cancella niente', async () => {
    const conta = async () => (await db.query(`select (select count(*) from privato.sfide)::int as s, (select count(*) from privato.mosse)::int as m, (select sum(punti) from privato.punteggi)::int as p, (select count(*) from privato.banca where attiva)::int as b`)).rows[0]
    const prima = await conta()
    await (db as unknown as { exec: (q: string) => Promise<unknown> }).exec(leggiSchema())
    expect(await conta()).toEqual(prima)
  })
})

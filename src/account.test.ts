import { beforeAll, describe, expect, it } from 'vitest'
// @ts-expect-error modulo di servizio senza tipi
import { come as comeJs, creaDb } from '../scripts/supabase-locale.mjs'
import { curvaDi } from './components/Avatar'
import { problemaNome, problemaPassword } from './lib/password'

/* Lo schema vero su un Postgres vero: qui si prova a fare quello che non si deve. */
interface Chi {
  sub: string
  amr: { method: string; timestamp: number }[]
}
type Riga = Record<string, unknown>
let db: { query: (q: string, v?: unknown[]) => Promise<{ rows: Riga[] }>; exec: (q: string) => Promise<unknown> }
const come = (chi: Chi | null, sql: string, v: unknown[] = []): Promise<Riga[]> => comeJs(db, chi, sql, v)
const ora = () => Math.floor(Date.now() / 1000)
const persona = async (nome: string): Promise<Chi> => {
  const r = await db.query(`insert into auth.users (email, encrypted_password) values ($1, extensions.crypt('una password qualsiasi', extensions.gen_salt('bf', 4))) returning id`, [`${nome}@danielsemmami.github.io`])
  return { sub: r.rows[0].id as string, amr: [{ method: 'password', timestamp: ora() }] }
}
const salva = (chi: Chi | null, dati: unknown, v = 0) => come(chi, 'select public.salva_progressi($1, $2) as v', [JSON.stringify(dati), v]).then((r) => r[0].v)
const leggi = (chi: Chi | null) => come(chi, 'select public.leggi_progressi() as x').then((r) => r[0].x as { dati: Riga; versione: number } | null)
let ada: Chi
let bob: Chi

beforeAll(async () => {
  db = await creaDb()
  ada = await persona('ada')
  bob = await persona('bob')
  await salva(ada, { xp: 100 })
  await salva(bob, { xp: 7 })
})

describe('ognuno vede solo i propri progressi', () => {
  it('leggere e scrivere tocca solo la propria riga', async () => {
    expect((await leggi(ada))?.dati).toEqual({ xp: 100 })
    expect((await leggi(bob))?.dati).toEqual({ xp: 7 })
    expect(await come(bob, 'select * from public.progressi')).toHaveLength(1)
  })
  it('nemmeno interrogando la tabella direttamente', async () => {
    expect(await come(bob, 'select * from public.progressi where id = $1', [ada.sub])).toEqual([])
    expect(await come(bob, `update public.progressi set dati = '{}' where id = $1 returning id`, [ada.sub])).toEqual([])
    await expect(come(bob, `update public.progressi set id = $1`, [ada.sub])).rejects.toThrow()
    await db.query('delete from public.progressi where id = $1', [bob.sub])
    await expect(come(bob, `insert into public.progressi (id, dati) values ($1, '{}')`, [ada.sub])).rejects.toThrow(/row-level security/)
    await salva(bob, { xp: 7 })
    await expect(come(bob, 'delete from public.progressi')).rejects.toThrow(/permission denied/)
    expect((await leggi(ada))?.dati).toEqual({ xp: 100 })
  })
  it('chi non è entrato non fa nulla', async () => {
    for (const q of ['select * from public.progressi', 'select public.leggi_progressi()', `select public.salva_progressi('{}', 0)`, 'select public.nuovo_recupero()', 'select public.elimina_conto()']) await expect(come(null, q)).rejects.toThrow(/permission denied/)
  })
  it('utenti, password e codici non si raggiungono', async () => {
    for (const chi of [null, ada]) for (const q of ['select * from auth.users', 'select * from auth.sessions', 'select * from privato.recupero', 'select privato.appena_entrato()', 'select * from privato.banca', 'select * from privato.sfide', 'select * from privato.mosse', `update privato.punteggi set punti = 9999`, `select privato.sistema(gen_random_uuid())`]) await expect(come(chi, q)).rejects.toThrow(/permission denied/)
  })
  it('i permessi sono esattamente quelli previsti', async () => {
    const f = await db.query(`select r.rolname || ' ' || p.proname as x from pg_proc p join pg_namespace n on n.oid = p.pronamespace cross join pg_roles r
      where n.nspname in ('public', 'privato') and r.rolname in ('anon', 'authenticated') and has_schema_privilege(r.oid, n.oid, 'usage') and has_function_privilege(r.oid, p.oid, 'execute') order by 1`)
    expect(f.rows.map((r) => r.x)).toEqual(['anon recupera_conto', 'authenticated elimina_conto', 'authenticated leggi_progressi', 'authenticated nuovo_recupero', 'authenticated recupera_conto', 'authenticated salva_progressi', ...['apri', 'crea', 'lascia', 'rispondi'].map((x) => `authenticated sfida_${x}`), ...['classifica', 'mie', 'preferenze'].map((x) => `authenticated sfide_${x}`)])
    const t = await db.query(`select c.relname, c.relrowsecurity as rls from pg_class c join pg_namespace n on n.oid = c.relnamespace where n.nspname in ('public', 'privato') and c.relkind = 'r'`)
    expect(t.rows.length).toBe(9)
    expect(t.rows.every((r) => r.rls)).toBe(true)
    const mobile = await db.query(`select p.proname from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname in ('public', 'privato') and p.prosecdef and not coalesce(p.proconfig::text, '') like '%search_path%'`)
    expect(mobile.rows).toEqual([])
  })
})

describe('SQL injection', () => {
  const VELENI = [`' or '1'='1`, `ada'; drop table public.progressi; --`, `ada' union select encrypted_password from auth.users --`, `'); delete from auth.users; --`, `ada@danielsemmami.github.io' --`, `\\'; select pg_sleep(5); --`, `$$; drop schema privato cascade; $$`, `%' or email like '%`, `ada\u0000`, `"; truncate auth.users; --`]
  it('nel recupero, nome e codice restano testo', async () => {
    for (const v of VELENI) {
      const prove = [
        [v, 'X'.repeat(20)],
        ['ada', v],
        [v, v],
      ]
      for (const [nome, codice] of prove) {
        const esito = await come(null, 'select public.recupera_conto($1, $2, $3) as ok', [nome, codice, `lunga ${v}`.slice(0, 40).padEnd(12, 'x')]).then((r) => r[0].ok, () => 'rifiutato')
        expect(esito === false || esito === 'rifiutato').toBe(true)
      }
    }
  })
  it('dentro i progressi vengono salvati alla lettera', async () => {
    for (const v of VELENI.filter((x) => !x.includes('\u0000'))) {
      const { versione } = (await leggi(bob))!
      await salva(bob, { [v]: v }, versione)
      expect((await leggi(bob))?.dati).toEqual({ [v]: v })
    }
  })
  it('come nome utente non passano', async () => {
    for (const v of [...VELENI, 'Ada', 'a b c', 'àda', 'ab', 'x'.repeat(21), 'ada\n']) {
      expect(problemaNome(v)).not.toBe('')
      await expect(db.query('insert into auth.users (email) values ($1)', [`${v}@danielsemmami.github.io`])).rejects.toThrow()
    }
    await expect(db.query(`insert into auth.users (email) values ('ada@altrove.it')`)).rejects.toThrow(/nome utente/)
  })
  it('dopo tutto questo il database è intero', async () => {
    expect((await db.query('select count(*)::int as n from auth.users')).rows[0].n).toBe(2)
    expect((await leggi(ada))?.dati).toEqual({ xp: 100 })
  })
})

describe('salvataggi e limiti', () => {
  it('chi salva da una versione vecchia non cancella il lavoro altrui', async () => {
    const c = await persona('cleo')
    expect(await salva(c, { xp: 1 })).toBe(1)
    expect(await salva(c, { xp: 2 }, 1)).toBe(2)
    expect(await salva(c, { xp: 9 }, 1)).toBeNull()
    expect(await salva(c, { xp: 9 }, 0)).toBeNull()
    expect(await leggi(c)).toEqual({ dati: { xp: 2 }, versione: 2 })
  })
  it('rifiuta dati troppo grandi o di forma sbagliata', async () => {
    const d = await persona('dino')
    await expect(salva(d, { x: 'a'.repeat(400001) })).rejects.toThrow(/dati_misura/)
    await expect(salva(d, [1, 2])).rejects.toThrow(/dati_oggetto/)
  })
})

describe('codice di recupero ed eliminazione', () => {
  const nuovo = (chi: Chi) => come(chi, 'select public.nuovo_recupero() as c').then((r) => r[0].c as string)
  const usa = (nome: string, codice: string, pw: string) => come(null, 'select public.recupera_conto($1, $2, $3) as ok', [nome, codice, pw]).then((r) => r[0].ok)
  const entra = async (nome: string, pw: string) => (await db.query('select 1 from auth.users where email = $1 and encrypted_password = extensions.crypt($2, encrypted_password)', [`${nome}@danielsemmami.github.io`, pw])).rows.length === 1

  it('funziona una volta, chiude le sessioni e non è scritto in chiaro', async () => {
    const e = await persona('elsa')
    await db.query('insert into auth.sessions (user_id) values ($1)', [e.sub])
    const codice = await nuovo(e)
    expect(codice).toMatch(/^([0-9A-HJKMNP-TV-Z]{5}-){3}[0-9A-HJKMNP-TV-Z]{5}$/)
    const righe = await db.query(`select encode(impronta, 'escape') as x from privato.recupero where id = $1`, [e.sub])
    expect(String(righe.rows[0].x)).not.toContain(codice.replaceAll('-', ''))
    expect(await usa('elsa', codice.replace(/^./, (c) => (c === 'A' ? 'B' : 'A')), 'nuova password lunga')).toBe(false)
    expect(await usa('ada', codice, 'nuova password lunga')).toBe(false)
    await expect(usa('elsa', codice, 'corta')).rejects.toThrow(/non valida/)
    expect(await usa('ELSA', ` ${codice.toLowerCase().replaceAll('-', ' ')} `, 'nuova password lunga')).toBe(true)
    expect(await entra('elsa', 'nuova password lunga')).toBe(true)
    expect((await db.query('select 1 from auth.sessions where user_id = $1', [e.sub])).rows).toEqual([])
    expect(await usa('elsa', codice, 'un’altra password ancora')).toBe(false)
  })
  it('due codici non si somigliano e il nuovo annulla il vecchio', async () => {
    const f = await persona('fred')
    const uno = await nuovo(f)
    const due = await nuovo(f)
    expect(uno).not.toBe(due)
    expect(await usa('fred', uno, 'nuova password lunga')).toBe(false)
  })
  it('una sessione rubata, senza password, non basta', async () => {
    const g = await persona('gina')
    const vecchia = { ...g, amr: [{ method: 'password', timestamp: ora() - 3600 }] }
    for (const chi of [vecchia, { sub: g.sub, amr: [] }, { sub: g.sub, amr: [{ method: 'token_refresh', timestamp: ora() }] }] as Chi[]) {
      await expect(nuovo(chi)).rejects.toThrow(/password richiesta/)
      await expect(come(chi, 'select public.elimina_conto()')).rejects.toThrow(/password richiesta/)
    }
  })
  it('eliminare l’account porta via tutto, e solo il suo', async () => {
    const h = await persona('hugo')
    await salva(h, { xp: 5 })
    await nuovo(h)
    await come(h, 'select public.elimina_conto()')
    for (const q of ['select 1 from auth.users where id = $1', 'select 1 from public.progressi where id = $1', 'select 1 from privato.recupero where id = $1']) expect((await db.query(q, [h.sub])).rows).toEqual([])
    expect(await leggi(ada)).not.toBeNull()
  })
})

describe('schermata d’accesso', () => {
  it('riconosce le password che si provano per prime', () => {
    for (const p of ['corta', 'password123', '1234567890', 'qwertyuiop', 'aaaaaaaaaaaa', 'Password1234', 'juventus1897', 'ciaociaociao', 'marta_2004!x', 'é'.repeat(40)]) expect(problemaPassword(p, 'marta'), p).not.toBe('')
    for (const p of ['cavallo lampada treno', 'gR7!kq2Zw_p', 'pioggia-su-viola-9']) expect(problemaPassword(p, 'marta'), p).toBe('')
  })
  it('lo stesso nome disegna sempre la stessa curva', () => {
    expect(curvaDi('marta')).toEqual(curvaDi('MARTA'))
    const diverse = new Set(['marta', 'luca', 'sole_7', 'numero_e', 'gauss', 'eulero', 'hilbert', 'noether'].map((n) => curvaDi(n).d + curvaDi(n).fondo))
    expect(diverse.size).toBeGreaterThan(6)
  })
})

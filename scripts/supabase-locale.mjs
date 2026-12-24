// Copia locale di quello che serve di Supabase: lo stesso schema.sql su un Postgres
// vero in memoria, con davanti gli indirizzi che usa l'app. Per i test e per provare
// l'accesso senza toccare il database pubblicato: `npm run dev:locale`.
import { PGlite } from '@electric-sql/pglite'
import { pgcrypto } from '@electric-sql/pglite/contrib/pgcrypto'
import { createHmac, randomBytes, randomUUID } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { fileURLToPath } from 'node:url'

const AUTH = `
  create role anon nologin; create role authenticated nologin;
  create schema auth; create schema extensions;
  grant usage on schema auth, public, extensions to anon, authenticated;
  create table auth.users (id uuid primary key default gen_random_uuid(), email text unique, encrypted_password text, raw_user_meta_data jsonb, created_at timestamptz default now(), updated_at timestamptz);
  create table auth.sessions (id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users on delete cascade, entrato bigint, token text unique);
  create function auth.jwt() returns jsonb language sql stable as $$ select nullif(current_setting('request.jwt.claims', true), '')::jsonb $$;
  create function auth.uid() returns uuid language sql stable as $$ select (auth.jwt() ->> 'sub')::uuid $$;
  grant execute on all functions in schema auth to anon, authenticated;
  -- come i progetti Supabase meno recenti: tutto aperto, finché lo schema non chiude
  alter default privileges in schema public grant all on tables to anon, authenticated;
  alter default privileges in schema public grant all on functions to anon, authenticated;`

const SCHEMA = new URL('../supabase/schema.sql', import.meta.url)
export const leggiSchema = () => readFileSync(SCHEMA, 'utf8')
export const scriviSchema = (testo) => writeFileSync(SCHEMA, testo)
/** `npm run banca` riscrive le risposte giuste dentro lo schema, il test normale le confronta. */
export const aggiorna = Boolean(process.env.AGGIORNA)

export async function creaDb() {
  const db = await PGlite.create({ extensions: { pgcrypto } })
  await db.exec(AUTH)
  await db.exec(leggiSchema())
  return db
}

/** Esegue una query come farebbe l'API: con il ruolo e l'identità di chi chiama. */
export const come = (db, chi, sql, valori = []) =>
  db.transaction(async (t) => {
    await t.query(`select set_config('request.jwt.claims', $1, true)`, [chi ? JSON.stringify(chi) : ''])
    await t.exec(`set local role ${chi ? 'authenticated' : 'anon'}`)
    return (await t.query(sql, valori)).rows
  })

const SEGRETO = randomBytes(32)
const b64 = (x) => Buffer.from(x).toString('base64url')
const firma = (dati) => {
  const t = `${b64('{"alg":"HS256","typ":"JWT"}')}.${b64(JSON.stringify(dati))}`
  return `${t}.${createHmac('sha256', SEGRETO).update(t).digest('base64url')}`
}
function leggi(token) {
  const [a, b, c] = (token ?? '').split('.')
  if (!c || createHmac('sha256', SEGRETO).update(`${a}.${b}`).digest('base64url') !== c) return null
  const d = JSON.parse(Buffer.from(b, 'base64url').toString())
  return d.exp > Date.now() / 1000 ? d : null
}
class Errore extends Error {
  constructor(stato, codice, msg = codice) {
    super(msg)
    this.stato = stato
    this.codice = codice
  }
}
const FUNZIONI = {
  leggi_progressi: [], salva_progressi: ['nuovi', 'da_versione'], nuovo_recupero: [], recupera_conto: ['nome', 'codice', 'nuova'], elimina_conto: [],
  sfida_crea: ['materia', 'tipo', 'avversario', 'argomenti'], sfida_apri: ['quale', 'parti'], sfida_rispondi: ['quale', 'numero', 'risposta'], sfida_lascia: ['quale'],
  sfide_mie: [], sfide_classifica: ['materia'], sfide_preferenze: ['classifica', 'inviti'],
}

export async function avvia(porta = 54321, { durata = 3600 } = {}) {
  const db = await creaDb()
  const tentativi = []
  const sessione = async (s) => {
    const u = (await db.query('select id, email, created_at from auth.users where id = $1', [s.user_id])).rows[0]
    const ora = Math.floor(Date.now() / 1000)
    const user = { id: u.id, aud: 'authenticated', role: 'authenticated', email: u.email, created_at: u.created_at, app_metadata: {}, user_metadata: {} }
    return { access_token: firma({ sub: u.id, role: 'authenticated', aud: 'authenticated', session_id: s.id, amr: [{ method: 'password', timestamp: Number(s.entrato) }], iat: ora, exp: ora + durata }), token_type: 'bearer', expires_in: durata, expires_at: ora + durata, refresh_token: s.token, user }
  }
  const apri = async (id) => sessione((await db.query('insert into auth.sessions (user_id, entrato, token) values ($1, $2, $3) returning *', [id, Math.floor(Date.now() / 1000), randomUUID()])).rows[0])
  const limite = () => {
    const ora = Date.now()
    while (tentativi.length && tentativi[0] < ora - 300000) tentativi.shift()
    if (tentativi.push(ora) > 30) throw new Errore(429, 'over_request_rate_limit')
  }

  const rotte = {
    async 'POST /auth/v1/signup'({ corpo }) {
      limite()
      if ((corpo.password ?? '').length < 10) throw new Errore(422, 'weak_password')
      const u = await db.query(`insert into auth.users (email, encrypted_password) values ($1, extensions.crypt($2, extensions.gen_salt('bf', 10))) returning id`, [String(corpo.email).toLowerCase(), corpo.password]).catch((e) => {
        throw e.code === '23505' ? new Errore(422, 'user_already_exists') : new Errore(500, 'unexpected_failure', 'Database error saving new user')
      })
      return apri(u.rows[0].id)
    },
    async 'POST /auth/v1/token'({ corpo, q }) {
      if (q.get('grant_type') === 'refresh_token') {
        const s = (await db.query('update auth.sessions set token = $2 where token = $1 returning *', [String(corpo.refresh_token), randomUUID()])).rows[0]
        if (!s) throw new Errore(400, 'refresh_token_not_found')
        return sessione(s)
      }
      limite()
      const u = (await db.query('select id from auth.users where email = $1 and encrypted_password = extensions.crypt($2, encrypted_password)', [String(corpo.email).toLowerCase(), String(corpo.password)])).rows[0]
      if (!u) throw new Errore(400, 'invalid_credentials')
      return apri(u.id)
    },
    async 'GET /auth/v1/user'({ io }) {
      if (!io) throw new Errore(401, 'no_authorization')
      return { id: io.sub, aud: 'authenticated' }
    },
    async 'PUT /auth/v1/user'({ io, corpo }) {
      if (!io) throw new Errore(401, 'no_authorization')
      if ((corpo.password ?? '').length < 10) throw new Errore(422, 'weak_password')
      const r = await db.query('update auth.users set encrypted_password = extensions.crypt($2, extensions.gen_salt(\'bf\', 10)) where id = $1 and encrypted_password = extensions.crypt($3, encrypted_password) returning id, email', [io.sub, corpo.password, String(corpo.current_password ?? '')])
      if (!r.rows[0]) throw new Errore(400, 'current_password_invalid')
      return { ...r.rows[0], aud: 'authenticated' }
    },
    async 'POST /auth/v1/logout'({ io, q }) {
      if (!io) return null
      const altre = q.get('scope') === 'others'
      await db.query(`delete from auth.sessions where user_id = $1 and (id ${altre ? '<>' : '='} $2)`, [io.sub, io.session_id])
      return null
    },
  }

  const server = createServer(async (req, res) => {
    const u = new URL(req.url, 'http://locale')
    res.setHeader('access-control-allow-origin', '*')
    res.setHeader('access-control-allow-headers', '*, authorization, apikey, content-type, x-client-info, x-supabase-api-version')
    res.setHeader('access-control-allow-methods', '*')
    if (req.method === 'OPTIONS') return res.end()
    let testo = ''
    for await (const c of req) testo += c
    const manda = (stato, x) => {
      res.writeHead(stato, { 'content-type': 'application/json', 'x-supabase-api-version': '2024-01-01' })
      res.end(x === undefined ? '' : JSON.stringify(x))
    }
    try {
      const corpo = testo ? JSON.parse(testo) : {}
      const io = leggi(req.headers.authorization?.replace(/^Bearer /, ''))
      if (req.headers.authorization && !io) throw new Errore(401, 'bad_jwt')
      const rpc = u.pathname.match(/^\/rest\/v1\/rpc\/(\w+)$/)?.[1]
      if (rpc && Object.hasOwn(FUNZIONI, rpc)) {
        const nomi = FUNZIONI[rpc].filter((n) => corpo[n] !== undefined)
        const valori = nomi.map((n) => (corpo[n] && typeof corpo[n] === 'object' && !Array.isArray(corpo[n]) ? JSON.stringify(corpo[n]) : corpo[n]))
        const r = await come(db, io, `select public.${rpc}(${nomi.map((n, i) => `${n} => $${i + 1}`)}) as x`, valori)
        return manda(200, r[0]?.x ?? null)
      }
      const f = rotte[`${req.method} ${u.pathname}`]
      if (!f) throw new Errore(404, 'not_found')
      return manda(200, await f({ corpo, q: u.searchParams, io }))
    } catch (e) {
      if (e instanceof Errore) return manda(e.stato, { code: e.codice, error_code: e.codice, message: e.message, msg: e.message })
      return manda(e.code === '42501' ? 403 : 400, { code: e.code, message: e.message })
    }
  })
  await new Promise((ok) => server.listen(porta, '127.0.0.1', ok))
  return { db, url: `http://127.0.0.1:${server.address().port}`, chiudi: () => new Promise((ok) => server.close(ok)) }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { url } = await avvia(Number(process.argv[2] ?? 54321))
  console.log(`Supabase di prova su ${url}: i dati spariscono quando lo fermi.`)
}

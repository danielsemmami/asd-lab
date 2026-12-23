-- Mathsterclass: account e progressi. Da eseguire una volta nell'SQL Editor di Supabase;
-- rieseguirlo non cancella niente.
--
-- Nome e password li gestisce Supabase Auth (bcrypt, limite di tentativi per IP).
-- Qui ci sono i progressi, il codice di recupero e le regole di accesso.
-- Chi non è elencato nei GRANT in fondo non può fare nulla.

create schema if not exists extensions;
create extension if not exists pgcrypto with schema extensions;

create schema if not exists privato; -- non esposto dall'API
revoke all on schema privato from public, anon, authenticated;

/* ------------------------------------------------------------------ tabelle */

create table if not exists public.progressi (
  id uuid primary key references auth.users (id) on delete cascade,
  dati jsonb not null,
  versione integer not null default 1,
  aggiornato timestamptz not null default now(),
  constraint dati_oggetto check (jsonb_typeof(dati) = 'object'),
  constraint dati_misura check (octet_length(dati::text) <= 400000)
);

-- ognuno vede e scrive solo la propria riga
alter table public.progressi enable row level security;
alter table public.progressi force row level security;
drop policy if exists "legge i propri" on public.progressi;
drop policy if exists "crea i propri" on public.progressi;
drop policy if exists "aggiorna i propri" on public.progressi;
create policy "legge i propri" on public.progressi for select to authenticated using ((select auth.uid()) = id);
create policy "crea i propri" on public.progressi for insert to authenticated with check ((select auth.uid()) = id);
create policy "aggiorna i propri" on public.progressi for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

-- del codice di recupero si conserva solo l'impronta
create table if not exists privato.recupero (
  id uuid primary key references auth.users (id) on delete cascade,
  impronta bytea not null,
  creato timestamptz not null default now()
);
alter table privato.recupero enable row level security;

/* ------------------------------------------------------------- nomi utente */

-- Supabase Auth identifica le persone con un'email: il nome diventa nome@dominio
-- e nessun messaggio viene mai spedito. Qualunque altra forma è rifiutata.
create or replace function privato.controlla_nome() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.email is null or new.email !~ '^[a-z0-9_]{3,20}@danielsemmami\.github\.io$' then
    raise exception 'nome utente non valido' using errcode = '23514';
  end if;
  return new;
end $$;
drop trigger if exists controlla_nome on auth.users;
create trigger controlla_nome before insert or update of email on auth.users
  for each row execute function privato.controlla_nome();

/* --------------------------------------------------------------- progressi */

create or replace function public.leggi_progressi() returns jsonb
language sql stable security invoker set search_path = '' as $$
  select jsonb_build_object('dati', p.dati, 'versione', p.versione)
  from public.progressi p where p.id = (select auth.uid())
$$;

-- Scrive solo se nessun altro dispositivo ha salvato nel frattempo.
-- Restituisce la nuova versione, oppure null: in quel caso si rilegge e si unisce.
create or replace function public.salva_progressi(nuovi jsonb, da_versione integer) returns integer
language plpgsql security invoker set search_path = '' as $$
declare
  io uuid := (select auth.uid());
  v integer;
begin
  if io is null then raise exception 'accesso richiesto' using errcode = '42501'; end if;
  if da_versione = 0 then
    insert into public.progressi (id, dati) values (io, nuovi) on conflict (id) do nothing returning versione into v;
  else
    update public.progressi p set dati = nuovi, versione = p.versione + 1, aggiornato = now()
    where p.id = io and p.versione = da_versione returning p.versione into v;
  end if;
  return v;
end $$;

/* ------------------------------------------------- recupero e cancellazione */

-- Le operazioni delicate vogliono la password digitata da meno di cinque minuti:
-- una sessione rubata, da sola, non basta.
create or replace function privato.appena_entrato() returns uuid
language plpgsql stable set search_path = '' as $$
declare
  t bigint;
begin
  select max((a ->> 'timestamp')::bigint) into t
  from jsonb_array_elements(coalesce(auth.jwt() -> 'amr', '[]'::jsonb)) a where a ->> 'method' = 'password';
  if auth.uid() is null or t is null or t < extract(epoch from now()) - 300 then
    raise exception 'password richiesta' using errcode = '42501';
  end if;
  return auth.uid();
end $$;

-- 20 simboli casuali, 100 bit. Il codice si vede solo adesso.
create or replace function public.nuovo_recupero() returns text
language plpgsql security definer set search_path = '' as $$
declare
  io uuid := privato.appena_entrato();
  abc constant text := '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
  caso bytea := extensions.gen_random_bytes(20);
  codice text := '';
begin
  for i in 0..19 loop
    codice := codice || substr(abc, (get_byte(caso, i) & 31) + 1, 1);
  end loop;
  insert into privato.recupero (id, impronta) values (io, sha256(convert_to(codice, 'UTF8')))
  on conflict (id) do update set impronta = excluded.impronta, creato = now();
  return regexp_replace(codice, '(.{5})(?=.)', '\1-', 'g');
end $$;

-- Password nuova con il codice. Il codice vale una volta e le sessioni aperte si chiudono.
create or replace function public.recupera_conto(nome text, codice text, nuova text) returns boolean
language plpgsql security definer set search_path = '' as $$
declare
  chi uuid;
  pulito text := translate(regexp_replace(upper(codice), '[^0-9A-Z]', '', 'g'), 'OIL', '011');
begin
  if nuova is null or char_length(nuova) < 10 or octet_length(nuova) > 72 then
    raise exception 'password non valida' using errcode = '22023';
  end if;
  delete from privato.recupero r using auth.users u
  where u.id = r.id and u.email = lower(nome) || '@danielsemmami.github.io' and r.impronta = sha256(convert_to(pulito, 'UTF8'))
  returning r.id into chi;
  if chi is null then return false; end if;
  update auth.users set encrypted_password = extensions.crypt(nuova, extensions.gen_salt('bf', 10)), updated_at = now() where id = chi;
  delete from auth.sessions where user_id = chi;
  return true;
end $$;

create or replace function public.elimina_conto() returns void
language plpgsql security definer set search_path = '' as $$
declare
  io uuid := privato.appena_entrato();
begin
  delete from auth.users where id = io; -- progressi e recupero vanno via con lui
end $$;

/* ---------------------------------------------------------------- permessi */

revoke all on public.progressi from public, anon, authenticated;
grant select, insert, update on public.progressi to authenticated;
revoke all on all tables in schema privato from public, anon, authenticated;
revoke all on all functions in schema privato from public, anon, authenticated;

revoke all on function public.leggi_progressi(), public.salva_progressi(jsonb, integer), public.nuovo_recupero(), public.recupera_conto(text, text, text), public.elimina_conto() from public, anon, authenticated;
grant execute on function public.leggi_progressi(), public.salva_progressi(jsonb, integer), public.nuovo_recupero(), public.elimina_conto() to authenticated;
grant execute on function public.recupera_conto(text, text, text) to anon, authenticated;

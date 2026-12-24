-- Mathsterclass: account, progressi e sfide online. Da eseguire nell'SQL Editor di
-- Supabase, la prima volta e dopo ogni modifica; rieseguirlo non cancella niente.
--
-- Nome e password li gestisce Supabase Auth (bcrypt, limite di tentativi per IP).
-- Qui ci sono i progressi, il codice di recupero, le sfide e le regole di accesso.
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
  delete from auth.users where id = io; -- progressi, recupero e punti vanno via con lui
  delete from privato.sfide s where s.uno is null and s.due is null; -- le altre restano all'avversario, senza nome
end $$;

/* ------------------------------------------------------------ sfide online */

-- Le tabelle delle sfide stanno nello schema privato: dall'app non si leggono e non si
-- scrivono, si passa solo dalle funzioni qui sotto. Il database sceglie le domande,
-- corregge le risposte e misura il tempo; l'app non gli manda mai un punteggio.

create table if not exists privato.corsi (
  id text primary key check (id ~ '^[a-z0-9-]{2,20}$'),
  quante smallint not null check (quante between 3 and 20),
  secondi smallint not null check (secondi between 10 and 180)
);

-- per ogni domanda soltanto quale risposta è giusta: i testi sono nell'app
create table if not exists privato.banca (
  corso text not null references privato.corsi (id) on delete cascade,
  id text not null,
  capitolo smallint not null,
  risposte smallint not null check (risposte between 2 and 6),
  giusta smallint not null,
  attiva boolean not null default true,
  primary key (corso, id),
  constraint giusta_esiste check (giusta >= 0 and giusta < risposte)
);

create table if not exists privato.giocatori (
  id uuid primary key references auth.users (id) on delete cascade,
  in_classifica boolean not null default false,
  riceve_inviti boolean not null default true
);

create table if not exists privato.punteggi (
  id uuid not null references auth.users (id) on delete cascade,
  corso text not null references privato.corsi (id) on delete cascade,
  punti integer not null default 1000 check (punti >= 0),
  giocate integer not null default 0,
  vinte integer not null default 0,
  pari integer not null default 0,
  primary key (id, corso)
);

-- `uno` ha lanciato la sfida, `due` l'ha raccolta
create table if not exists privato.sfide (
  id uuid primary key default gen_random_uuid(),
  corso text not null references privato.corsi (id) on delete cascade,
  modo text not null check (modo in ('caso', 'nome', 'link')),
  capitoli smallint[] not null default '{}',
  domande text[] not null,
  secondi smallint not null,
  uno uuid references auth.users (id) on delete set null,
  due uuid references auth.users (id) on delete set null,
  stato text not null default 'aperta' check (stato in ('aperta', 'finita', 'scaduta', 'rifiutata')),
  vince smallint check (vince in (0, 1, 2)), -- 0 è un pareggio
  variazione smallint, -- punti di classifica passati a `uno`; null se la sfida non conta
  creata timestamptz not null default now(),
  chiusa timestamptz,
  constraint due_persone check (uno <> due)
);
create index if not exists sfide_uno on privato.sfide (uno, creata desc);
create index if not exists sfide_due on privato.sfide (due, creata desc);
create index if not exists sfide_in_attesa on privato.sfide (corso, creata) where stato = 'aperta' and modo = 'caso' and due is null;

create table if not exists privato.turni (
  sfida uuid not null references privato.sfide (id) on delete cascade,
  chi smallint not null check (chi in (1, 2)),
  iniziato timestamptz not null default now(),
  finito timestamptz,
  punti integer not null default 0,
  primary key (sfida, chi)
);
create table if not exists privato.mosse (
  sfida uuid not null,
  chi smallint not null,
  n smallint not null,
  scelta smallint not null, -- -1 se il tempo è finito senza risposta
  giusta boolean not null,
  punti smallint not null,
  ms integer not null,
  quando timestamptz not null default now(),
  primary key (sfida, chi, n),
  foreign key (sfida, chi) references privato.turni (sfida, chi) on delete cascade
);
alter table privato.corsi enable row level security;
alter table privato.banca enable row level security;
alter table privato.giocatori enable row level security;
alter table privato.punteggi enable row level security;
alter table privato.sfide enable row level security;
alter table privato.turni enable row level security;
alter table privato.mosse enable row level security;

create or replace function privato.io() returns uuid
language plpgsql stable set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'accesso richiesto' using errcode = '42501'; end if;
  return auth.uid();
end $$;

create or replace function privato.nome_di(persona uuid) returns text
language sql stable set search_path = '' as $$ select split_part(u.email, '@', 1) from auth.users u where u.id = persona $$;

-- Tre secondi prima della prima domanda, poi 1,8 fra una e l'altra per leggere com'è andata.
create or replace function privato.aperta_da(quale uuid, lato smallint) returns timestamptz
language sql stable set search_path = '' as $$
  select coalesce(
    (select max(m.quando) + interval '1.8 seconds' from privato.mosse m where m.sfida = quale and m.chi = lato),
    (select t.iniziato + interval '3 seconds' from privato.turni t where t.sfida = quale and t.chi = lato))
$$;

-- Chiude i turni lasciati a metà e, quando hanno finito tutti e due, la sfida.
-- La classifica usa i punti Elo. Contano al massimo tre sfide al giorno fra le stesse due
-- persone, così non si sale giocando contro un secondo account.
create or replace function privato.sistema(quale uuid) returns void
language plpgsql set search_path = '' as $$
declare
  s privato.sfide;
  a privato.turni;
  b privato.turni;
  esito smallint;
  p1 integer;
  p2 integer;
  delta smallint;
begin
  select * into s from privato.sfide x where x.id = quale for update;
  if s.id is null or s.stato <> 'aperta' then return; end if;
  update privato.turni t
  set finito = now(), punti = (select coalesce(sum(m.punti), 0) from privato.mosse m where m.sfida = t.sfida and m.chi = t.chi)
  where t.sfida = quale and t.finito is null
    and now() > t.iniziato + make_interval(secs => 30 + cardinality(s.domande) * (s.secondi + 4));
  select * into a from privato.turni t where t.sfida = quale and t.chi = 1;
  select * into b from privato.turni t where t.sfida = quale and t.chi = 2;
  if a.finito is not null and b.finito is not null then
    esito := case when a.punti > b.punti then 1 when a.punti < b.punti then 2 else 0 end;
    if s.uno is not null and s.due is not null and (
      select count(*) from privato.sfide x
      where x.variazione is not null and x.chiusa > now() - interval '1 day' and x.corso = s.corso
        and ((x.uno = s.uno and x.due = s.due) or (x.uno = s.due and x.due = s.uno))) < 3
    then
      insert into privato.punteggi (id, corso) values (least(s.uno, s.due), s.corso), (greatest(s.uno, s.due), s.corso) on conflict do nothing;
      perform 1 from privato.punteggi x where x.corso = s.corso and x.id in (s.uno, s.due) order by x.id for update;
      select x.punti into p1 from privato.punteggi x where x.corso = s.corso and x.id = s.uno;
      select x.punti into p2 from privato.punteggi x where x.corso = s.corso and x.id = s.due;
      delta := round(32 * ((case esito when 1 then 1 when 2 then 0 else 0.5 end) - 1 / (1 + power(10::numeric, (p2 - p1) / 400.0))));
      delta := greatest(-p1, least(p2, delta));
      update privato.punteggi x set punti = x.punti + delta, giocate = x.giocate + 1, vinte = x.vinte + (esito = 1)::int, pari = x.pari + (esito = 0)::int where x.corso = s.corso and x.id = s.uno;
      update privato.punteggi x set punti = x.punti - delta, giocate = x.giocate + 1, vinte = x.vinte + (esito = 2)::int, pari = x.pari + (esito = 0)::int where x.corso = s.corso and x.id = s.due;
    end if;
    update privato.sfide x set stato = 'finita', vince = esito, variazione = delta, chiusa = now() where x.id = quale;
  elsif s.creata < now() - interval '48 hours' and not exists (select 1 from privato.turni t where t.sfida = quale and t.finito is null) then
    update privato.sfide x set stato = 'scaduta', chiusa = now() where x.id = quale;
  end if;
end $$;

-- Quello che un giocatore può sapere della sfida in questo momento: le domande solo dopo
-- aver cominciato, le mosse dell'altro solo fino al punto a cui è arrivato lui.
create or replace function privato.vista(quale uuid, lato smallint) returns jsonb
language plpgsql stable set search_path = '' as $$
declare
  s privato.sfide;
  mio privato.turni;
  suo privato.turni;
  fatte integer;
  altre integer;
  tutto boolean;
begin
  select * into s from privato.sfide x where x.id = quale;
  select * into mio from privato.turni t where t.sfida = quale and t.chi = lato;
  select * into suo from privato.turni t where t.sfida = quale and t.chi = 3 - lato;
  select count(*) into fatte from privato.mosse m where m.sfida = quale and m.chi = lato;
  select count(*) into altre from privato.mosse m where m.sfida = quale and m.chi = 3 - lato;
  tutto := mio.finito is not null or s.stato <> 'aperta';
  return jsonb_build_object(
    'id', s.id, 'corso', s.corso, 'modo', s.modo, 'capitoli', s.capitoli, 'stato', s.stato,
    'quante', cardinality(s.domande), 'secondi', s.secondi, 'mia', lato = 1,
    'scade', s.creata + interval '48 hours',
    'domande', case when mio.sfida is not null then to_jsonb(s.domande) end,
    'esito', case when s.vince is null then null when s.vince = 0 then 'pari' when s.vince = lato then 'vinta' else 'persa' end,
    'variazione', case when lato = 1 then s.variazione else -s.variazione end,
    'io', jsonb_build_object(
      'nome', privato.nome_di(case lato when 1 then s.uno else s.due end),
      'iniziato', mio.sfida is not null, 'finito', mio.finito is not null,
      'aperta_ms', case when mio.sfida is not null and mio.finito is null then round(extract(epoch from clock_timestamp() - privato.aperta_da(quale, lato)) * 1000) end,
      'mosse', (select coalesce(jsonb_agg(jsonb_build_array(m.scelta, m.punti, m.ms) order by m.n), '[]'::jsonb) from privato.mosse m where m.sfida = quale and m.chi = lato)),
    'altro', jsonb_build_object(
      'nome', privato.nome_di(case lato when 1 then s.due else s.uno end),
      'c_e', case lato when 1 then s.due else s.uno end is not null,
      'iniziato', suo.sfida is not null, 'finito', suo.finito is not null, 'fatte', altre,
      'mosse', (select coalesce(jsonb_agg(jsonb_build_array(case when tutto then m.scelta end, m.punti, case when tutto then m.ms end) order by m.n), '[]'::jsonb) from privato.mosse m where m.sfida = quale and m.chi = 3 - lato and (tutto or m.n < fatte))));
end $$;

-- Lancia una sfida e ne restituisce l'identificativo. Tre modi: contro chi capita
-- (se qualcuno sta già aspettando si entra nella sua), a una persona per nome, o con un link.
create or replace function public.sfida_crea(materia text, tipo text, avversario text default null, argomenti smallint[] default '{}') returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  me uuid := privato.io();
  c privato.corsi;
  lui uuid;
  scelti smallint[] := coalesce(argomenti, '{}');
  prese text[];
  nuova uuid;
begin
  -- le richieste della stessa persona vanno in fila, altrimenti i limiti si aggirano
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(me::text, 0));
  select * into c from privato.corsi x where x.id = materia;
  if c.id is null or tipo is null or tipo not in ('caso', 'nome', 'link') or cardinality(scelti) > 30 or array_position(scelti, null) is not null then
    raise exception 'richiesta non valida' using errcode = '22023';
  end if;
  if (select count(*) from privato.sfide x where x.uno = me and x.creata > now() - interval '1 hour') >= 20 then raise exception 'troppe'; end if;

  if tipo = 'caso' then
    scelti := '{}';
    select x.id into nuova from privato.sfide x
    where x.uno = me and x.corso = c.id and x.modo = 'caso' and x.due is null and x.stato = 'aperta' and x.creata > now() - interval '48 hours'
    order by x.creata desc limit 1;
    if nuova is not null then return nuova; end if;
    select x.id into nuova from privato.sfide x
    where x.corso = c.id and x.modo = 'caso' and x.due is null and x.uno is not null and x.stato = 'aperta' and x.creata > now() - interval '48 hours'
    order by x.creata limit 1 for update skip locked;
    if nuova is not null then
      update privato.sfide x set due = me where x.id = nuova;
      return nuova;
    end if;
  elsif tipo = 'nome' then
    select u.id into lui from auth.users u where u.email = lower(btrim(avversario)) || '@danielsemmami.github.io';
    if lui is null then raise exception 'sconosciuto'; end if;
    if lui = me then raise exception 'te-stesso'; end if;
    if exists (select 1 from privato.giocatori g where g.id = lui and not g.riceve_inviti) then raise exception 'non-riceve'; end if;
    if (select count(*) from privato.sfide x where x.uno = me and x.due = lui and x.stato = 'aperta' and x.creata > now() - interval '48 hours'
        and not exists (select 1 from privato.turni t where t.sfida = x.id and t.chi = 2)) >= 3 then raise exception 'gia-sfidato'; end if;
  end if;

  -- domande a caso, passando per più capitoli possibile
  select array_agg(q.id order by random()) into prese from (
    select b.id from (
      select x.id, row_number() over (partition by x.capitolo order by random()) as giro
      from privato.banca x where x.corso = c.id and x.attiva and (cardinality(scelti) = 0 or x.capitolo = any (scelti))
    ) b order by b.giro, random() limit c.quante
  ) q;
  if coalesce(cardinality(prese), 0) < c.quante then raise exception 'poche-domande'; end if;
  insert into privato.sfide (corso, modo, capitoli, domande, secondi, uno, due) values (c.id, tipo, scelti, prese, c.secondi, me, lui) returning id into nuova;
  return nuova;
end $$;

-- Il posto di chi chiama nella sfida. Chi non c'entra non scopre nemmeno se esiste.
create or replace function privato.posto(s privato.sfide, persona uuid) returns smallint
language sql immutable set search_path = '' as $$ select (case persona when s.uno then 1 when s.due then 2 end)::smallint $$;

-- Con `parti` falso guarda soltanto; con `parti` vero entra, se il posto è libero, e fa partire il tempo.
create or replace function public.sfida_apri(quale uuid, parti boolean default false) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  me uuid := privato.io();
  s privato.sfide;
  lato smallint;
begin
  perform privato.sistema(quale);
  select * into s from privato.sfide x where x.id = quale for update;
  lato := privato.posto(s, me);
  if lato is null and s.stato = 'aperta' and s.due is null and s.uno is not null and s.modo in ('link', 'caso') and s.creata > now() - interval '48 hours' then
    -- chi arriva dal link vede chi lo sfida; il posto lo prende quando comincia
    if not parti then
      return jsonb_build_object('id', s.id, 'corso', s.corso, 'modo', s.modo, 'capitoli', s.capitoli, 'stato', 'invito', 'quante', cardinality(s.domande), 'secondi', s.secondi, 'mia', false,
        'scade', s.creata + interval '48 hours', 'domande', null, 'esito', null, 'variazione', null,
        'io', jsonb_build_object('nome', privato.nome_di(me), 'iniziato', false, 'finito', false, 'aperta_ms', null, 'mosse', '[]'::jsonb),
        'altro', jsonb_build_object('nome', privato.nome_di(s.uno), 'c_e', true, 'iniziato', false, 'finito', false, 'fatte', 0, 'mosse', '[]'::jsonb));
    end if;
    update privato.sfide x set due = me where x.id = quale;
    lato := 2;
  end if;
  if lato is null then raise exception 'non-trovata'; end if;
  if parti and s.stato = 'aperta' then
    if s.creata < now() - interval '48 hours' then raise exception 'non-trovata'; end if;
    insert into privato.turni (sfida, chi) values (quale, lato) on conflict do nothing;
  end if;
  return privato.vista(quale, lato);
end $$;

-- Una risposta. Il tempo lo misura il database, e ripetere la stessa richiesta non cambia niente.
create or replace function public.sfida_rispondi(quale uuid, numero smallint, risposta smallint) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  me uuid := privato.io();
  s privato.sfide;
  t privato.turni;
  lato smallint;
  fatte integer;
  d privato.banca;
  passati integer;
  bene boolean;
  valore integer;
begin
  select * into s from privato.sfide x where x.id = quale for update;
  lato := privato.posto(s, me);
  if lato is null then raise exception 'non-trovata'; end if;
  select * into t from privato.turni x where x.sfida = quale and x.chi = lato;
  select count(*) into fatte from privato.mosse m where m.sfida = quale and m.chi = lato;
  if t.sfida is null or numero is null or numero < 0 or numero > fatte or numero >= cardinality(s.domande) then
    raise exception 'richiesta non valida' using errcode = '22023';
  end if;
  if s.stato = 'aperta' and t.finito is null and numero = fatte then
    select * into d from privato.banca x where x.corso = s.corso and x.id = s.domande[numero + 1];
    passati := greatest(0, round(extract(epoch from clock_timestamp() - privato.aperta_da(quale, lato)) * 1000));
    if risposta is null or risposta < -1 or risposta >= coalesce(d.risposte, 6) then raise exception 'richiesta non valida' using errcode = '22023'; end if;
    -- due secondi di tolleranza per una rete lenta
    bene := coalesce(risposta = d.giusta, false) and passati <= (s.secondi + 2) * 1000;
    valore := case when bene then 100 + round(50 * greatest(0, 1 - passati / (s.secondi * 1000.0))) else 0 end;
    insert into privato.mosse (sfida, chi, n, scelta, giusta, punti, ms, quando) values (quale, lato, numero, risposta, bene, valore, least(passati, 3600000), clock_timestamp());
    if numero = cardinality(s.domande) - 1 then
      update privato.turni x set finito = now(), punti = (select sum(m.punti) from privato.mosse m where m.sfida = quale and m.chi = lato) where x.sfida = quale and x.chi = lato;
      perform privato.sistema(quale);
    end if;
  end if;
  return privato.vista(quale, lato);
end $$;

-- Chi è stato sfidato rifiuta, chi ha sfidato annulla. Vale finché lo sfidato non ha cominciato.
create or replace function public.sfida_lascia(quale uuid) returns boolean
language plpgsql security definer set search_path = '' as $$
declare
  me uuid := privato.io();
  s privato.sfide;
  lato smallint;
begin
  select * into s from privato.sfide x where x.id = quale for update;
  lato := privato.posto(s, me);
  if lato is null or s.stato <> 'aperta' then return false; end if;
  if exists (select 1 from privato.turni t where t.sfida = quale and t.chi = 2) then return false; end if;
  update privato.sfide x set stato = 'rifiutata', chiusa = now() where x.id = quale;
  return true;
end $$;

-- Le sfide di chi chiama, in tutti i corsi, con i suoi punti e le sue preferenze.
create or replace function public.sfide_mie() returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  me uuid := privato.io();
  una uuid;
begin
  for una in select x.id from privato.sfide x where x.stato = 'aperta' and (x.uno = me or x.due = me) order by x.id loop
    perform privato.sistema(una);
  end loop;
  return jsonb_build_object(
    'in_classifica', coalesce((select g.in_classifica from privato.giocatori g where g.id = me), false),
    'riceve_inviti', coalesce((select g.riceve_inviti from privato.giocatori g where g.id = me), true),
    'punti', (select coalesce(jsonb_object_agg(x.corso, jsonb_build_object('punti', x.punti, 'giocate', x.giocate, 'vinte', x.vinte, 'pari', x.pari)), '{}'::jsonb) from privato.punteggi x where x.id = me),
    'sfide', (select coalesce(jsonb_agg(v.x order by v.creata desc), '[]'::jsonb) from (
      select s.creata, jsonb_build_object(
        'id', s.id, 'corso', s.corso, 'modo', s.modo, 'stato', s.stato, 'capitoli', s.capitoli, 'mia', s.uno = me,
        'creata', s.creata, 'scade', s.creata + interval '48 hours', 'chiusa', s.chiusa,
        'altro', privato.nome_di(case when s.uno = me then s.due else s.uno end),
        'iniziato', io.sfida is not null, 'finito', io.finito is not null, 'suo_iniziato', lui.sfida is not null, 'suo_finito', lui.finito is not null,
        'miei', case when io.finito is not null then io.punti end,
        'suoi', case when lui.finito is not null and (io.finito is not null or s.stato <> 'aperta') then lui.punti end,
        'esito', case when s.vince is null then null when s.vince = 0 then 'pari' when (s.vince = 1) = (s.uno = me) then 'vinta' else 'persa' end) as x
      from privato.sfide s
      left join privato.turni io on io.sfida = s.id and io.chi = case when s.uno = me then 1 else 2 end
      left join privato.turni lui on lui.sfida = s.id and lui.chi = case when s.uno = me then 2 else 1 end
      where (s.uno = me or s.due = me) and s.stato <> 'rifiutata'
      order by s.creata desc limit 40) v));
end $$;

-- Si compare solo dopo averlo chiesto.
create or replace function public.sfide_classifica(materia text) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'primi', coalesce((select jsonb_agg(jsonb_build_object('nome', privato.nome_di(v.id), 'punti', v.punti, 'giocate', v.giocate, 'vinte', v.vinte, 'io', v.id = me.id) order by v.punti desc, v.giocate desc, v.id) from (
      select p.* from privato.punteggi p join privato.giocatori g on g.id = p.id and g.in_classifica where p.corso = materia and p.giocate > 0 order by p.punti desc, p.giocate desc, p.id limit 30) v), '[]'::jsonb),
    'posto', (select 1 + count(*) from privato.punteggi p join privato.giocatori g on g.id = p.id and g.in_classifica
      where p.corso = materia and p.giocate > 0 and p.punti > (select m.punti from privato.punteggi m where m.id = me.id and m.corso = materia)))
  from (select privato.io() as id) me
$$;

create or replace function public.sfide_preferenze(classifica boolean, inviti boolean) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if classifica is null or inviti is null then raise exception 'richiesta non valida' using errcode = '22023'; end if;
  insert into privato.giocatori (id, in_classifica, riceve_inviti) values (privato.io(), classifica, inviti)
  on conflict (id) do update set in_classifica = excluded.in_classifica, riceve_inviti = excluded.riceve_inviti;
end $$;

/* ---------------------------------------------------------------- permessi */

revoke all on public.progressi from public, anon, authenticated;
grant select, insert, update on public.progressi to authenticated;
revoke all on all tables in schema privato from public, anon, authenticated;
revoke all on all functions in schema privato from public, anon, authenticated;

revoke all on function public.leggi_progressi(), public.salva_progressi(jsonb, integer), public.nuovo_recupero(), public.recupera_conto(text, text, text), public.elimina_conto() from public, anon, authenticated;
grant execute on function public.leggi_progressi(), public.salva_progressi(jsonb, integer), public.nuovo_recupero(), public.elimina_conto() to authenticated;
grant execute on function public.recupera_conto(text, text, text) to anon, authenticated;

revoke all on function public.sfida_crea(text, text, text, smallint[]), public.sfida_apri(uuid, boolean), public.sfida_rispondi(uuid, smallint, smallint), public.sfida_lascia(uuid), public.sfide_mie(), public.sfide_classifica(text), public.sfide_preferenze(boolean, boolean) from public, anon, authenticated;
grant execute on function public.sfida_crea(text, text, text, smallint[]), public.sfida_apri(uuid, boolean), public.sfida_rispondi(uuid, smallint, smallint), public.sfida_lascia(uuid), public.sfide_mie(), public.sfide_classifica(text), public.sfide_preferenze(boolean, boolean) to authenticated;

/* ------------------------------------------- risposte giuste delle domande */

-- Scritto da `npm run banca`, non a mano: identificativo, capitolo, numero di risposte, quella giusta.
-- BANCA INIZIO
insert into privato.corsi (id, quante, secondi) values ('asd', 7, 45), ('calcolo', 7, 60)
on conflict (id) do update set quante = excluded.quante, secondi = excluded.secondi;
update privato.banca set attiva = false where attiva;
insert into privato.banca (corso, id, capitolo, risposte, giusta)
select 'asd', split_part(v, ':', 1), split_part(v, ':', 2)::smallint, split_part(v, ':', 3)::smallint, split_part(v, ':', 4)::smallint from unnest(string_to_array(replace('v1uiac.p0bgi7:1:2:0 vova2s.1yglq4z:1:2:1 v1ho6n.1cd3yz9:1:2:0 v1fjcd.mfnitf:1:2:1 vdakoc.47o8dj:1:2:0 v1mw0i.c0rqsu:1:2:1 v1sdbu.1am5vm4:2:2:0
vbakry.wuvjqe:2:2:0 v16qbd.meuidp:2:2:0 v1kvjd.1y51fvr:2:2:1 v1h0m0.1pb8oa2:2:2:0 v1ddkr.1u8kyft:3:2:0 vat2v1.1g7wdqe:3:2:1 v9pydh.6cb8nb:3:2:1
v1keyc.12y67of:3:2:0 v1mex9.1myi4hz:3:2:0 v13b57.1wbs3zn:3:2:0 vbvnto.1h59xmp:3:2:1 vo1c9s.1dnshbx:4:2:0 v1xq6r.1owv445:4:2:1 v1rnf5.ra1zlk:4:2:0
v19qle.udz2dm:4:2:0 vhdv0k.1i03weh:4:2:1 vds3gs.1ptxdn3:5:2:0 vzfyxp.r1ukbr:5:2:1 v1o1a5.lpesiy:5:2:0 v11zwi.1050olv:5:2:0 vljnca.185iaxl:6:2:0
vqjiob.1cvmjlg:6:2:1 vk0ux1.dsj1bm:6:2:0 v1glce.upd2tx:6:2:0 v55n6a.mu01oa:7:2:0 v10n93.1yyvusi:7:2:1 vgzr1x.94fh6v:7:2:0 v11lkg.ux1tsa:7:2:0
v4q3h2.fmgkvo:7:2:1 vfzza0.15w6cqc:8:2:0 v1525m.1hhtvup:8:2:1 v1avgw.on3rao:8:2:1 v1s0gt.z1nyg2:8:2:0 v18wz0.10oqcxs:8:2:0 v1md2y.1i7bsdu:9:2:0
v17qf2.1yr3qgq:9:2:0 v115l3.1emuaee:9:2:0 v19dj4.13pooln:9:2:1 v1ux5z.koyo14:10:2:1 v10gks.1qda10o:10:2:0 vl2j4q.8m4epg:10:2:0 vhl0fc.x338z2:10:2:1
v1oi4r.1kvp09s:10:2:0 v19cx3.3jdsqb:10:2:0 v11nin.ij9kzj:10:2:0 v4tu5k.133k51o:11:2:0 v12l1l.1vr23sm:11:2:1 v1xr2h.121gcci:11:2:0 v1j3x0.x408vf:12:2:0
v2y5dk.1uk9hjq:12:2:1 vs8mjw.1dr6rmu:12:2:0 v1y1ai.1lhad7o:12:2:0 vh4090.147awze:13:2:0 vupdps.133ht0q:13:2:1 vx0p1p.lg4fuu:13:2:0
vhha23.1mu8yzr:13:2:0 v1ko5x.1gcu7kr:13:2:1 veuajl.1a6vle5:14:2:1 v12zau.1pbgrd4:14:2:0 v8dqcd.1to7coy:14:2:0 vqr7nl.12xst6p:14:2:0
v16708.5stqyi:14:2:0 asym-compare-1.1sithgd:1:3:2 asym-compare-2.ymt1ck:1:3:2 asym-compare-3.1adkini:1:3:2 asym-compare-4.tlpsye:1:3:2
asym-compare-5.ut3hni:1:3:0 asym-compare-6.z9672j:1:3:2 asym-compare-7.1yqpn7w:1:3:0 asym-compare-8.5d5a1g:1:3:1 code-cost-1.o0dejw:1:4:1
code-cost-2.ya50v3:1:4:2 code-cost-3.txs026:1:4:1 code-cost-4.gcg1cy:1:4:0 code-cost-5.10nc13q:1:4:2 code-cost-6.1b59ron:1:4:2 code-cost-7.y4d2xq:1:4:1
code-cost-8.5mf91r:1:4:2 big-o-tf-1.88vaey:1:2:0 big-o-tf-2.182e6n:1:2:0 big-o-tf-3.u3vw3f:1:2:1 big-o-tf-4.6b57vy:1:2:0 big-o-tf-6.wg59zf:1:2:0
big-o-tf-7.3prlgf:1:2:0 big-o-tf-8.16ctrdl:1:2:1 big-o-tf-9.1r8hpzk:1:2:0 master-1.acnfs:2:4:2 master-2.13bsk29:2:4:0 master-3.y9wsvh:2:4:1
master-4.1qy7x1e:2:4:3 master-5.1pt8uez:2:4:2 master-6.1q0flez:2:4:2 master-7.16u61g:2:4:1 master-8.xc5hp:2:4:1 recurrence-1.1xc50i3:2:4:3
recurrence-2.1x62l8h:2:4:2 recurrence-4.132g5ei:2:4:2 recurrence-6.m8n0bz:2:4:3 recurrence-7.gfft6u:2:4:3 recurrence-8.1ne96le:2:4:2
recurrence-12.a1km2r:2:4:3 recurrence-14.1pg2lue:2:4:1 sort-props-1.11ugxg0:3:4:3 sort-props-4.pl3u6b:3:4:3 sort-props-6.9roog8:3:4:2
sort-props-7.1tybq8a:3:4:0 sort-props-8.xsmp7:3:4:0 sort-props-9.9oo2mm:3:4:3 sort-props-10.1fszrul:3:4:1 sort-props-11.1wim2jx:3:4:0
stable-inplace-1.1pw7wg4:3:4:1 stable-inplace-2.1ddb499:3:4:0 stable-inplace-3.a2saup:3:4:2 stable-inplace-4.4287l7:3:4:3
stable-inplace-5.19szw4j:3:4:1 stable-inplace-7.1jf55o5:3:4:1 stable-inplace-8.16cyt6s:3:4:2 stable-inplace-9.1hdkl02:3:4:1 dict-costs-1.f1y8zo:4:4:0
dict-costs-2.1srysps:4:4:0 dict-costs-4.1q01wcx:4:4:3 dict-costs-5.2tb9ze:4:4:3 dict-costs-7.1w4gkea:4:4:0 dict-costs-8.12pi3e5:4:4:0
dict-costs-9.1cm14t:4:4:3 dict-costs-10.ts1vfs:4:4:1 list-costs-1.1583ci1:4:4:3 list-costs-4.l72gho:4:4:2 list-costs-6.nc8l0f:4:4:3
list-costs-7.180q4a0:4:4:3 list-costs-8.zekjol:4:4:2 list-costs-12.qvgsdj:4:4:3 list-costs-14.ry6lzl:4:4:1 list-costs-20.13ujh94:4:4:1
uf-costs-1.15bdilc:9:4:3 uf-costs-2.1cre17n:9:4:2 uf-costs-4.1fw1r5n:9:4:2 uf-costs-7.cgangw:9:4:3 uf-costs-9.1g2cxla:9:4:2 uf-costs-14.nipuhv:9:4:1
resto-1.1tfx5xc:10:2:0 resto-6.o2l2lh:10:2:1 resto-7.12wu4rf:10:2:0 resto-10.1rarc32:10:2:0 resto-11.19ey9m5:10:2:0 resto-12.57l1nq:10:2:0
resto-14.1ow2k5f:10:2:1 resto-16.vq4ez1:10:2:1 technique-1.1bogdrb:10:3:2 technique-2.191fkfb:10:3:2 technique-4.enr8lc:10:3:2
technique-6.wcj0ra:10:3:2 technique-7.1ygp5z1:10:3:2 technique-8.1q5izuz:10:3:1 technique-9.10ii7ia:10:3:1 technique-12.18v9i4x:10:3:2
greedy-coins-1.18fygwu:10:2:0 greedy-coins-2.1t894qs:10:2:0 greedy-coins-3.1timvmf:10:2:0 greedy-coins-4.gi7r6p:10:2:0 greedy-coins-5.9d2za:10:2:0
greedy-coins-7.b2vp9y:10:2:1 greedy-coins-8.1srcdu9:10:2:1 greedy-coins-9.ouqglp:10:2:1 graph-basics-5.3dp6uk:11:4:2 graph-basics-9.mssnra:11:4:0
graph-basics-10.rukiuv:11:4:1 graph-basics-25.1neeseo:11:4:2 which-sp-1.15oifer:14:4:3 which-sp-4.166rava:14:4:2 which-sp-6.6f2ntv:14:4:3
which-sp-7.bs85ry:14:4:3 which-sp-12.a9cs3b:14:4:3 sp-costs-1.h36ti4:14:4:3 sp-costs-2.1i4pmtv:14:4:2 sp-costs-4.eqos4q:14:4:2
sp-costs-6.1n67vsi:14:4:3 sp-costs-7.hgdj01:14:4:3 sp-costs-8.d0ojuy:14:4:2 sp-costs-12.1yfaqru:14:4:3', E'\n', ' '), ' ')) v
on conflict (corso, id) do update set capitolo = excluded.capitolo, risposte = excluded.risposte, giusta = excluded.giusta, attiva = true;
insert into privato.banca (corso, id, capitolo, risposte, giusta)
select 'calcolo', split_part(v, ':', 1), split_part(v, ':', 2)::smallint, split_part(v, ':', 3)::smallint, split_part(v, ':', 4)::smallint from unnest(string_to_array(replace('c01-01.19bzfpw:1:3:1 c01-02.jil0hw:1:3:1 c01-03.r3dhn6:1:3:0 c01-04.1f9kdwr:1:3:0 c01-05.1fjcakp:1:3:1 c01-06.o0v1ce:1:3:1 c01-07.nb7q23:1:3:2
c01-08.107sj91:1:3:0 c01-09.4a47z0:1:3:0 c01-10.53zhmw:1:3:0 c01-11.12rs9pk:1:3:1 c01-13.voj4l7:1:3:1 c02-01.16nqcl6:2:3:1 c02-02.1mc8i81:2:3:0
c02-03.1s17j3g:2:3:1 c02-04.1dqwk13:2:3:0 c02-05.123gy97:2:3:0 c02-06.ae4pwp:2:3:1 c02-07.jjx4ks:2:3:1 c02-08.1o1p6ut:2:3:0 c02-09.1skmtkh:2:3:1
c02-10.xcn8p7:2:3:0 c02-11.1oop1a8:2:3:1 c02-13.1pbwnd9:2:3:0 c03-02.1wmfz9j:3:3:0 c03-03.ppzxys:3:3:0 c03-04.1rgowum:3:3:1 c03-05.1r2tot9:3:3:1
c03-06.7d44sr:3:3:0 c03-07.17788jy:3:3:1 c04-07.12ktdl2:4:3:2 c04-10.o32sgg:4:3:1 c04-12.tso76t:4:3:0 c04-13.hwb1rb:4:3:0 c04-14.1ltbpkq:4:3:1
c05-03.q2qmwv:5:3:2 c05-06.1qfgi72:5:3:1 c05-08.1155o9p:5:3:0 c06-01.1nwlg6s:6:3:0 c06-02.18ays10:6:3:1 c06-04.1cg5q43:6:3:0 c06-05.968a2d:6:3:0
c06-06.oayw7s:6:3:0 c06-08.hshghr:6:3:1 c06-09.fe8f9g:6:3:0 c06-10.r5fpb6:6:3:0 c06-11.1ffic6j:6:3:0 c07-02.h69q5h:7:3:0 c07-04.8h0n89:7:3:1
c07-09.108b81w:7:3:0 c08-03.146gbv7:8:3:0 c08-04.s5fu5a:8:3:1 c08-07.d5iusx:8:3:2 c09-01.hv8540:9:3:0 c09-02.158nxc5:9:3:1 c09-04.omugdx:9:3:1
c09-06.16s7p10:9:3:0 c09-07.1wem4hy:9:3:0 c09-08.t5u6v1:9:3:1 c10-01.1rvjup0:10:3:1 c10-02.1tkasng:10:3:0 c10-04.4y9muh:10:3:1 c10-05.1aulgd5:10:3:0
c10-06.1vugm4p:10:3:0 c10-08.1vv6hjq:10:3:1 c10-09.199r2ay:10:3:0 c10-10.1lskp5f:10:3:1 c10-11.1m9x3yf:10:3:1 c10-12.1sea1n1:10:3:1
c11-01.13xydzn:11:3:0 c11-02.1r6zvzl:11:3:0 c11-03.93se9s:11:3:0 c11-04.headm2:11:3:0 c11-07.1a3bp8j:11:3:0 c11-08.15j5knx:11:3:0 c11-09.tceh7:11:3:0
c11-10.1xes79f:11:3:1 c11-11.t7g369:11:3:1 c12-01.1m59jbd:12:3:0 c12-02.1knf5ct:12:3:0 c12-03.1w8dtp8:12:3:0 c12-04.1dm0vu3:12:3:0
c12-05.1gv3g0f:12:3:0 c12-06.fsggut:12:3:0 c12-07.afy6u4:12:3:0 c13-02.4lelbt:13:3:1 c13-07.18q167h:13:3:0 c13-09.1y2a9h3:13:3:0 s1-03.1nxdw88:12:3:0
s1-04.1atfm9j:1:3:0 s1-05.qwydsu:1:3:0 s1-06.1kifgh3:2:3:2 s1-07.16fip25:6:3:2 s1-10.1dc6ixe:10:3:2 s1-11.1annwp0:1:3:1 s1-13.1cmxsc1:3:3:0
s1-14.17lo0av:10:3:0 s1-15.9n8ojy:7:3:2 s1-16.1ohn0mf:6:3:1 s1-18.kk85lm:11:3:0 s1-20.8mav0f:2:3:0 s2-02.8hw1dk:13:3:2 s2-03.y4cgti:9:3:0
s2-04.1ga3rrz:6:3:0 s2-05.d9bnpw:1:3:1 s2-06.xi0t2w:1:3:2 s2-08.1i1wxjx:4:3:0 s2-09.jel82q:2:3:0 s2-10.1bmbz8j:10:3:2 s2-12.1drcg10:2:3:2
s2-14.in0sia:7:3:0 s2-15.1ihs2mw:1:3:1 s2-16.9oq7e6:8:3:1 s2-17.2pm2i2:7:3:0 s2-18.1hleoep:12:3:1 s2-19.1ax1tdl:3:3:1 s2-20.pgpdox:11:3:0
s3-01.1f7ljns:6:3:1 s3-04.1i0a8gn:1:3:2 s3-05.1qalqz:8:3:2 s3-06.9ezek5:2:3:2 s3-07.1b5g0tk:9:3:1 s3-08.1wo8af1:1:3:1 s3-10.1b1h8z1:1:3:1
s3-11.sbo2df:12:3:0 s3-13.1tu8hqt:3:3:1 s3-15.pkgqev:11:3:1 s3-17.mr9aef:10:3:2 s3-18.5wwy0d:2:3:2 s3-20.ys7d1f:2:3:1 s4-01.xbhqvq:9:3:0
s4-03.18wqv5t:11:3:0 s4-05.1q988g3:7:3:1 s4-07.53ngju:2:3:1 s4-08.1ybnywb:10:3:0 s4-09.v25rq4:10:3:1 s4-10.1w61jl3:7:3:2 s4-11.10ylngr:12:3:2
s4-12.afue3y:1:3:0 s4-14.1d5dle8:13:3:0 s4-15.1iojfq8:4:3:2 s4-16.etkup5:6:3:0 s4-17.loym3h:2:3:0 s4-18.10ufni6:2:3:2 s4-19.9shbw8:3:3:2
s4-20.1s1jcb3:8:3:2 s5-01.4vxoa5:10:3:1 s5-02.1we4639:11:3:0 s5-03.a8qpwo:2:3:1 s5-04.19x6h79:2:3:0 s5-06.swtjs7:2:3:2 s5-07.1hdiqj3:6:3:0
s5-11.16sdvmu:10:3:1 s5-12.a3qjks:8:3:1 s5-13.avexjz:1:3:0 s5-14.on5dh8:7:3:0 s5-15.hb9lti:12:3:1 s5-17.y0cfyg:6:3:2 s5-19.4ajdri:3:3:0
s5-20.vb3fqm:1:3:0 s6-01.x5sc68:1:3:1 s6-04.4wd9d1:10:3:0 s6-05.ydakg8:10:3:1 s6-06.1526ny0:1:3:1 s6-07.1qxt88a:3:3:1 s6-08.jrqneu:6:3:1
s6-09.1w1yw62:12:3:1 s6-10.19hni7b:2:3:1 s6-11.1de2m0s:2:3:1 s6-12.1pkou1u:13:3:0 s6-13.1mxg37a:9:3:0 s6-14.18iwsvo:6:3:0 s6-17.14xq9az:1:3:2
s6-18.mcualp:2:3:2 s6-19.191352u:7:3:0 s6-20.1rjro03:11:3:2 f000.3e2f6y:7:3:0 f001.ox14ue:7:3:0 f003.1efb6ou:1:3:1 f004.1qd0cve:9:3:2
f005.182mxij:11:3:0 f009.1q5p5un:8:3:1 f010.1vb711v:4:3:1 f011.48nkl8:4:3:1 f012.138l800:1:3:1 f013.45izct:1:3:2 f014.1ky7rcm:11:3:2 f016.d4fyy4:7:3:1
f017.1swr712:7:3:1 f018.qs737c:6:3:1 f019.1dj8zaq:6:3:2 f020.hp8ci4:2:3:2 f022.1okfi6b:1:3:0 f023.zye8ls:2:3:0 f024.1r0rb3r:10:3:1 f027.5u7ye1:2:3:1
f028.u6g92p:8:3:1 f029.1lozgbd:11:3:2 f031.1yoni6h:11:3:1 f032.lue9vc:1:3:0 f037.tz864r:2:3:1 f039.1ysh9tu:6:3:1 f044.1vwrqno:2:3:2 f045.296fvx:13:3:1
f046.1b5rlhm:1:3:0 f047.4qsqi8:1:3:1 f050.1w3pnft:11:3:2 f051.1cgee0v:10:3:0 f052.32vejg:10:3:0 f055.1aaezh4:11:3:2 f056.2ef074:7:3:2 f057.nnjiec:2:3:1
f058.ruxctf:2:3:1 f059.i4u6ky:11:3:0 f060.1pv84p2:7:3:2 f062.5swrls:4:3:0 f063.1s66r2c:8:3:2 f064.1lr7pmb:10:3:0 f065.q3ogru:6:3:2 f067.1usx5n8:1:3:1
f069.18dhuwj:11:3:0 f071.kleyea:11:3:0 f072.ss5dzo:13:3:0 f073.1pk2wke:2:3:1 f074.1x2880n:1:3:2 f077.a9o1y7:11:3:0 f079.yojdc9:2:3:1 f080.40yasw:10:3:2
f081.2mblau:2:3:0 f085.1n6kpu4:2:3:2 f088.14id17y:11:3:2 f089.1nii0cp:4:3:1 f090.1ytityn:10:3:1 f092.1iantgj:2:3:1 f094.4j8kdy:6:3:2 f095.zsqhsw:11:3:2
f098.1v6lhxo:4:3:1 f101.11z78m9:1:3:2 f107.1ie9ggp:10:3:2 f108.1q1vhh9:8:3:2 f110.1e2b49g:2:3:2 f111.1dr3ga7:2:3:1 f112.1efledn:11:3:1
f113.kjejw2:8:3:2 f117.17emja6:10:3:1 f118.g4pdhg:4:3:2 f119.f9d7ml:11:3:1 f120.19srfyz:2:3:1 f121.1r4zza3:1:3:2 f124.1pwm6jb:11:3:1 f125.ioezv0:10:3:0
f129.qklwvn:2:3:1 f130.1xphsim:11:3:2 f132.1d0qzcp:1:3:1 f133.upep10:2:3:2 f135.17arek2:7:3:0 f136.1jkcye5:11:3:2 f139.1klump4:7:3:1 f140.1cb4jlu:9:3:1
f144.11za1l9:11:3:2 f145.1puink8:10:3:2 f146.5sczho:11:3:1 f148.uqczb6:2:3:0 f149.olnapi:2:3:2 f151.69r3ar:7:3:1', E'\n', ' '), ' ')) v
on conflict (corso, id) do update set capitolo = excluded.capitolo, risposte = excluded.risposte, giusta = excluded.giusta, attiva = true;
-- BANCA FINE

-- SGQ ISO 9001 · Percorso condiviso tra azienda e consulente
-- Eseguire una volta nel progetto Supabase (SQL Editor → incolla → Run).

-- Chi può creare percorsi. Aggiungere le email dei consulenti con:
--   insert into public.consulenti (email) values ('nome@studio.it');
create table if not exists public.consulenti (
  email text primary key check (email = lower(email))
);

create table if not exists public.percorsi (
  id uuid primary key default gen_random_uuid(),
  azienda text not null,
  state jsonb,                         -- stesso formato dell'export JSON (sgq9001-percorso-completo v3)
  version integer not null default 0,  -- per il controllo dei conflitti
  avanzamento jsonb,                   -- riepilogo calcolato al salvataggio (per l'elenco)
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  updated_by_email text
);

create table if not exists public.membri (
  percorso_id uuid not null references public.percorsi (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  email text not null,
  ruolo text not null check (ruolo in ('consulente', 'cliente')),
  created_at timestamptz not null default now(),
  primary key (percorso_id, user_id)
);
create index if not exists membri_user_idx on public.membri (user_id);

create table if not exists public.inviti (
  percorso_id uuid not null references public.percorsi (id) on delete cascade,
  email text not null check (email = lower(email)),
  ruolo text not null check (ruolo in ('consulente', 'cliente')),
  invitato_da uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  primary key (percorso_id, email)
);
create index if not exists inviti_email_idx on public.inviti (email);

alter table public.consulenti enable row level security;
alter table public.percorsi enable row level security;
alter table public.membri enable row level security;
alter table public.inviti enable row level security;

-- ---------- funzioni di supporto ----------
create or replace function public.mia_email() returns text
language sql stable set search_path = '' as $$
  select lower(coalesce(auth.jwt() ->> 'email', ''))
$$;

create or replace function public.ruolo_in(p_percorso uuid) returns text
language sql stable security definer set search_path = '' as $$
  select ruolo from public.membri where percorso_id = p_percorso and user_id = auth.uid()
$$;

create or replace function public.sono_consulente() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.consulenti where email = public.mia_email())
$$;

-- ---------- policy (lettura diretta; le scritture passano dalle funzioni) ----------
drop policy if exists percorsi_select on public.percorsi;
create policy percorsi_select on public.percorsi for select to authenticated
  using (public.ruolo_in(id) is not null);
drop policy if exists percorsi_delete on public.percorsi;
create policy percorsi_delete on public.percorsi for delete to authenticated
  using (public.ruolo_in(id) = 'consulente');

drop policy if exists membri_select on public.membri;
create policy membri_select on public.membri for select to authenticated
  using (public.ruolo_in(percorso_id) is not null);
drop policy if exists membri_delete on public.membri;
create policy membri_delete on public.membri for delete to authenticated
  using (public.ruolo_in(percorso_id) = 'consulente' and user_id <> auth.uid());

drop policy if exists inviti_select on public.inviti;
create policy inviti_select on public.inviti for select to authenticated
  using (public.ruolo_in(percorso_id) is not null);
drop policy if exists inviti_insert on public.inviti;
create policy inviti_insert on public.inviti for insert to authenticated
  with check (public.ruolo_in(percorso_id) = 'consulente' and invitato_da = auth.uid());
drop policy if exists inviti_delete on public.inviti;
create policy inviti_delete on public.inviti for delete to authenticated
  using (public.ruolo_in(percorso_id) = 'consulente');

grant select, delete on public.percorsi to authenticated;
grant select, delete on public.membri to authenticated;
grant select, insert, delete on public.inviti to authenticated;
revoke all on public.consulenti from anon, authenticated;

-- ---------- operazioni ----------
-- Crea un percorso: solo per i consulenti registrati in public.consulenti.
create or replace function public.crea_percorso(p_azienda text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare v_id uuid;
begin
  if auth.uid() is null then raise exception 'Accesso richiesto' using errcode = '42501'; end if;
  if not public.sono_consulente() then
    raise exception 'Solo un consulente può creare un percorso' using errcode = '42501';
  end if;
  if coalesce(trim(p_azienda), '') = '' then raise exception 'Indica il nome dell''azienda'; end if;
  insert into public.percorsi (azienda, created_by, updated_by_email)
    values (trim(p_azienda), auth.uid(), public.mia_email()) returning id into v_id;
  insert into public.membri (percorso_id, user_id, email, ruolo)
    values (v_id, auth.uid(), public.mia_email(), 'consulente');
  return v_id;
end $$;

-- Al login: trasforma gli inviti ricevuti in accessi.
create or replace function public.accetta_inviti() returns integer
language plpgsql security definer set search_path = '' as $$
declare v_n integer;
begin
  if auth.uid() is null then return 0; end if;
  insert into public.membri (percorso_id, user_id, email, ruolo)
    select percorso_id, auth.uid(), email, ruolo from public.inviti where email = public.mia_email()
    on conflict (percorso_id, user_id) do nothing;
  get diagnostics v_n = row_count;
  delete from public.inviti where email = public.mia_email();
  return v_n;
end $$;

-- Salva lo stato con controllo di versione.
-- Il 2° livello (validazione del consulente, chiave "gv") lo può cambiare solo un consulente:
-- se salva un cliente, i valori "gv" restano quelli già registrati.
create or replace function public.salva_stato(p_id uuid, p_state jsonb, p_base integer, p_avanzamento jsonb)
returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_ruolo text := public.ruolo_in(p_id);
  v_cur public.percorsi%rowtype;
  v_gv jsonb;
begin
  if v_ruolo is null then raise exception 'Accesso negato' using errcode = '42501'; end if;
  select * into v_cur from public.percorsi where id = p_id for update;
  if v_cur.version <> p_base then
    return jsonb_build_object('ok', false, 'conflict', true, 'version', v_cur.version,
                              'state', v_cur.state, 'by', v_cur.updated_by_email);
  end if;
  if p_state is null and v_ruolo <> 'consulente' then
    raise exception 'Solo il consulente può azzerare il percorso' using errcode = '42501';
  end if;
  if p_state is not null and v_ruolo = 'cliente' then
    v_gv := v_cur.state -> 'gv';
    if v_gv is null then
      select coalesce(jsonb_agg(jsonb_build_object('e', '0', 'p', '', 'd', '', 'n', '')), '[]'::jsonb)
        into v_gv from jsonb_array_elements(coalesce(p_state -> 'gv', '[]'::jsonb));
    end if;
    p_state := jsonb_set(p_state, '{gv}', v_gv);
  end if;
  update public.percorsi set
    state = p_state,
    version = v_cur.version + 1,
    avanzamento = p_avanzamento,
    azienda = coalesce(nullif(trim(p_state ->> 'azienda'), ''), v_cur.azienda),
    updated_at = now(),
    updated_by_email = public.mia_email()
  where id = p_id;
  return jsonb_build_object('ok', true, 'version', v_cur.version + 1, 'gv', p_state -> 'gv');
end $$;

revoke execute on function public.crea_percorso(text) from public, anon;
revoke execute on function public.accetta_inviti() from public, anon;
revoke execute on function public.salva_stato(uuid, jsonb, integer, jsonb) from public, anon;
grant execute on function public.crea_percorso(text) to authenticated;
grant execute on function public.accetta_inviti() to authenticated;
grant execute on function public.salva_stato(uuid, jsonb, integer, jsonb) to authenticated;
grant execute on function public.sono_consulente() to authenticated;

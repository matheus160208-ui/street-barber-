-- Street Company Barbearia — esquema inicial
-- Executar no SQL Editor do Supabase (ou `supabase db push`).
-- Modelo: as tabelas guardam o RASCUNHO editado no painel; "publicar" grava um
-- snapshot em public.releases, que é a única fonte lida pelo site público.

-- gen_random_uuid() é nativo no PostgreSQL 13+.

-- ---------------------------------------------------------------------------
-- Administradores
-- ---------------------------------------------------------------------------
create table public.admin_users (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.admin_users enable row level security;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.admin_users where user_id = (select auth.uid())
  );
$$;
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

create policy "admin lê a própria linha" on public.admin_users
  for select to authenticated using (user_id = (select auth.uid()));

-- ---------------------------------------------------------------------------
-- Conteúdo editável (rascunho)
-- ---------------------------------------------------------------------------
create table public.site_settings (
  id smallint primary key default 1 check (id = 1),
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table public.content_sections (
  key text primary key check (key ~ '^[a-z_]{2,40}$'),
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table public.services (
  id uuid primary key default gen_random_uuid(),
  category text not null check (category in ('cortes', 'barba', 'acabamentos', 'combos')),
  name text not null check (char_length(name) between 2 and 80),
  description text check (char_length(description) <= 600),
  price_cents integer check (price_cents is null or price_cents between 0 and 10000000),
  duration_minutes integer check (duration_minutes is null or duration_minutes between 5 and 600),
  image_path text,
  active boolean not null default true,
  position integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.plans (
  id uuid primary key default gen_random_uuid(),
  family text not null check (family in ('unlimited', 'week')),
  modality text not null check (modality in ('corte', 'barba', 'corte_barba')),
  name text not null check (char_length(name) between 2 and 80),
  price_cents integer not null check (price_cents between 0 and 10000000),
  period_label text check (char_length(period_label) <= 40),
  description text check (char_length(description) <= 600),
  conditions text check (char_length(conditions) <= 600),
  image_path text,
  published boolean not null default true,
  position integer not null default 0,
  updated_at timestamptz not null default now(),
  unique (family, modality)
);

create table public.gallery_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 40),
  slug text not null unique check (slug ~ '^[a-z0-9-]{2,40}$'),
  position integer not null default 0
);

create table public.gallery_items (
  id uuid primary key default gen_random_uuid(),
  category_id uuid references public.gallery_categories (id) on delete set null,
  image_path text not null,
  width integer,
  height integer,
  alt text not null check (char_length(alt) between 3 and 200),
  caption text check (char_length(caption) <= 200),
  is_conceptual boolean not null default false,
  active boolean not null default true,
  position integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  author_name text not null check (char_length(author_name) between 2 and 80),
  rating smallint check (rating is null or rating between 1 and 5),
  body text not null check (char_length(body) between 3 and 1200),
  source text not null default 'presencial'
    check (source in ('google', 'instagram', 'whatsapp', 'presencial', 'outro')),
  source_url text,
  review_date date,
  status text not null default 'pending' check (status in ('pending', 'approved')),
  active boolean not null default true,
  position integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Publicação e histórico
-- ---------------------------------------------------------------------------
create table public.releases (
  id bigint generated always as identity primary key,
  snapshot jsonb not null,
  note text check (char_length(note) <= 200),
  published_at timestamptz not null default now(),
  published_by uuid references auth.users (id) on delete set null
);
create index releases_published_at_idx on public.releases (published_at desc);

create table public.change_log (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  user_id uuid,
  entity text not null,
  entity_id text,
  action text not null,
  before jsonb,
  after jsonb
);
create index change_log_at_idx on public.change_log (at desc);

-- Tentativas de login (acesso apenas via chave secreta do servidor)
create table public.login_attempts (
  id bigint generated always as identity primary key,
  key_hash text not null,
  success boolean not null,
  at timestamptz not null default now()
);
create index login_attempts_key_at_idx on public.login_attempts (key_hash, at desc);

-- ---------------------------------------------------------------------------
-- Gatilhos: updated_at e auditoria
-- ---------------------------------------------------------------------------
create or replace function public.touch_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create or replace function public.audit_change()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  v_id text;
begin
  if tg_op = 'DELETE' then
    v_id := coalesce(to_jsonb(old) ->> 'id', to_jsonb(old) ->> 'key');
    insert into public.change_log (user_id, entity, entity_id, action, before, after)
    values ((select auth.uid()), tg_table_name, v_id, 'delete', to_jsonb(old), null);
    return old;
  elsif tg_op = 'UPDATE' then
    if to_jsonb(old) - 'updated_at' = to_jsonb(new) - 'updated_at' then
      return new;
    end if;
    v_id := coalesce(to_jsonb(new) ->> 'id', to_jsonb(new) ->> 'key');
    insert into public.change_log (user_id, entity, entity_id, action, before, after)
    values ((select auth.uid()), tg_table_name, v_id, 'update', to_jsonb(old), to_jsonb(new));
    return new;
  else
    v_id := coalesce(to_jsonb(new) ->> 'id', to_jsonb(new) ->> 'key');
    insert into public.change_log (user_id, entity, entity_id, action, before, after)
    values ((select auth.uid()), tg_table_name, v_id, 'create', null, to_jsonb(new));
    return new;
  end if;
end;
$$;

do $$
declare t text;
begin
  foreach t in array array['site_settings', 'content_sections', 'services', 'plans',
                           'gallery_items', 'reviews'] loop
    execute format('create trigger %I before update on public.%I
                    for each row execute function public.touch_updated_at()', t || '_touch', t);
  end loop;
  foreach t in array array['site_settings', 'content_sections', 'services', 'plans',
                           'gallery_categories', 'gallery_items', 'reviews'] loop
    execute format('create trigger %I after insert or update or delete on public.%I
                    for each row execute function public.audit_change()', t || '_audit', t);
  end loop;
end;
$$;

create or replace function public.audit_release()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.change_log (user_id, entity, entity_id, action, before, after)
  values ((select auth.uid()), 'releases', new.id::text, 'publish', null,
          jsonb_build_object('note', new.note));
  return new;
end;
$$;
create trigger releases_audit after insert on public.releases
  for each row execute function public.audit_release();

-- ---------------------------------------------------------------------------
-- RLS: rascunho só para administradores; snapshot publicado é público
-- ---------------------------------------------------------------------------
do $$
declare t text;
begin
  foreach t in array array['site_settings', 'content_sections', 'services', 'plans',
                           'gallery_categories', 'gallery_items', 'reviews'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('create policy "admin gerencia" on public.%I for all to authenticated
                    using ((select public.is_admin())) with check ((select public.is_admin()))', t);
  end loop;
end;
$$;

alter table public.releases enable row level security;
create policy "site público lê publicações" on public.releases
  for select to anon, authenticated using (true);
create policy "admin publica" on public.releases
  for insert to authenticated
  with check ((select public.is_admin()) and published_by = (select auth.uid()));

alter table public.change_log enable row level security;
create policy "admin lê histórico" on public.change_log
  for select to authenticated using ((select public.is_admin()));

alter table public.login_attempts enable row level security;
-- sem políticas: somente a chave secreta (service role) acessa

-- Limpeza periódica de tentativas antigas (chamada pelo servidor)
create or replace function public.prune_login_attempts()
returns void language sql security definer set search_path = '' as $$
  delete from public.login_attempts where at < now() - interval '2 days';
$$;
revoke all on function public.prune_login_attempts() from public, anon, authenticated;
grant execute on function public.prune_login_attempts() to service_role;

-- ---------------------------------------------------------------------------
-- Storage: bucket público para leitura; escrita somente por administradores
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 8388608,
        array['image/jpeg', 'image/png', 'image/webp', 'image/avif'])
on conflict (id) do nothing;

create policy "admin lista mídia" on storage.objects
  for select to authenticated
  using (bucket_id = 'media' and (select public.is_admin()));
create policy "admin envia mídia" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'media' and (select public.is_admin()));
create policy "admin altera mídia" on storage.objects
  for update to authenticated
  using (bucket_id = 'media' and (select public.is_admin()));
create policy "admin remove mídia" on storage.objects
  for delete to authenticated
  using (bucket_id = 'media' and (select public.is_admin()));

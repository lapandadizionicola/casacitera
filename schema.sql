-- Supabase > SQL Editor: incolla tutto e premi Run. Si puo' rieseguire senza danni.
create table if not exists public.staff (user_id uuid primary key references auth.users(id) on delete cascade);
alter table public.staff enable row level security;

create or replace function public.is_staff() returns boolean
language sql security definer set search_path = '' stable
as $$ select exists (select 1 from public.staff where user_id = auth.uid()) $$;

create table if not exists public.contenuti (
  id bigint generated always as identity primary key,
  tipo text not null check (tipo in ('impostazioni','ricette','notizie','video','foto','campagna','segreti','consigli','orto')),
  dati jsonb not null,
  ordine bigint not null default 0,
  visibile boolean not null default true
);
create unique index if not exists una_impostazione on public.contenuti (tipo) where tipo = 'impostazioni';
alter table public.contenuti enable row level security;
drop policy if exists lettura on public.contenuti;
create policy lettura on public.contenuti for select using (visibile or public.is_staff());
drop policy if exists scrittura on public.contenuti;
create policy scrittura on public.contenuti for all to authenticated using (public.is_staff()) with check (public.is_staff());
grant select on public.contenuti to anon, authenticated;
grant insert, update, delete on public.contenuti to authenticated;

insert into storage.buckets (id, name, public) values ('foto','foto',true) on conflict (id) do nothing;
drop policy if exists "staff carica foto" on storage.objects;
create policy "staff carica foto" on storage.objects for insert to authenticated with check (bucket_id = 'foto' and public.is_staff());

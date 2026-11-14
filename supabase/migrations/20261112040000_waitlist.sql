-- Liste d'attente / bêta-testeurs, alimentée par le site vitrine (site/index.html).
-- Tout le monde peut s'inscrire, personne ne peut lire la liste sauf les admins.
create table if not exists public.waitlist (
  id bigint generated always as identity primary key,
  email text not null unique
    check (length(email) <= 254 and email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  wants_beta boolean not null default true,
  source text not null default 'site' check (length(source) <= 40),
  created_at timestamptz not null default now()
);

alter table public.waitlist enable row level security;

drop policy if exists "waitlist_insert_public" on public.waitlist;
create policy "waitlist_insert_public" on public.waitlist
  for insert to anon, authenticated with check (true);

drop policy if exists "waitlist_admin_read" on public.waitlist;
create policy "waitlist_admin_read" on public.waitlist
  for select to authenticated using (public.is_admin());

drop policy if exists "waitlist_admin_delete" on public.waitlist;
create policy "waitlist_admin_delete" on public.waitlist
  for delete to authenticated using (public.is_admin());

grant insert on public.waitlist to anon, authenticated;
grant select, delete on public.waitlist to authenticated;

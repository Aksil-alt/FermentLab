-- =============================================================================
-- FermentLab — rôle administrateur
-- • profiles.role : 'user' ou 'admin'
-- • Le tout premier compte créé devient automatiquement admin.
-- • Les admins gèrent toutes les recettes, le statut Premium et les rôles.
-- =============================================================================

alter table public.profiles
  add column role text not null default 'user' check (role in ('user', 'admin'));

create or replace function public.is_admin(uid uuid default auth.uid())
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select p.role = 'admin' from public.profiles p where p.id = uid), false);
$$;

-- Seuls le serveur (service_role) et les admins peuvent changer Premium et rôle.
create or replace function public.protect_premium_columns()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if auth.role() <> 'service_role' and not public.is_admin() then
    new.is_premium := old.is_premium;
    new.premium_expires_at := old.premium_expires_at;
    new.role := old.role;
  end if;
  return new;
end;
$$;

-- Premier inscrit = admin.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, display_name, avatar_path, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name'),
    new.raw_user_meta_data ->> 'avatar_url',
    case when exists (select 1 from public.profiles where role = 'admin') then 'user' else 'admin' end
  );
  return new;
end;
$$;

-- Si des comptes existent déjà sans admin, le plus ancien devient admin.
update public.profiles set role = 'admin'
where id = (select id from public.profiles order by created_at limit 1)
  and not exists (select 1 from public.profiles where role = 'admin');

-- Accès admin
create policy "admin modifie les profils" on public.profiles for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy "admin gère les recettes" on public.recipes for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy "admin gère le contenu des recettes" on public.recipe_contents for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy "admin supprime les commentaires" on public.comments for delete to authenticated
  using (public.is_admin());

-- Tableau de bord
create or replace function public.admin_stats()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'Accès réservé aux administrateurs'; end if;
  return jsonb_build_object(
    'users',               (select count(*) from public.profiles),
    'users_7d',            (select count(*) from public.profiles where created_at > now() - interval '7 days'),
    'premium',             (select count(*) from public.profiles where is_premium),
    'admins',              (select count(*) from public.profiles where role = 'admin'),
    'fermentations',       (select count(*) from public.fermentations),
    'fermentations_active',(select count(*) from public.fermentations where status = 'en_cours'),
    'fermentations_public',(select count(*) from public.fermentations where is_public),
    'entries_7d',          (select count(*) from public.fermentation_entries where created_at > now() - interval '7 days'),
    'analyses_month',      (select count(*) from public.photo_analyses where created_at >= date_trunc('month', now())),
    'recipes',             (select count(*) from public.recipes),
    'recipes_premium',     (select count(*) from public.recipes where is_premium),
    'recipes_community',   (select count(*) from public.recipes where author_id is not null)
  );
end;
$$;

-- Liste des utilisateurs avec leur email (auth.users n'est pas lisible autrement).
create or replace function public.admin_list_users(search text default null)
returns table (
  id uuid, email text, username text, display_name text, role text, level public.user_level,
  is_premium boolean, premium_expires_at timestamptz, created_at timestamptz, last_sign_in_at timestamptz,
  fermentation_count int
)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.is_admin() then raise exception 'Accès réservé aux administrateurs'; end if;
  return query
    select p.id, u.email::text, p.username::text, p.display_name, p.role, p.level,
           p.is_premium, p.premium_expires_at, p.created_at, u.last_sign_in_at,
           (select count(*)::int from public.fermentations f where f.user_id = p.id)
    from public.profiles p
    join auth.users u on u.id = p.id
    where search is null or search = ''
       or u.email ilike '%' || search || '%'
       or p.username::text ilike '%' || search || '%'
       or p.display_name ilike '%' || search || '%'
    order by p.created_at desc
    limit 200;
end;
$$;

revoke execute on function public.admin_stats() from anon;
revoke execute on function public.admin_list_users(text) from anon;

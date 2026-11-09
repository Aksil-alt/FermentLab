-- =============================================================================
-- FermentLab — recettes enrichies + contenu Premium protégé
--
-- Principe : la fiche « vitrine » d'une recette (titre, description, durée,
-- difficulté…) est visible par tous les utilisateurs connectés, pour qu'on
-- puisse afficher les recettes Premium verrouillées dans la bibliothèque.
-- Le contenu (ingrédients, étapes, astuces, dépannage) vit dans une table
-- séparée, recipe_contents, que la RLS ne livre qu'aux abonnés Premium
-- quand la recette est Premium. Impossible de le lire en contournant l'appli.
-- =============================================================================

-- 1. Difficulté : libellés alignés sur le vocabulaire de l'appli
alter type public.difficulty rename value 'facile' to 'debutant';
alter type public.difficulty rename value 'moyen' to 'intermediaire';
alter type public.difficulty rename value 'difficile' to 'avance';

-- 2. Nouvelles colonnes « vitrine »
alter table public.recipes rename column summary to description;

alter table public.recipes
  add column slug text,
  add column family text,
  add column duration_min_days int,
  add column duration_max_days int,
  add column yield text,
  add column success_rate int check (success_rate between 0 and 100),
  add column sort_order int not null default 100;

update public.recipes set
  duration_min_days = duration_days,
  duration_max_days = duration_days,
  slug = lower(regexp_replace(title, '[^a-zA-Z0-9]+', '-', 'g')) || '-' || left(id::text, 6),
  family = case
    when category in ('kombucha', 'kefir_eau', 'hydromel', 'vinaigre') then 'boisson'
    when category in ('kimchi', 'choucroute', 'legumes_lactofermentes') then 'legume'
    when category in ('kefir_lait', 'fromage_vegetal') then 'laitier'
    else 'autre'
  end;

alter table public.recipes
  alter column slug set not null,
  alter column family set not null,
  alter column duration_min_days set not null,
  alter column duration_max_days set not null,
  add constraint recipes_slug_key unique (slug),
  add constraint recipes_family_check check (family in ('boisson', 'legume', 'laitier', 'autre')),
  add constraint recipes_duration_check check (duration_min_days > 0 and duration_max_days >= duration_min_days),
  drop column duration_days;

create index recipes_family_idx on public.recipes (family);

-- 3. Contenu protégé
create table public.recipe_contents (
  recipe_id       uuid primary key references public.recipes (id) on delete cascade,
  ingredients     jsonb not null default '[]'::jsonb, -- [{ "name": "...", "quantity": "..." }]
  steps           jsonb not null default '[]'::jsonb, -- [{ "title": "...", "body": "...", "day": 0 }]
  tips            jsonb not null default '[]'::jsonb, -- ["..."]
  troubleshooting jsonb not null default '[]'::jsonb  -- [{ "problem": "...", "cause": "...", "solution": "...", "severity": "info|warning|danger" }]
);

insert into public.recipe_contents (recipe_id, ingredients, steps)
select id, ingredients, steps from public.recipes;

alter table public.recipes drop column ingredients, drop column steps;

-- 4. Règles d'accès
alter table public.recipe_contents enable row level security;

-- La vitrine est visible par tous (y compris les recettes Premium, affichées verrouillées).
drop policy "recettes visibles" on public.recipes;
create policy "recettes visibles" on public.recipes for select to authenticated
  using (is_public or author_id = auth.uid());

-- Le contenu : gratuit pour tous, Premium pour les abonnés, et toujours pour l'auteur.
create policy "contenu des recettes" on public.recipe_contents for select to authenticated
  using (exists (
    select 1 from public.recipes r
    where r.id = recipe_id
      and (r.author_id = auth.uid() or (r.is_public and (not r.is_premium or public.is_premium())))
  ));

create policy "contenu de ses recettes" on public.recipe_contents for all to authenticated
  using (exists (select 1 from public.recipes r where r.id = recipe_id and r.author_id = auth.uid()))
  with check (exists (select 1 from public.recipes r where r.id = recipe_id and r.author_id = auth.uid()));

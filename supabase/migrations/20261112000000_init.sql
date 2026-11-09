-- =============================================================================
-- FermentLab — schéma initial
-- Suivi de fermentation, recettes, communauté, messagerie, marketplace, premium.
-- Toutes les tables ont la RLS activée. Les fichiers vont dans Supabase Storage.
-- =============================================================================

create extension if not exists "pgcrypto";
create extension if not exists "citext";

-- -----------------------------------------------------------------------------
-- Types énumérés
-- -----------------------------------------------------------------------------
create type public.user_level as enum ('debutant', 'intermediaire', 'expert');

create type public.ferment_category as enum (
  'kombucha', 'kefir_eau', 'kefir_lait', 'kimchi', 'choucroute', 'legumes_lactofermentes',
  'miso', 'tempeh', 'levain', 'fromage_vegetal', 'vinaigre', 'hydromel', 'autre'
);

create type public.fermentation_status as enum ('en_cours', 'reussie', 'ratee', 'abandonnee');
create type public.entry_kind as enum ('note', 'mesure', 'photo', 'etape');
create type public.analysis_verdict as enum ('sain', 'a_surveiller', 'probleme');
create type public.difficulty as enum ('facile', 'moyen', 'difficile');
create type public.listing_category as enum ('starter', 'kit', 'bocal', 'materiel', 'autre');
create type public.listing_status as enum ('brouillon', 'active', 'epuisee', 'archivee');
create type public.order_status as enum ('en_attente', 'payee', 'expediee', 'livree', 'annulee', 'remboursee');

-- -----------------------------------------------------------------------------
-- Utilitaires
-- -----------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- -----------------------------------------------------------------------------
-- Profils
-- -----------------------------------------------------------------------------
create table public.profiles (
  id            uuid primary key references auth.users (id) on delete cascade,
  username      citext unique check (username ~ '^[a-zA-Z0-9_.]{3,24}$'),
  display_name  text check (char_length(display_name) <= 60),
  avatar_path   text,
  bio           text check (char_length(bio) <= 280),
  level         public.user_level not null default 'debutant',
  favorite_categories public.ferment_category[] not null default '{}',
  -- Mis à jour uniquement par le webhook RevenueCat (service_role), voir trigger plus bas.
  is_premium    boolean not null default false,
  premium_expires_at timestamptz,
  onboarded     boolean not null default false,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create trigger profiles_updated_at before update on public.profiles
  for each row execute function public.set_updated_at();

-- Empêche un utilisateur de s'auto-attribuer le premium.
create or replace function public.protect_premium_columns()
returns trigger language plpgsql as $$
begin
  if auth.role() <> 'service_role' then
    new.is_premium := old.is_premium;
    new.premium_expires_at := old.premium_expires_at;
  end if;
  return new;
end;
$$;

create trigger profiles_protect_premium before update on public.profiles
  for each row execute function public.protect_premium_columns();

-- Crée automatiquement le profil à l'inscription (email ou Google).
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, display_name, avatar_path)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name'),
    new.raw_user_meta_data ->> 'avatar_url'
  );
  return new;
end;
$$;

create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.is_premium(uid uuid default auth.uid())
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce(
    (select p.is_premium and (p.premium_expires_at is null or p.premium_expires_at > now())
     from public.profiles p where p.id = uid),
    false);
$$;

-- -----------------------------------------------------------------------------
-- Recettes
-- -----------------------------------------------------------------------------
create table public.recipes (
  id             uuid primary key default gen_random_uuid(),
  author_id      uuid references public.profiles (id) on delete set null, -- null = recette officielle
  title          text not null check (char_length(title) between 3 and 120),
  summary        text,
  category       public.ferment_category not null,
  difficulty     public.difficulty not null default 'facile',
  prep_minutes   int check (prep_minutes >= 0),
  duration_days  int not null check (duration_days > 0),
  temp_min_c     numeric(4,1),
  temp_max_c     numeric(4,1),
  equipment      text[] not null default '{}',
  ingredients    jsonb not null default '[]'::jsonb, -- [{ "name": "Thé noir", "quantity": "8 g" }]
  steps          jsonb not null default '[]'::jsonb, -- [{ "title": "...", "body": "...", "day": 0 }]
  image_path     text,
  is_public      boolean not null default true,
  is_premium     boolean not null default false,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

create index recipes_category_idx on public.recipes (category);
create index recipes_author_idx on public.recipes (author_id);
create trigger recipes_updated_at before update on public.recipes
  for each row execute function public.set_updated_at();

create table public.recipe_favorites (
  user_id    uuid not null references public.profiles (id) on delete cascade,
  recipe_id  uuid not null references public.recipes (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, recipe_id)
);

-- -----------------------------------------------------------------------------
-- Fermentations (cœur de l'app)
-- -----------------------------------------------------------------------------
create table public.fermentations (
  id               uuid primary key default gen_random_uuid(),
  user_id          uuid not null references public.profiles (id) on delete cascade,
  recipe_id        uuid references public.recipes (id) on delete set null,
  title            text not null check (char_length(title) between 1 and 120),
  category         public.ferment_category not null,
  status           public.fermentation_status not null default 'en_cours',
  started_at       timestamptz not null default now(),
  expected_end_at  timestamptz,
  ended_at         timestamptz,
  ingredients      jsonb not null default '[]'::jsonb,
  vessel           text,             -- ex. « Bocal 2 L »
  notes            text,
  cover_photo_path text,
  rating           smallint check (rating between 1 and 5),
  is_public        boolean not null default false,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now(),
  check (expected_end_at is null or expected_end_at >= started_at),
  check (ended_at is null or ended_at >= started_at)
);

create index fermentations_user_status_idx on public.fermentations (user_id, status);
create index fermentations_public_feed_idx on public.fermentations (created_at desc) where is_public;
create trigger fermentations_updated_at before update on public.fermentations
  for each row execute function public.set_updated_at();

-- Une fermentation est visible par son auteur, ou par tous si elle est publique.
create or replace function public.can_view_fermentation(fid uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.fermentations f
    where f.id = fid and (f.is_public or f.user_id = auth.uid())
  );
$$;

create or replace function public.owns_fermentation(fid uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.fermentations f where f.id = fid and f.user_id = auth.uid());
$$;

-- Journal : mesures, observations, photos, étapes.
create table public.fermentation_entries (
  id              uuid primary key default gen_random_uuid(),
  fermentation_id uuid not null references public.fermentations (id) on delete cascade,
  user_id         uuid not null references public.profiles (id) on delete cascade,
  kind            public.entry_kind not null default 'note',
  logged_at       timestamptz not null default now(),
  temperature_c   numeric(4,1) check (temperature_c between -20 and 80),
  ph              numeric(3,1) check (ph between 0 and 14),
  observation     text check (char_length(observation) <= 2000),
  photo_path      text,
  created_at      timestamptz not null default now()
);

create index entries_fermentation_idx on public.fermentation_entries (fermentation_id, logged_at);

-- Résultats de l'analyse IA d'une photo.
create table public.photo_analyses (
  id              uuid primary key default gen_random_uuid(),
  fermentation_id uuid not null references public.fermentations (id) on delete cascade,
  entry_id        uuid references public.fermentation_entries (id) on delete set null,
  user_id         uuid not null references public.profiles (id) on delete cascade,
  photo_path      text not null,
  verdict         public.analysis_verdict not null,
  confidence      numeric(3,2) check (confidence between 0 and 1),
  mold_detected   boolean not null default false,
  kahm_detected   boolean not null default false,
  findings        jsonb not null default '[]'::jsonb, -- [{ "label": "...", "severity": "info|warning|danger", "detail": "..." }]
  summary         text not null,
  advice          text,
  model           text,
  created_at      timestamptz not null default now()
);

create index analyses_user_month_idx on public.photo_analyses (user_id, created_at);

-- Quota IA : 3 analyses gratuites par mois, illimité en premium.
create or replace function public.ai_analyses_remaining()
returns int language sql stable security definer set search_path = '' as $$
  select case
    when public.is_premium(auth.uid()) then 9999
    else greatest(0, 3 - (
      select count(*)::int from public.photo_analyses a
      where a.user_id = auth.uid() and a.created_at >= date_trunc('month', now())
    ))
  end;
$$;

-- Rappels (les notifications locales sont planifiées sur l'appareil ;
-- cette table garde l'historique et permet de les replanifier).
create table public.reminders (
  id              uuid primary key default gen_random_uuid(),
  fermentation_id uuid not null references public.fermentations (id) on delete cascade,
  user_id         uuid not null references public.profiles (id) on delete cascade,
  title           text not null,
  body            text,
  remind_at       timestamptz not null,
  done            boolean not null default false,
  created_at      timestamptz not null default now()
);

create index reminders_user_due_idx on public.reminders (user_id, remind_at) where not done;

-- Jetons push (pour de futurs rappels côté serveur).
create table public.push_tokens (
  token      text primary key,
  user_id    uuid not null references public.profiles (id) on delete cascade,
  platform   text not null check (platform in ('ios', 'android', 'web')),
  updated_at timestamptz not null default now()
);

-- -----------------------------------------------------------------------------
-- Communauté
-- -----------------------------------------------------------------------------
create table public.likes (
  user_id         uuid not null references public.profiles (id) on delete cascade,
  fermentation_id uuid not null references public.fermentations (id) on delete cascade,
  created_at      timestamptz not null default now(),
  primary key (user_id, fermentation_id)
);

create table public.comments (
  id              uuid primary key default gen_random_uuid(),
  fermentation_id uuid not null references public.fermentations (id) on delete cascade,
  user_id         uuid not null references public.profiles (id) on delete cascade,
  body            text not null check (char_length(body) between 1 and 1000),
  created_at      timestamptz not null default now()
);

create index comments_fermentation_idx on public.comments (fermentation_id, created_at);

-- Feed public avec compteurs.
create view public.public_feed with (security_invoker = true) as
select
  f.id, f.user_id, f.title, f.category, f.status, f.started_at, f.cover_photo_path, f.created_at,
  p.username, p.display_name, p.avatar_path, p.level,
  (select count(*) from public.likes l where l.fermentation_id = f.id)::int    as like_count,
  (select count(*) from public.comments c where c.fermentation_id = f.id)::int as comment_count,
  exists (select 1 from public.likes l where l.fermentation_id = f.id and l.user_id = auth.uid()) as liked_by_me
from public.fermentations f
join public.profiles p on p.id = f.user_id
where f.is_public;

-- -----------------------------------------------------------------------------
-- Messagerie simple (échange de starters)
-- -----------------------------------------------------------------------------
create table public.conversations (
  id          uuid primary key default gen_random_uuid(),
  listing_id  uuid, -- FK ajoutée après la création de listings
  created_at  timestamptz not null default now(),
  last_message_at timestamptz not null default now()
);

create table public.conversation_members (
  conversation_id uuid not null references public.conversations (id) on delete cascade,
  user_id         uuid not null references public.profiles (id) on delete cascade,
  last_read_at    timestamptz not null default now(),
  primary key (conversation_id, user_id)
);

create index conversation_members_user_idx on public.conversation_members (user_id);

create or replace function public.is_conversation_member(cid uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.conversation_members m
    where m.conversation_id = cid and m.user_id = auth.uid()
  );
$$;

create table public.messages (
  id              uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations (id) on delete cascade,
  sender_id       uuid not null references public.profiles (id) on delete cascade,
  body            text not null check (char_length(body) between 1 and 2000),
  created_at      timestamptz not null default now()
);

create index messages_conversation_idx on public.messages (conversation_id, created_at);

create or replace function public.touch_conversation()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  update public.conversations set last_message_at = new.created_at where id = new.conversation_id;
  return new;
end;
$$;

create trigger messages_touch_conversation after insert on public.messages
  for each row execute function public.touch_conversation();

-- Ouvre (ou retrouve) une conversation 1-à-1 avec un autre utilisateur.
create or replace function public.start_conversation(other_user uuid, about_listing uuid default null)
returns uuid language plpgsql security definer set search_path = '' as $$
declare
  cid uuid;
begin
  if auth.uid() is null or other_user = auth.uid() then
    raise exception 'Conversation invalide';
  end if;

  select m1.conversation_id into cid
  from public.conversation_members m1
  join public.conversation_members m2 on m2.conversation_id = m1.conversation_id
  join public.conversations c on c.id = m1.conversation_id
  where m1.user_id = auth.uid() and m2.user_id = other_user
    and c.listing_id is not distinct from about_listing
  limit 1;

  if cid is null then
    insert into public.conversations (listing_id) values (about_listing) returning id into cid;
    insert into public.conversation_members (conversation_id, user_id)
      values (cid, auth.uid()), (cid, other_user);
  end if;

  return cid;
end;
$$;

-- -----------------------------------------------------------------------------
-- Marketplace (vendeurs premium)
-- -----------------------------------------------------------------------------
create table public.listings (
  id           uuid primary key default gen_random_uuid(),
  seller_id    uuid not null references public.profiles (id) on delete cascade,
  title        text not null check (char_length(title) between 3 and 120),
  description  text check (char_length(description) <= 4000),
  category     public.listing_category not null,
  ferment_category public.ferment_category,
  price_cents  int not null check (price_cents >= 0),
  currency     char(3) not null default 'EUR',
  is_exchange  boolean not null default false, -- troc / don de starter
  stock        int not null default 1 check (stock >= 0),
  photo_paths  text[] not null default '{}',
  ships_from   text,
  status       public.listing_status not null default 'brouillon',
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create index listings_active_idx on public.listings (created_at desc) where status = 'active';
create trigger listings_updated_at before update on public.listings
  for each row execute function public.set_updated_at();

alter table public.conversations
  add constraint conversations_listing_fk foreign key (listing_id) references public.listings (id) on delete set null;

create table public.orders (
  id                        uuid primary key default gen_random_uuid(),
  listing_id                uuid not null references public.listings (id) on delete restrict,
  buyer_id                  uuid not null references public.profiles (id) on delete restrict,
  seller_id                 uuid not null references public.profiles (id) on delete restrict,
  quantity                  int not null default 1 check (quantity > 0),
  amount_cents              int not null check (amount_cents >= 0),
  currency                  char(3) not null default 'EUR',
  status                    public.order_status not null default 'en_attente',
  stripe_payment_intent_id  text unique,
  shipping_address          jsonb,
  created_at                timestamptz not null default now(),
  updated_at                timestamptz not null default now(),
  check (buyer_id <> seller_id)
);

create index orders_buyer_idx on public.orders (buyer_id, created_at desc);
create index orders_seller_idx on public.orders (seller_id, created_at desc);
create trigger orders_updated_at before update on public.orders
  for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- Statistiques
-- -----------------------------------------------------------------------------
create view public.my_stats with (security_invoker = true) as
select
  count(*)::int                                              as total,
  count(*) filter (where status = 'en_cours')::int           as in_progress,
  count(*) filter (where status = 'reussie')::int            as succeeded,
  count(*) filter (where status in ('ratee', 'abandonnee'))::int as failed,
  case when count(*) filter (where status <> 'en_cours') = 0 then null
       else round(100.0 * count(*) filter (where status = 'reussie')
                  / count(*) filter (where status <> 'en_cours'))::int end as success_rate
from public.fermentations
where user_id = auth.uid();

-- =============================================================================
-- Row Level Security
-- =============================================================================
alter table public.profiles             enable row level security;
alter table public.recipes              enable row level security;
alter table public.recipe_favorites     enable row level security;
alter table public.fermentations        enable row level security;
alter table public.fermentation_entries enable row level security;
alter table public.photo_analyses       enable row level security;
alter table public.reminders            enable row level security;
alter table public.push_tokens          enable row level security;
alter table public.likes                enable row level security;
alter table public.comments             enable row level security;
alter table public.conversations        enable row level security;
alter table public.conversation_members enable row level security;
alter table public.messages             enable row level security;
alter table public.listings             enable row level security;
alter table public.orders               enable row level security;

-- Profils : lisibles par les utilisateurs connectés, modifiables par leur propriétaire.
create policy "profils lisibles" on public.profiles for select to authenticated using (true);
create policy "profil modifiable par soi" on public.profiles for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());

-- Recettes : publiques (premium réservées aux abonnés), ou les siennes.
create policy "recettes visibles" on public.recipes for select to authenticated using (
  author_id = auth.uid()
  or (is_public and (not is_premium or public.is_premium()))
);
create policy "recette créée par soi" on public.recipes for insert to authenticated
  with check (author_id = auth.uid() and is_premium = false);
create policy "recette modifiable par soi" on public.recipes for update to authenticated
  using (author_id = auth.uid()) with check (author_id = auth.uid() and is_premium = false);
create policy "recette supprimable par soi" on public.recipes for delete to authenticated
  using (author_id = auth.uid());

create policy "favoris perso" on public.recipe_favorites for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Fermentations
create policy "fermentations visibles" on public.fermentations for select to authenticated
  using (user_id = auth.uid() or is_public);
create policy "fermentation créée par soi" on public.fermentations for insert to authenticated
  with check (user_id = auth.uid());
create policy "fermentation modifiable par soi" on public.fermentations for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "fermentation supprimable par soi" on public.fermentations for delete to authenticated
  using (user_id = auth.uid());

-- Journal
create policy "entrées visibles" on public.fermentation_entries for select to authenticated
  using (public.can_view_fermentation(fermentation_id));
create policy "entrées gérées par le propriétaire" on public.fermentation_entries for all to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid() and public.owns_fermentation(fermentation_id));

-- Analyses IA : lecture seule côté client (écrites par l'Edge Function).
create policy "analyses visibles" on public.photo_analyses for select to authenticated
  using (user_id = auth.uid() or public.can_view_fermentation(fermentation_id));

create policy "rappels perso" on public.reminders for all to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid() and public.owns_fermentation(fermentation_id));

create policy "jetons push perso" on public.push_tokens for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Likes & commentaires
create policy "likes visibles" on public.likes for select to authenticated
  using (public.can_view_fermentation(fermentation_id));
create policy "liker" on public.likes for insert to authenticated
  with check (user_id = auth.uid() and public.can_view_fermentation(fermentation_id));
create policy "unliker" on public.likes for delete to authenticated using (user_id = auth.uid());

create policy "commentaires visibles" on public.comments for select to authenticated
  using (public.can_view_fermentation(fermentation_id));
create policy "commenter" on public.comments for insert to authenticated
  with check (user_id = auth.uid() and public.can_view_fermentation(fermentation_id));
create policy "supprimer son commentaire" on public.comments for delete to authenticated
  using (user_id = auth.uid() or public.owns_fermentation(fermentation_id));

-- Messagerie (création via start_conversation)
create policy "conversations des membres" on public.conversations for select to authenticated
  using (public.is_conversation_member(id));
create policy "membres visibles" on public.conversation_members for select to authenticated
  using (public.is_conversation_member(conversation_id));
create policy "marquer comme lu" on public.conversation_members for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "messages des membres" on public.messages for select to authenticated
  using (public.is_conversation_member(conversation_id));
create policy "envoyer un message" on public.messages for insert to authenticated
  with check (sender_id = auth.uid() and public.is_conversation_member(conversation_id));

-- Marketplace : tout le monde voit les annonces actives ; seuls les premium vendent.
create policy "annonces visibles" on public.listings for select to authenticated
  using (status = 'active' or seller_id = auth.uid());
create policy "vendre (premium)" on public.listings for insert to authenticated
  with check (seller_id = auth.uid() and public.is_premium());
create policy "gérer ses annonces" on public.listings for update to authenticated
  using (seller_id = auth.uid()) with check (seller_id = auth.uid());
create policy "supprimer ses annonces" on public.listings for delete to authenticated
  using (seller_id = auth.uid());

-- Commandes : créées et mises à jour par le serveur (webhook Stripe), lues par les parties.
create policy "commandes des parties" on public.orders for select to authenticated
  using (buyer_id = auth.uid() or seller_id = auth.uid());

-- =============================================================================
-- Storage
-- Convention de chemin : <user_id>/<...>.jpg
-- =============================================================================
insert into storage.buckets (id, name, public) values
  ('avatars', 'avatars', true),
  ('fermentation-photos', 'fermentation-photos', false),
  ('recipe-images', 'recipe-images', true),
  ('listing-photos', 'listing-photos', true)
on conflict (id) do nothing;

create policy "upload dans son dossier" on storage.objects for insert to authenticated
  with check (
    bucket_id in ('avatars', 'fermentation-photos', 'recipe-images', 'listing-photos')
    and (storage.foldername(name))[1] = auth.uid()::text
  );
create policy "modifier ses fichiers" on storage.objects for update to authenticated
  using ((storage.foldername(name))[1] = auth.uid()::text);
create policy "supprimer ses fichiers" on storage.objects for delete to authenticated
  using ((storage.foldername(name))[1] = auth.uid()::text);

-- Photos de fermentation (bucket privé) : propriétaire, ou fermentation publique.
create policy "lire photos de fermentation" on storage.objects for select to authenticated
  using (
    bucket_id = 'fermentation-photos'
    and (
      (storage.foldername(name))[1] = auth.uid()::text
      or exists (
        select 1 from public.fermentations f
        where f.is_public and (f.cover_photo_path = name or exists (
          select 1 from public.fermentation_entries e where e.fermentation_id = f.id and e.photo_path = name
        ))
      )
    )
  );

-- =============================================================================
-- Realtime
-- =============================================================================
alter publication supabase_realtime add table public.messages, public.comments, public.likes;

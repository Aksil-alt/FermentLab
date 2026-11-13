-- =============================================================================
-- FermentLab — abonnements Premium via Stripe
-- Les lignes sont écrites uniquement par les Edge Functions (service_role) :
-- create-checkout (client Stripe) et stripe-webhook (état de l'abonnement).
-- L'utilisateur peut seulement lire son propre abonnement.
-- =============================================================================

create table public.subscriptions (
  user_id                 uuid primary key references public.profiles (id) on delete cascade,
  stripe_customer_id      text unique not null,
  stripe_subscription_id  text unique,
  status                  text,          -- active, trialing, past_due, canceled, incomplete…
  plan                    text check (plan in ('monthly', 'yearly')),
  current_period_end      timestamptz,
  cancel_at_period_end    boolean not null default false,
  updated_at              timestamptz not null default now()
);

create trigger subscriptions_updated_at before update on public.subscriptions
  for each row execute function public.set_updated_at();

alter table public.subscriptions enable row level security;

create policy "voir son abonnement" on public.subscriptions for select to authenticated
  using (user_id = auth.uid());

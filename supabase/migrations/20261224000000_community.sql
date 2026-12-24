-- =============================================================================
-- FermentLab — communauté : annonces gratuites, messagerie, suppression de compte
-- =============================================================================

-- Un membre ne peut modifier que sa date de lecture : sans cette restriction, il
-- pourrait changer conversation_id et rejoindre la conversation de quelqu'un d'autre.
revoke update on public.conversation_members from anon, authenticated;
grant update (last_read_at) on public.conversation_members to authenticated;

-- Dons et échanges ouverts à tous ; la vente reste réservée aux abonnés Premium.
drop policy "vendre (premium)" on public.listings;
create policy "publier une annonce" on public.listings for insert to authenticated
  with check (seller_id = auth.uid() and (public.is_premium() or (is_exchange and price_cents = 0)));

-- Un ancien abonné peut toujours retirer ses ventes, mais pas les remettre en ligne.
drop policy "gérer ses annonces" on public.listings;
create policy "gérer ses annonces" on public.listings for update to authenticated
  using (seller_id = auth.uid())
  with check (seller_id = auth.uid() and (status <> 'active' or public.is_premium() or (is_exchange and price_cents = 0)));

-- Nécessaire pour lister puis supprimer ses propres fichiers, y compris dans les buckets publics.
create policy "lire ses fichiers" on storage.objects for select to authenticated
  using ((storage.foldername(name))[1] = auth.uid()::text);

-- Suppression du compte par son propriétaire. Toutes ses données suivent (on delete cascade).
create or replace function public.delete_my_account()
returns void language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'Non connecté'; end if;
  -- Sans cette ligne, ses recettes deviendraient « officielles » (author_id mis à null).
  delete from public.recipes where author_id = auth.uid();
  delete from auth.users where id = auth.uid();
end;
$$;
revoke execute on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;

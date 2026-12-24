import type { Listing, ListingCategory, ListingInput, ListingStatus } from '@/types';

import { supabase } from './supabase';

export const LISTING_CATEGORIES: Record<ListingCategory, { label: string; emoji: string }> = {
  starter: { label: 'Souches', emoji: '🦠' },
  kit: { label: 'Kits', emoji: '🎁' },
  bocal: { label: 'Bocaux', emoji: '🫙' },
  materiel: { label: 'Matériel', emoji: '🛠️' },
  autre: { label: 'Autre', emoji: '📦' },
};

export const LISTING_STATUS: Record<ListingStatus, string> = {
  brouillon: 'Brouillon',
  active: 'En ligne',
  epuisee: 'Épuisée',
  archivee: 'Archivée',
};

const SELECT = '*, seller:profiles!seller_id(username, display_name, avatar_path)';

export function formatPrice(l: Pick<Listing, 'is_exchange' | 'price_cents'>) {
  if (l.is_exchange) return 'Don ou échange';
  return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(l.price_cents / 100);
}

/** « 12,50 » → 1250. Retourne null si ce n'est pas un prix valide. */
export function parsePrice(text: string) {
  const clean = text.trim().replace(',', '.');
  return /^\d{1,5}(\.\d{1,2})?$/.test(clean) ? Math.round(Number(clean) * 100) : null;
}

/** Annonces en ligne, ou toutes celles d'un vendeur si `sellerId` est donné. */
export async function listListings(sellerId?: string): Promise<Listing[]> {
  const query = supabase.from('listings').select(SELECT).order('created_at', { ascending: false }).limit(100);
  const { data, error } = await (sellerId ? query.eq('seller_id', sellerId) : query.eq('status', 'active'));
  if (error) throw new Error('Impossible de charger les annonces.');
  return data as Listing[];
}

export async function getListing(id: string): Promise<Listing | null> {
  const { data, error } = await supabase.from('listings').select(SELECT).eq('id', id).maybeSingle();
  if (error) throw new Error('Impossible de charger l’annonce.');
  return data as Listing | null;
}

/** Crée (id = null) ou met à jour une annonce. Retourne son id. */
export async function saveListing(id: string | null, sellerId: string, input: ListingInput) {
  const { data, error } = id
    ? await supabase.from('listings').update(input).eq('id', id).select('id').single()
    : await supabase.from('listings').insert({ ...input, seller_id: sellerId }).select('id').single();
  if (error) {
    if (error.code === '42501') throw new Error('La vente est réservée aux abonnés Premium. Les dons et échanges sont ouverts à tous.');
    throw new Error('Enregistrement impossible.');
  }
  return (data as { id: string }).id;
}

export async function deleteListing(id: string) {
  const { error } = await supabase.from('listings').delete().eq('id', id);
  if (error) throw new Error('Suppression impossible.');
}

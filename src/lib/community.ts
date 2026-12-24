import type { Author, Comment, FeedItem } from '@/types';

import { supabase } from './supabase';

export const FEED_PAGE = 20;

export const authorName = (a: Author | null | undefined) => a?.display_name ?? a?.username ?? 'Fermenteur';

/** Fil public, du plus récent au plus ancien. `before` = created_at du dernier élément affiché. */
export async function listFeed(before?: string): Promise<FeedItem[]> {
  let query = supabase.from('public_feed').select('*').order('created_at', { ascending: false }).limit(FEED_PAGE);
  if (before) query = query.lt('created_at', before);
  const { data, error } = await query;
  if (error) throw new Error('Impossible de charger le fil.');
  return data as FeedItem[];
}

export async function getFeedItem(id: string): Promise<FeedItem | null> {
  const { data, error } = await supabase.from('public_feed').select('*').eq('id', id).maybeSingle();
  if (error) throw new Error('Impossible de charger cette fermentation.');
  return data as FeedItem | null;
}

export async function setLiked(fermentationId: string, userId: string, liked: boolean) {
  const row = { fermentation_id: fermentationId, user_id: userId };
  const { error } = liked
    ? await supabase.from('likes').insert(row)
    : await supabase.from('likes').delete().match(row);
  // 23505 : déjà aimé (double appui), le résultat voulu est atteint.
  if (error && error.code !== '23505') throw new Error('Action impossible, réessayez.');
}

export async function listComments(fermentationId: string): Promise<Comment[]> {
  const { data, error } = await supabase
    .from('comments')
    .select('*, author:profiles!user_id(username, display_name, avatar_path)')
    .eq('fermentation_id', fermentationId)
    .order('created_at');
  if (error) throw new Error('Impossible de charger les commentaires.');
  return data as Comment[];
}

export async function addComment(fermentationId: string, userId: string, body: string) {
  const { error } = await supabase.from('comments').insert({ fermentation_id: fermentationId, user_id: userId, body });
  if (error) throw new Error('Commentaire non envoyé.');
}

export async function deleteComment(id: string) {
  const { error } = await supabase.from('comments').delete().eq('id', id);
  if (error) throw new Error('Suppression impossible.');
}

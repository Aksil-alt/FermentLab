import type { Conversation, Message } from '@/types';

import { supabase } from './supabase';

const CONVERSATION = `id, last_message_at, listing:listings(id, title),
  members:conversation_members(user_id, last_read_at, profile:profiles!user_id(username, display_name, avatar_path)),
  messages(body, sender_id, created_at)`;

/** Conversations de l'utilisateur, avec leur dernier message seulement. */
export async function listConversations(): Promise<Conversation[]> {
  const { data, error } = await supabase
    .from('conversations')
    .select(CONVERSATION)
    .order('last_message_at', { ascending: false })
    .order('created_at', { referencedTable: 'messages', ascending: false })
    .limit(1, { referencedTable: 'messages' });
  if (error) throw new Error('Impossible de charger vos messages.');
  return data as unknown as Conversation[];
}

export async function getConversation(id: string): Promise<Conversation | null> {
  const { data, error } = await supabase
    .from('conversations')
    .select(CONVERSATION)
    .eq('id', id)
    .limit(1, { referencedTable: 'messages' })
    .maybeSingle();
  if (error) throw new Error('Impossible de charger la conversation.');
  return data as unknown as Conversation | null;
}

export function isUnread(c: Conversation, userId: string | undefined) {
  const last = c.messages[0];
  const me = c.members.find((m) => m.user_id === userId);
  return Boolean(last && me && last.sender_id !== userId && new Date(last.created_at) > new Date(me.last_read_at));
}

/** Les 200 derniers messages, du plus récent au plus ancien (liste inversée). */
export async function listMessages(conversationId: string): Promise<Message[]> {
  const { data, error } = await supabase
    .from('messages')
    .select('*')
    .eq('conversation_id', conversationId)
    .order('created_at', { ascending: false })
    .limit(200);
  if (error) throw new Error('Impossible de charger les messages.');
  return data as Message[];
}

export async function sendMessage(conversationId: string, senderId: string, body: string): Promise<Message> {
  const { data, error } = await supabase
    .from('messages')
    .insert({ conversation_id: conversationId, sender_id: senderId, body })
    .select()
    .single();
  if (error) throw new Error('Message non envoyé.');
  return data as Message;
}

export async function markRead(conversationId: string, userId: string) {
  await supabase
    .from('conversation_members')
    .update({ last_read_at: new Date().toISOString() })
    .match({ conversation_id: conversationId, user_id: userId });
}

/** Ouvre (ou retrouve) la conversation avec un membre. Retourne son id. */
export async function startConversation(otherUser: string, listingId?: string): Promise<string> {
  const { data, error } = await supabase.rpc('start_conversation', {
    other_user: otherUser,
    about_listing: listingId ?? null,
  });
  if (error) throw new Error('Impossible d’ouvrir la conversation.');
  return data as string;
}

/** Nouveaux messages en direct. Retourne la fonction de désabonnement. */
export function onNewMessage(conversationId: string, callback: (m: Message) => void) {
  const channel = supabase
    .channel(`messages-${conversationId}`)
    .on(
      'postgres_changes',
      { event: 'INSERT', schema: 'public', table: 'messages', filter: `conversation_id=eq.${conversationId}` },
      (payload) => callback(payload.new as Message),
    )
    .subscribe();
  return () => {
    supabase.removeChannel(channel);
  };
}

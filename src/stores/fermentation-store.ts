import { create } from 'zustand';

import { CATEGORIES } from '@/lib/ferment-catalog';
import { addDays } from '@/lib/dates';
import { cancelFermentationReminders, scheduleFermentationReminders } from '@/lib/notifications';
import { uploadImage } from '@/lib/storage';
import { supabase } from '@/lib/supabase';
import type {
  Fermentation,
  FermentationEntry,
  FermentationStatus,
  NewEntry,
  NewFermentation,
  PhotoAnalysis,
} from '@/types';

interface FermentationDetail {
  entries: FermentationEntry[];
  analyses: PhotoAnalysis[];
}

interface FermentationState {
  items: Fermentation[];
  details: Record<string, FermentationDetail>;
  loading: boolean;
  error: string | null;

  fetchMine: () => Promise<void>;
  fetchDetail: (id: string) => Promise<void>;
  create: (input: NewFermentation, coverUri?: { uri: string; mimeType?: string | null }) => Promise<Fermentation>;
  update: (id: string, patch: Partial<Fermentation>) => Promise<void>;
  setStatus: (id: string, status: FermentationStatus) => Promise<void>;
  remove: (id: string) => Promise<void>;
  addEntry: (input: NewEntry, photo?: { uri: string; mimeType?: string | null }) => Promise<FermentationEntry>;
  addAnalysis: (analysis: PhotoAnalysis) => void;
  reset: () => void;
}

async function currentUserId() {
  const { data } = await supabase.auth.getSession();
  const id = data.session?.user.id;
  if (!id) throw new Error('Vous devez être connecté.');
  return id;
}

export const useFermentationStore = create<FermentationState>((set, get) => ({
  items: [],
  details: {},
  loading: false,
  error: null,

  fetchMine: async () => {
    set({ loading: true, error: null });
    const userId = await currentUserId().catch(() => null);
    if (!userId) return set({ loading: false });
    const { data, error } = await supabase
      .from('fermentations')
      .select('*')
      .eq('user_id', userId)
      .order('started_at', { ascending: false });
    set({
      items: (data as Fermentation[]) ?? [],
      loading: false,
      error: error ? 'Impossible de charger vos fermentations.' : null,
    });
  },

  fetchDetail: async (id) => {
    const [entries, analyses, single] = await Promise.all([
      supabase.from('fermentation_entries').select('*').eq('fermentation_id', id).order('logged_at', { ascending: false }),
      supabase.from('photo_analyses').select('*').eq('fermentation_id', id).order('created_at', { ascending: false }),
      supabase.from('fermentations').select('*').eq('id', id).maybeSingle(),
    ]);
    set((s) => ({
      details: {
        ...s.details,
        [id]: {
          entries: (entries.data as FermentationEntry[]) ?? [],
          analyses: (analyses.data as PhotoAnalysis[]) ?? [],
        },
      },
      items: single.data
        ? s.items.some((f) => f.id === id)
          ? s.items.map((f) => (f.id === id ? (single.data as Fermentation) : f))
          : [single.data as Fermentation, ...s.items]
        : s.items,
    }));
  },

  create: async (input, cover) => {
    const userId = await currentUserId();
    const expected =
      input.expected_end_at ?? addDays(input.started_at, CATEGORIES[input.category].defaultDays).toISOString();

    const coverPath = cover
      ? await uploadImage({ uri: cover.uri, mimeType: cover.mimeType, userId, folder: 'covers' })
      : null;

    const { data, error } = await supabase
      .from('fermentations')
      .insert({ ...input, user_id: userId, expected_end_at: expected, cover_photo_path: coverPath })
      .select()
      .single();
    if (error) throw new Error('Impossible de créer la fermentation.');

    const fermentation = data as Fermentation;
    set((s) => ({ items: [fermentation, ...s.items] }));
    scheduleFermentationReminders(fermentation).catch((e) => console.warn('[rappels]', e));
    return fermentation;
  },

  update: async (id, patch) => {
    const { data, error } = await supabase.from('fermentations').update(patch).eq('id', id).select().single();
    if (error) throw new Error('Modification impossible.');
    set((s) => ({ items: s.items.map((f) => (f.id === id ? (data as Fermentation) : f)) }));
  },

  setStatus: async (id, status) => {
    await get().update(id, { status, ended_at: status === 'en_cours' ? null : new Date().toISOString() });
    if (status !== 'en_cours') cancelFermentationReminders(id).catch(() => undefined);
  },

  remove: async (id) => {
    const { error } = await supabase.from('fermentations').delete().eq('id', id);
    if (error) throw new Error('Suppression impossible.');
    cancelFermentationReminders(id).catch(() => undefined);
    set((s) => {
      const { [id]: _removed, ...details } = s.details;
      return { items: s.items.filter((f) => f.id !== id), details };
    });
  },

  addEntry: async (input, photo) => {
    const userId = await currentUserId();
    const photoPath = photo
      ? await uploadImage({ uri: photo.uri, mimeType: photo.mimeType, userId, folder: input.fermentation_id })
      : null;

    const { data, error } = await supabase
      .from('fermentation_entries')
      .insert({ ...input, user_id: userId, photo_path: photoPath, kind: photoPath ? 'photo' : input.kind })
      .select()
      .single();
    if (error) throw new Error('Impossible d’enregistrer l’entrée.');

    const entry = data as FermentationEntry;
    set((s) => {
      const current = s.details[input.fermentation_id] ?? { entries: [], analyses: [] };
      return {
        details: { ...s.details, [input.fermentation_id]: { ...current, entries: [entry, ...current.entries] } },
      };
    });

    // Première photo → devient la couverture.
    const f = get().items.find((x) => x.id === input.fermentation_id);
    if (photoPath && f && !f.cover_photo_path) {
      get().update(f.id, { cover_photo_path: photoPath }).catch(() => undefined);
    }
    return entry;
  },

  addAnalysis: (analysis) =>
    set((s) => {
      const current = s.details[analysis.fermentation_id] ?? { entries: [], analyses: [] };
      return {
        details: {
          ...s.details,
          [analysis.fermentation_id]: { ...current, analyses: [analysis, ...current.analyses] },
        },
      };
    }),

  reset: () => set({ items: [], details: {}, error: null }),
}));

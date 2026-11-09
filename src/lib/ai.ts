import { FunctionsHttpError } from '@supabase/supabase-js';

import type { PhotoAnalysis } from '@/types';

import { supabase } from './supabase';

export class QuotaReachedError extends Error {
  constructor(message = 'Quota mensuel d’analyses atteint.') {
    super(message);
    this.name = 'QuotaReachedError';
  }
}

/**
 * Analyse IA d'une photo déjà envoyée dans Storage.
 * L'appel à OpenAI Vision se fait dans l'Edge Function `analyze-photo` :
 * la clé OpenAI n'est jamais embarquée dans l'application.
 */
export async function analyzePhoto(input: {
  fermentationId: string;
  photoPath: string;
  entryId?: string;
}): Promise<PhotoAnalysis> {
  const { data, error } = await supabase.functions.invoke<PhotoAnalysis>('analyze-photo', { body: input });

  if (error) {
    if (error instanceof FunctionsHttpError) {
      const status = error.context.status;
      const body = await error.context.json().catch(() => ({}));
      if (status === 402) throw new QuotaReachedError(body.message);
      throw new Error(body.error ?? 'Analyse indisponible.');
    }
    throw new Error('Analyse indisponible, vérifiez votre connexion.');
  }
  return data!;
}

export async function getRemainingAnalyses(): Promise<number> {
  const { data, error } = await supabase.rpc('ai_analyses_remaining');
  if (error) return 0;
  return data as number;
}

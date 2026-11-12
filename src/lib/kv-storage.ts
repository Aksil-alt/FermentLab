// Stockage clé/valeur persistant (session Supabase, préférences).
// Mobile : localStorage fourni par expo-sqlite. Web : voir kv-storage.web.ts.
import 'expo-sqlite/localStorage/install';

export const kvStorage: Storage = globalThis.localStorage;

// Web : le navigateur fournit déjà localStorage (pas besoin d'expo-sqlite).
export const kvStorage: Storage = globalThis.localStorage;

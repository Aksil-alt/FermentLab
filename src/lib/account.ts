import { BUCKETS, supabase } from './supabase';

/** Supprime les photos de l'utilisateur : <userId>/<dossier>/<fichier> dans chaque bucket. */
async function deleteFiles(userId: string) {
  for (const bucket of Object.values(BUCKETS)) {
    const storage = supabase.storage.from(bucket);
    const { data: folders, error } = await storage.list(userId, { limit: 1000 });
    if (error) throw error;
    for (const folder of folders) {
      const dir = `${userId}/${folder.name}`;
      const { data: files, error: listError } = await storage.list(dir, { limit: 1000 });
      if (listError) throw listError;
      // Un fichier posé directement à la racine n'a pas de contenu : on le supprime lui-même.
      const paths = files.length ? files.map((f) => `${dir}/${f.name}`) : [dir];
      const { error: removeError } = await storage.remove(paths);
      if (removeError) throw removeError;
    }
  }
}

/** Suppression définitive du compte et de toutes ses données. */
export async function deleteAccount(userId: string) {
  try {
    await deleteFiles(userId);
    const { error } = await supabase.rpc('delete_my_account');
    if (error) throw error;
  } catch {
    throw new Error('La suppression n’est pas terminée. Vérifiez votre connexion puis réessayez.');
  }
}

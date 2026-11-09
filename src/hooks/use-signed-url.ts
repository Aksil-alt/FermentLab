import { useEffect, useState } from 'react';

import { signedPhotoUrl } from '@/lib/storage';

const cache = new Map<string, { url: string; expires: number }>();

/** URL signée mise en cache (photos privées de fermentation). */
export function useSignedUrl(path: string | null | undefined) {
  const cached = path ? cache.get(path) : undefined;
  const [url, setUrl] = useState<string | null>(cached && cached.expires > Date.now() ? cached.url : null);

  useEffect(() => {
    if (!path) return setUrl(null);
    const hit = cache.get(path);
    if (hit && hit.expires > Date.now()) return setUrl(hit.url);
    let alive = true;
    signedPhotoUrl(path).then((u) => {
      if (!u) return;
      cache.set(path, { url: u, expires: Date.now() + 50 * 60_000 });
      if (alive) setUrl(u);
    });
    return () => {
      alive = false;
    };
  }, [path]);

  return url;
}

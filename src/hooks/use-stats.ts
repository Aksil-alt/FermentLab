import { useMemo } from 'react';

import { useFermentationStore } from '@/stores/fermentation-store';
import type { FermentCategory, UserStats } from '@/types';

/** Statistiques calculées localement à partir des fermentations chargées. */
export function useStats(): UserStats & { topCategory: FermentCategory | null } {
  const items = useFermentationStore((s) => s.items);

  return useMemo(() => {
    const finished = items.filter((f) => f.status !== 'en_cours');
    const succeeded = items.filter((f) => f.status === 'reussie').length;
    const counts = new Map<FermentCategory, number>();
    items.forEach((f) => counts.set(f.category, (counts.get(f.category) ?? 0) + 1));
    const top = [...counts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;

    return {
      total: items.length,
      in_progress: items.length - finished.length,
      succeeded,
      failed: finished.length - succeeded,
      success_rate: finished.length ? Math.round((succeeded / finished.length) * 100) : null,
      topCategory: top,
    };
  }, [items]);
}

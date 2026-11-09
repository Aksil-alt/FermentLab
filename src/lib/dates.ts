const DAY = 86_400_000;

export function daysBetween(from: string | Date, to: string | Date = new Date()) {
  return Math.floor((new Date(to).getTime() - new Date(from).getTime()) / DAY);
}

export function addDays(date: string | Date, days: number) {
  return new Date(new Date(date).getTime() + days * DAY);
}

/** Avancement entre 0 et 1 d'une fermentation. */
export function progress(startedAt: string, expectedEndAt: string | null) {
  if (!expectedEndAt) return 0;
  const total = new Date(expectedEndAt).getTime() - new Date(startedAt).getTime();
  if (total <= 0) return 1;
  return Math.min(1, Math.max(0, (Date.now() - new Date(startedAt).getTime()) / total));
}

const dateFormatter = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long' });
const dateTimeFormatter = new Intl.DateTimeFormat('fr-FR', {
  day: 'numeric',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
});

export const formatDate = (d: string | Date) => dateFormatter.format(new Date(d));
export const formatDateTime = (d: string | Date) => dateTimeFormatter.format(new Date(d));

export function formatDayCount(days: number) {
  if (days <= 0) return 'Aujourd’hui';
  return days === 1 ? '1 jour' : `${days} jours`;
}

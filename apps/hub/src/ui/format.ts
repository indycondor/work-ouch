import type { LastDoneLabel } from '@/domain/today';

const at = (date: string) => new Date(`${date}T12:00:00`);

export function formatLastDone(l: LastDoneLabel): string {
  switch (l.kind) {
    case 'never': return 'Not done yet';
    case 'today': return 'Done today';
    case 'yesterday': return 'Last: yesterday';
    case 'weekday': return `Last: ${at(l.date).toLocaleDateString(undefined, { weekday: 'long' })}`;
    case 'date': return `Last: ${at(l.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}`;
  }
}

export function longDay(date: string): string {
  return at(date).toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' });
}

// Apple Watch workouts as the iPhone Shortcut sends them: one per line,
//   start|end|type|kcal|average heart rate|max heart rate|source
// under a first line holding the time it was sent. Dates are ISO 8601 with an offset. Shortcuts may add units or leave a field empty.
// Pure: no storage or clock.

export interface HealthWorkout {
  /** As sent, with the phone's own offset, so the local day is its first 10 characters. */
  start: string;
  end: string;
  type: string;
  /** Start to end, so any pauses count. */
  durationSec: number;
  kcal?: number;
  avgHr?: number;
  maxHr?: number;
  source?: string;
}

/** Leading number of "312.4 kcal" or "1,024"; undefined when empty, not a number or zero. */
function num(s: string | undefined): number | undefined {
  const n = parseFloat((s ?? '').replace(/,(?=\d{3}(\D|$))/g, '').replace(',', '.'));
  return n > 0 ? Math.round(n) : undefined;
}

const ISO_START = /^\d{4}-\d{2}-\d{2}T/;

export function parseHealthLine(line: string): HealthWorkout | null {
  const [start = '', end = '', type = '', kcal, avg, max, source] = line.split('|').map((p) => p.trim());
  const ms = Date.parse(end) - Date.parse(start);
  if (!ISO_START.test(start) || !(ms > 0)) return null;
  const w: HealthWorkout = { start, end, type: type || 'Workout', durationSec: Math.round(ms / 1000) };
  const k = num(kcal), a = num(avg), m = num(max);
  if (k !== undefined) w.kcal = k;
  if (a !== undefined) w.avgHr = a;
  if (m !== undefined) w.maxHr = m;
  if (source) w.source = source;
  return w;
}

const known = (w: HealthWorkout) => Object.keys(w).length;

/**
 * All uploads as one list, newest first. Each sync resends recent workouts, so the same
 * start time appears many times. Heart rate can reach the phone later than the workout, so
 * the latest copy wins, unless it has fewer fields filled in.
 */
export function mergeHealthUploads(texts: string[]): HealthWorkout[] {
  const byStart = new Map<number, HealthWorkout>();
  const sentAt = (t: string) => Date.parse(t.split('\n', 1)[0].trim()) || 0;
  const oldestFirst = [...texts].sort((a, b) => sentAt(a) - sentAt(b));
  for (const line of oldestFirst.flatMap((t) => t.split('\n'))) {
    const w = parseHealthLine(line);
    if (!w) continue;
    const at = Date.parse(w.start);
    const old = byStart.get(at);
    if (!old || known(w) >= known(old)) byStart.set(at, w);
  }
  return [...byStart].sort((a, b) => b[0] - a[0]).map(([, w]) => w);
}

/** "46 min · 412 kcal · avg 131 · max 162", leaving out what is missing. */
export function healthSummary(w: HealthWorkout): string {
  return [
    `${Math.max(1, Math.round(w.durationSec / 60))} min`,
    w.kcal && `${w.kcal} kcal`,
    w.avgHr && `avg ${w.avgHr}`,
    w.maxHr && `max ${w.maxHr}`,
  ].filter(Boolean).join(' · ');
}

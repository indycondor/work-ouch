/** Loose match key for exercise names: case, punctuation, plurals and the PDFs' typos don't matter. */
export function norm(name: string): string {
  return name
    .toLowerCase()
    .replace(/ovehead/g, 'overhead')
    .replace(/pallov/g, 'pallof')
    .replace(/quadrupled/g, 'quadruped')
    .replace(/feet/g, 'foot')
    .replace(/zig zag/g, 'zigzag')
    .replace(/\bdb\b/g, 'dumbbell')
    .replace(/[^a-z0-9&]+/g, ' ')
    .split(' ')
    .filter(Boolean)
    .map((w) => (w.length > 3 && w.endsWith('s') && !w.endsWith('ss') ? w.slice(0, -1) : w))
    .join(' ');
}

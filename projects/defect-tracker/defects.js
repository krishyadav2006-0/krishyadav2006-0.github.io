// The rules and the sums. The server and the browser version both use this file.
export const TYPES = ['Scratch', 'Dent', 'Porosity', 'Crack', 'Burr', 'Wrong size', 'Other'];
export const SEVERITIES = ['Minor', 'Major', 'Critical'];

/** Checks what came in. Gives back { defect } or { error }. */
export function check(input) {
  const text = v => (typeof v === 'string' ? v.trim() : '');
  const defect = {
    part: text(input?.part), type: text(input?.type), severity: text(input?.severity),
    quantity: Number(input?.quantity), date: text(input?.date), note: text(input?.note),
  };
  if (!defect.part || defect.part.length > 60) return { error: 'Give the part a name of up to 60 letters.' };
  if (!TYPES.includes(defect.type)) return { error: `Type must be one of: ${TYPES.join(', ')}.` };
  if (!SEVERITIES.includes(defect.severity)) return { error: `Severity must be one of: ${SEVERITIES.join(', ')}.` };
  if (!Number.isInteger(defect.quantity) || defect.quantity < 1 || defect.quantity > 100000) return { error: 'Quantity must be a whole number of 1 or more.' };
  const day = new Date(`${defect.date}T00:00:00Z`);
  if (!/^\d{4}-\d\d-\d\d$/.test(defect.date) || Number.isNaN(day.getTime()) || day.toISOString().slice(0, 10) !== defect.date) return { error: 'Date must be a real date, such as 2026-12-30.' };
  if (defect.note.length > 300) return { error: 'Keep the note under 300 letters.' };
  return { defect };
}

const sumBy = (defects, key) => {
  const sums = new Map();
  for (const d of defects) sums.set(d[key], (sums.get(d[key]) ?? 0) + d.quantity);
  return [...sums].map(([name, quantity]) => ({ name, quantity })).sort((a, b) => b.quantity - a.quantity || a.name.localeCompare(b.name));
};

/** Totals, and a Pareto list: the biggest causes first, with the running share of all defects. */
export function stats(defects) {
  const total = defects.reduce((sum, d) => sum + d.quantity, 0);
  let running = 0;
  return {
    records: defects.length, total,
    critical: defects.filter(d => d.severity === 'Critical').reduce((sum, d) => sum + d.quantity, 0),
    byType: sumBy(defects, 'type').map(t => ({ ...t, share: Math.round((running += t.quantity) / total * 100) })),
    byPart: sumBy(defects, 'part'),
  };
}

// The same rules as tools.py, so the page also works without the Python server.
const TITLE_WEIGHT = 3;
const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';

export function cleanUrl(input) {
  let url = input.trim();
  if (!url.includes('://')) url = 'https://' + url;
  let parts = null;
  try { parts = new URL(url); } catch { /* handled below */ }
  if (url.length > 2000 || /\s/.test(url) || !parts || !['http:', 'https:'].includes(parts.protocol) || !(parts.hostname.includes('.') || parts.hostname === 'localhost')) throw new Error('Give a web address, such as https://example.com/page');
  return url;
}

/** A new code, or the wanted ending when it is free. */
export function makeCode(alias, isTaken) {
  alias = alias.trim();
  if (alias) {
    if (!/^[A-Za-z0-9_-]{3,30}$/.test(alias)) throw new Error('A custom ending needs 3 to 30 letters, digits, - or _');
    if (isTaken(alias)) throw new Error('This ending is taken. Try another one');
    return alias;
  }
  for (;;) {
    // Bytes over 247 are skipped, so that every letter is equally likely.
    const code = [...crypto.getRandomValues(new Uint8Array(24))].filter(b => b < 248).slice(0, 6).map(b => LETTERS[b % 62]).join('');
    if (code.length === 6 && !isTaken(code)) return code;
  }
}

export const words = text => text.toLowerCase().match(/[\p{L}\p{N}\p{M}]+/gu) ?? [];

/** Ranks pages with BM25: rare words count more, and long pages get no advantage. */
export function search(pages, query) {
  const counts = pages.map(page => {
    const count = new Map();
    const add = (list, n) => list.forEach(w => count.set(w, (count.get(w) ?? 0) + n));
    add(words(page.text), 1); add(words(page.title), TITLE_WEIGHT);
    return { count, total: [...count.values()].reduce((a, b) => a + b, 0) };
  });
  const average = counts.reduce((sum, c) => sum + c.total, 0) / pages.length || 1;
  const scores = pages.map(() => 0);
  for (const word of new Set(words(query))) {
    const found = counts.filter(c => c.count.has(word)).length;
    const rarity = Math.log(1 + (pages.length - found + .5) / (found + .5));
    counts.forEach(({ count, total }, i) => {
      const n = count.get(word) ?? 0;
      scores[i] += rarity * n * 2.2 / (n + 1.2 * (.25 + .75 * total / average));
    });
  }
  return pages.map((page, i) => ({ ...page, score: Math.round(scores[i] * 1e4) / 1e4, i })).filter(p => scores[p.i] > 0)
    .sort((a, b) => scores[b.i] - scores[a.i] || a.i - b.i).map(({ i, ...page }) => page);
}

import '../shared/page.js';
import { check, SEVERITIES, stats, TYPES } from './defects.js';

const $ = id => document.getElementById(id);
const onServer = document.querySelector('meta[name=store]').content === 'server';
const KEY = 'krish-defects';

// Made-up records, so the page has something to show.
const daysAgo = n => new Date(Date.now() - n * 864e5).toISOString().slice(0, 10);
const SAMPLE = [
  ['Bracket A', 'Scratch', 'Minor', 14, 0, ''], ['Housing B', 'Porosity', 'Major', 22, 1, 'Near the bolt hole'], ['Cover C', 'Burr', 'Minor', 9, 1, ''],
  ['Housing B', 'Crack', 'Critical', 2, 2, 'Kept aside'], ['Housing B', 'Porosity', 'Major', 17, 3, ''], ['Bracket A', 'Dent', 'Minor', 5, 4, ''], ['Cover C', 'Wrong size', 'Major', 3, 5, ''],
].map(([part, type, severity, quantity, days, note], i) => ({ id: 7 - i, part, type, severity, quantity, date: daysAgo(days), note }));

async function api(path, options) {
  const res = await fetch(`/api/${path}`, options);
  if (res.status === 204) return null;
  const data = await res.json();
  if (!res.ok) throw new Error(data.error);
  return data;
}
const server = {
  list: () => api('defects'),
  add: d => api('defects', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(d) }),
  remove: id => api(`defects/${id}`, { method: 'DELETE' }),
};
let kept = null;
const browser = {
  async list() {
    if (!kept) { try { kept = JSON.parse(localStorage.getItem(KEY)); } catch { /* private browsing or damaged */ } }
    if (!Array.isArray(kept)) kept = SAMPLE;
    return [...kept].sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id);
  },
  save(list) { kept = list; try { localStorage.setItem(KEY, JSON.stringify(list)); } catch { /* private browsing */ } },
  async add(input) {
    const { defect, error } = check(input);
    if (error) throw new Error(error);
    const list = await this.list();
    this.save([...list, { id: Math.max(0, ...list.map(d => d.id)) + 1, ...defect }]);
  },
  async remove(id) { this.save((await this.list()).filter(d => d.id !== id)); },
};
const store = onServer ? server : browser;

const el = (tag, props = {}, ...children) => { const e = Object.assign(document.createElement(tag), props); e.append(...children); return e; };
const bar = (label, quantity, most, right) => el('div', { className: 'bar' },
  el('span', { textContent: label }), el('span', { className: 'track' }, Object.assign(el('span', { className: 'fill' }), { style: `width:${quantity / most * 100}%` })), el('span', { className: 'num', textContent: right }));

async function show() {
  const list = await store.list(), s = stats(list), type = $('filter').value;
  $('total').textContent = s.total; $('critical').textContent = s.critical; $('records').textContent = s.records;
  $('pareto').replaceChildren(...s.byType.map(t => bar(t.name, t.quantity, s.byType[0].quantity, `${t.quantity} (${t.share}%)`)));
  $('parts').replaceChildren(...s.byPart.slice(0, 6).map(p => bar(p.name, p.quantity, s.byPart[0].quantity, p.quantity)));
  $('names').replaceChildren(...s.byPart.map(p => el('option', { value: p.name })));
  const rows = list.filter(d => !type || d.type === type);
  $('rows').replaceChildren(...rows.map(d => el('tr', {},
    el('td', { textContent: d.date }), el('td', {}, d.part, ...(d.note ? [el('div', { className: 'muted', textContent: d.note })] : [])),
    el('td', { textContent: d.type }), el('td', { textContent: d.severity }), el('td', { className: 'num', textContent: d.quantity }),
    el('td', { className: 'num' }, (() => {
      const button = el('button', { type: 'button', textContent: 'Remove', onclick: () => store.remove(d.id).then(show, fail) });
      button.setAttribute('aria-label', `Remove ${d.type} on ${d.part}, ${d.date}`);
      return button;
    })()))));
  $('empty').hidden = rows.length > 0;
}
const fail = e => { $('error').textContent = e.message; };

$('type').append(...TYPES.map(t => el('option', { textContent: t })));
$('severity').append(...SEVERITIES.map(t => el('option', { textContent: t })));
$('filter').append(...TYPES.map(t => el('option', { textContent: t })));
$('date').value = daysAgo(0);
$('filter').addEventListener('change', show);
$('form').addEventListener('submit', async e => {
  e.preventDefault();
  $('error').textContent = '';
  try {
    await store.add({ ...Object.fromEntries(new FormData(e.target)), quantity: Number($('quantity').value) });
    $('quantity').value = 1; $('note').value = '';
    await show();
  } catch (error) { fail(error); }
});
if (onServer) $('where').textContent = 'Saved in defects.db on this computer.';
show().catch(fail);

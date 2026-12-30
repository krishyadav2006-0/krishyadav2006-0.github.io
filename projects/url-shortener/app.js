import '../shared/page.js';
import { cleanUrl, makeCode, search, words } from './tools.js';

const $ = id => document.getElementById(id);
const onServer = document.querySelector('meta[name=store]').content === 'server';
const el = (tag, props = {}, ...children) => { const e = Object.assign(document.createElement(tag), props); e.append(...children); return e; };

const portfolio = 'https://krishyadav2006-0.github.io/';
const SAMPLE = [
  ['Kal Se Aa Jao', 'https://kal-se-aa-jao.social-poster-mksdk.workers.dev', 'A hiring app that helps daily-wage workers find work without a contractor in between. Work is chosen by picture, in 22 Indian languages and English.'],
  ['PostVoice', 'https://linkedin-post-generator.vercel.app', 'Type a rough idea and PostVoice writes a LinkedIn post in the style of a post you paste in.'],
  ['Automatic Smart Dustbin', `${portfolio}projects/smart-dustbin/`, 'An Arduino, an ultrasonic sensor and a servo open the lid when someone comes close.'],
  ['LiFi Data Transfer', `${portfolio}projects/lifi/`, 'Two Arduinos send text through light. An LED flashes the bits and a light sensor reads them.'],
  ['Rain Detection System', `${portfolio}projects/rain-detection/`, 'A sensor plate feels the first drops of rain. The Arduino beeps and turns on an LED.'],
  ['Biometric Attendance', `${portfolio}projects/attendance/`, 'A fingerprint sensor marks who is present, once a day, and the Arduino keeps the register.'],
  ['FIR Window Analysis', `${portfolio}projects/fir-windows/`, 'Hamming, Hann, Blackman and Kaiser windows compared for filter design, in Python and MATLAB.'],
  ['Factory Defect Tracker', `${portfolio}projects/defect-tracker/`, 'Records defects found on factory parts and shows which causes matter most, with a REST API.'],
].map(([title, url, text]) => ({ title, url, text }));

async function api(path, data) {
  const res = await fetch(`/api/${path}`, data && { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(data) });
  const answer = await res.json();
  if (!res.ok) throw new Error(answer.error);
  return answer;
}
const read = key => { try { const v = JSON.parse(localStorage.getItem(key)); return Array.isArray(v) ? v : null; } catch { return null; } };
const write = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* private browsing */ } };
let links = read('krish-links') ?? [], pages = read('krish-pages') ?? SAMPLE;

const store = onServer ? {
  links: () => api('links'), shorten: d => api('links', d), addPage: d => api('pages', d), find: q => api(`search?q=${encodeURIComponent(q)}`),
  address: code => `${location.origin}/s/${code}`,
} : {
  links: async () => links,
  shorten: async ({ url, alias }) => {
    const link = { url: cleanUrl(url), code: makeCode(alias, code => links.some(l => l.code === code)), visits: 0 };
    links = [link, ...links]; write('krish-links', links);
    return link;
  },
  addPage: async page => {
    if (!page.title.trim() || !page.text.trim()) throw new Error('A page needs a title and some text');
    const url = cleanUrl(page.url);
    pages = [...pages.filter(p => p.url !== url), { ...page, url }]; write('krish-pages', pages);
  },
  find: async q => search(pages, q),
  address: code => `${location.href.split('#')[0]}#${code}`,
};

async function showLinks() {
  const list = await store.links();
  $('links').replaceChildren(...list.map(l => {
    const address = store.address(l.code);
    return el('tr', {},
      el('td', {}, el('a', { href: address, textContent: onServer ? `/s/${l.code}` : `#${l.code}`, target: '_blank', rel: 'noopener' }), el('div', { className: 'muted long', textContent: l.url })),
      el('td', { className: 'num', textContent: l.visits }),
      el('td', { className: 'num' }, el('button', { type: 'button', textContent: 'Copy', onclick: async e => { try { await navigator.clipboard.writeText(address); e.target.textContent = 'Copied'; } catch { e.target.textContent = 'Not allowed'; } } })));
  }));
  $('links-table').hidden = list.length === 0;
}

/** The text around the first match, with the matching words marked. */
function snippet(text, query) {
  const wanted = new Set(words(query)), pieces = text.split(/([\p{L}\p{N}\p{M}]+)/u);
  const first = pieces.findIndex(p => wanted.has(p.toLowerCase())), from = Math.max(0, first - 16);
  return el('p', {}, from > 0 ? '… ' : '', ...pieces.slice(from, from + 60).map(p => (wanted.has(p.toLowerCase()) ? el('mark', { textContent: p }) : p)), pieces.length > from + 60 ? ' …' : '');
}
async function find() {
  const query = $('query').value, results = await store.find(query);
  $('results').replaceChildren(...results.map(r => el('li', {}, el('a', { href: r.url, textContent: r.title, target: '_blank', rel: 'noopener' }), snippet(r.text, query))));
  $('count').textContent = query.trim() ? `${results.length} ${results.length === 1 ? 'page' : 'pages'} found` : '';
}

function onSubmit(form, error, run) {
  $(form).addEventListener('submit', async e => {
    e.preventDefault();
    $(error).textContent = '';
    try { await run(Object.fromEntries(new FormData(e.target))); e.target.reset(); } catch (problem) { $(error).textContent = problem.message; }
  });
}
onSubmit('shorten', 'shorten-error', async d => { await store.shorten(d); await showLinks(); });
onSubmit('add', 'add-error', async d => { await store.addPage(d); await find(); });
$('query').addEventListener('input', find);
addEventListener('focus', () => { links = read('krish-links') ?? links; showLinks(); }); // back from a short link: the visit is counted

// In the browser version a short link is this page with the code after the #.
function follow() {
  const link = !onServer && links.find(l => l.code === decodeURIComponent(location.hash.slice(1)));
  if (!link) return false;
  link.visits++; write('krish-links', links);
  location.replace(cleanUrl(link.url));
  return true;
}
addEventListener('hashchange', follow);
if (!follow()) { if (onServer) $('where').textContent = 'Saved in data.db on this computer.'; showLinks(); find(); }

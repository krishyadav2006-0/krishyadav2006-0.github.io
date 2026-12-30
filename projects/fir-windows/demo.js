import '../shared/page.js';
import { compare, NAMES } from './fir.js';

const $ = id => document.getElementById(id);
const W = 420, H = 230, LEFT = 44, BOTTOM = 30, FLOOR = -120;
const x = f => LEFT + f * (W - LEFT - 8), y = db => 8 + Math.min(1, db / FLOOR) * (H - BOTTOM - 8);
let results = [];

$('charts').innerHTML = NAMES.map((name, i) => `
  <figure class="card"><figcaption><h3><span class="key" style="background:var(--s${i + 1})"></span>${name}</h3></figcaption>
  <div class="plot" data-i="${i}"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${name}: level against frequency. The numbers are in the table below.">
    ${[0, -40, -80, -120].map(v => `<path class="grid" d="M${LEFT} ${y(v)}H${W - 8}"/><text x="${LEFT - 8}" y="${y(v) + 4}" text-anchor="end">${v}</text>`).join('')}
    ${[0, .5, 1].map(v => `<text x="${x(v)}" y="${H - 8}" text-anchor="${v === 1 ? 'end' : 'middle'}">${v}</text>`).join('')}
    <path class="line" fill="none" stroke="var(--s${i + 1})" stroke-width="2" stroke-linejoin="round"/><path class="cross" stroke="var(--muted)"/>
  </svg><div class="tip" hidden></div></div></figure>`).join('');

/** One point per column, keeping the highest and the lowest level in it, so no lobe is lost. */
function line(db) {
  const columns = W - LEFT, step = (db.length - 1) / columns, points = [];
  for (let c = 0; c < columns; c++) {
    const from = Math.floor(c * step), to = Math.floor((c + 1) * step);
    let low = from, high = from;
    for (let k = from; k <= to; k++) { if (db[k] < db[low]) low = k; if (db[k] > db[high]) high = k; }
    for (const k of [Math.min(low, high), Math.max(low, high)]) points.push(`${x(k / (db.length - 1)).toFixed(1)} ${y(db[k]).toFixed(1)}`);
  }
  return 'M' + points.join('L');
}

const shown = r => ($('view').value === 'window' ? r.windowDb : r.filterDb);
function update() {
  const length = Number($('length').value), beta = Number($('beta').value), cutoff = Number($('cutoff').value);
  $('length-out').textContent = length; $('beta-out').textContent = beta.toFixed(1); $('cutoff-out').textContent = cutoff.toFixed(2);
  results = NAMES.map(name => compare(name, { length, beta, cutoff }));
  document.querySelectorAll('.line').forEach((path, i) => path.setAttribute('d', line(shown(results[i]))));
  $('rows').innerHTML = results.map((r, i) => `<tr><th scope="row"><span class="key" style="background:var(--s${i + 1})"></span>${r.name}</th><td class="num">${r.mainLobe.toFixed(3)}</td><td class="num">${r.sideLobe.toFixed(1)} dB</td><td class="num">${r.stopband.toFixed(1)} dB</td></tr>`).join('');
}
for (const id of ['view', 'length', 'beta', 'cutoff']) $(id).addEventListener('input', update);
update();

document.querySelectorAll('.plot').forEach(plot => {
  const tip = plot.querySelector('.tip'), cross = plot.querySelector('.cross');
  plot.addEventListener('pointermove', e => {
    const box = plot.getBoundingClientRect();
    const f = Math.max(0, Math.min(1, ((e.clientX - box.left) / box.width * W - LEFT) / (W - LEFT - 8)));
    const db = shown(results[plot.dataset.i]);
    cross.setAttribute('d', `M${x(f)} 8V${H - BOTTOM}`);
    tip.hidden = false;
    tip.textContent = `${db[Math.round(f * (db.length - 1))].toFixed(1)} dB at ${f.toFixed(2)}`;
    tip.style.top = '6px';
    tip.style.left = `${Math.max(0, Math.min(box.width - tip.offsetWidth, x(f) / W * box.width - tip.offsetWidth / 2))}px`;
  });
  plot.addEventListener('pointerleave', () => { tip.hidden = true; cross.removeAttribute('d'); });
});

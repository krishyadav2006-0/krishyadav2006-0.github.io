import { $, load, start } from '../shared/sim.js';

let blocked = false, brightness = 0;
const trace = new Array(200).fill(0);
const sender = await load(new URL('./lifi_sender.wasm', import.meta.url));
// Light spreads out, so twice the distance leaves a quarter of it.
const beam = () => (sender.pins[8] && !blocked ? Math.min(900, 3600 / $('gap').value ** 2) : 0);
const receiver = await load(new URL('./lifi_receiver.wasm', import.meta.url), {
  analog: () => (brightness = Math.min(1023, Number($('room').value) + beam() + Math.random() * 8)),
}, $('log'));

$('form').addEventListener('submit', e => {
  e.preventDefault();
  // One byte per letter over the serial port, so other alphabets become a question mark.
  const text = $('text').value.replace(/[^\x20-\x7e]/gu, '?');
  if (text) sender.type(text + '\n');
});
$('block').addEventListener('click', () => {
  blocked = !blocked;
  $('block').setAttribute('aria-pressed', blocked);
  $('hand').setAttribute('visibility', blocked ? 'visible' : 'hidden');
});

let nextPoint = 0;
start([sender, receiver], () => {
  for (; nextPoint < receiver.us; nextPoint += 10000) { trace.push(brightness); trace.shift(); }
  const lit = !!sender.pins[8];
  $('led').classList.toggle('on', lit);
  $('glow').setAttribute('opacity', lit ? .18 : 0);
  $('beam').setAttribute('opacity', lit ? 1 : 0);
  $('beam').setAttribute('d', `M108 75H${blocked ? 222 : 376}`);
  $('trace').setAttribute('d', 'M' + trace.map((v, i) => `${i * 2.01} ${(149 - v / 1023 * 146).toFixed(1)}`).join('L'));
});

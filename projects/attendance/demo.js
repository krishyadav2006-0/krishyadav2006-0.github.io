import { $, load, start } from '../shared/sim.js';
import { FingerSensor } from '../shared/board.js';

const finger = new FingerSensor();
let skipped = 0;
const local = new Date();
const opened = Date.UTC(local.getFullYear(), local.getMonth(), local.getDate(), local.getHours(), local.getMinutes()) / 1000;
const clock = () => Math.floor(opened + skipped + board.us / 1e6);
const board = await load(new URL('./attendance.wasm', import.meta.url), { finger, clock: () => clock() }, $('log'));

let lift;
$('fingers').addEventListener('click', e => {
  const who = e.target.dataset?.finger;
  if (!who) return;
  finger.on = who;
  clearTimeout(lift);
  lift = setTimeout(() => { finger.on = null; }, 600);
});
$('enroll').addEventListener('submit', e => { e.preventDefault(); board.type(`enroll ${Number($('number').value)}\n`); });
$('export').addEventListener('click', () => board.type('export\n'));
$('next').addEventListener('click', () => { skipped += 86400; });

start([board], () => {
  $('green').classList.toggle('on', !!board.pins[5]);
  $('red').classList.toggle('on', !!board.pins[6]);
  $('print').setAttribute('class', finger.on ? 'signal' : 'soft');
  $('clock').textContent = new Date(clock() * 1000).toLocaleString('en-IN', { timeZone: 'UTC', dateStyle: 'medium', timeStyle: 'short' });
});

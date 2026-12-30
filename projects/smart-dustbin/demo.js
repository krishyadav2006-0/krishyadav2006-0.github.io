import { $, load, start } from '../shared/sim.js';

const cm = $('cm');
const bin = await load(new URL('./smart_dustbin.wasm', import.meta.url), { echo: () => cm.value * 58 + Math.random() * 40 }, $('log'));
let angle = 10;

start([bin], () => {
  // A real servo needs about a third of a second for this turn.
  angle += Math.max(-5, Math.min(5, bin.servo[6] - angle));
  const x = 190 + cm.value * 1.7;
  $('lid').setAttribute('transform', `rotate(${-(angle - 10) * .8} 54 118)`);
  $('person').setAttribute('transform', `translate(${x + 14} 0)`);
  $('beam').setAttribute('d', `M178 165H${x - 12}`);
  $('led').classList.toggle('on', !!bin.pins[13]);
  $('cm-out').textContent = `${cm.value} cm`;
});

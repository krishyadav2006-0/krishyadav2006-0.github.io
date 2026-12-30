import { $, load, start } from '../shared/sim.js';

const wet = $('wet');
const reading = () => 1010 - wet.value * 8.2;
const rain = await load(new URL('./rain_detection.wasm', import.meta.url), { analog: () => reading() + Math.random() * 12 }, $('log'));

const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
start([rain], () => {
  const time = still ? 0 : rain.us / 1e6;
  $('drops').innerHTML = Array.from({ length: Math.ceil(wet.value / 9) }, (_, i) => {
    const y = 104 + ((time * 150 + i * i * 31 % 92) % 92);
    return `<path d="M${162 + i * 47 % 126} ${y.toFixed(0)}v9"/>`;
  }).join('');
  $('led').classList.toggle('on', !!rain.pins[8]);
  $('sound').setAttribute('visibility', rain.tones[9] ? 'visible' : 'hidden');
  $('level').textContent = Math.round(reading());
});

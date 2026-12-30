// Draws every wiring.svg from the lists below. Run it after changing a wire: npm run wiring
import { writeFile } from 'node:fs/promises';

const RED = '#f0716b', BLACK = '#8d97ad', BLUE = '#6f9dff', CYAN = '#7deaf5', VIOLET = '#ab8bff', YELLOW = '#e5b95c';
// Each part: [name, [[pin on the part, pin on the Arduino, colour, something in the wire]]]
const boards = {
  'smart-dustbin/wiring.svg': [['Arduino Uno', [
    ['HC-SR04 distance sensor', [['VCC', '5V', RED], ['TRIG', '9', BLUE], ['ECHO', '10', CYAN], ['GND', 'GND', BLACK]]],
    ['SG90 servo on the lid', [['Red', '5V', RED], ['Orange, signal', '6', YELLOW], ['Brown', 'GND', BLACK]]],
  ]]],
  'lifi/wiring.svg': [
    ['Sender: Arduino Uno', [['White LED', [['Long leg', '8', YELLOW, '220 Ω'], ['Short leg', 'GND', BLACK]]]]],
    ['Receiver: Arduino Uno', [['Phototransistor', [['Collector', '5V', RED], ['Emitter', 'A0', CYAN], ['Emitter', 'GND', BLACK, '10 kΩ']]]]],
  ],
  'rain-detection/wiring.svg': [['Arduino Uno', [
    ['Rain sensor module', [['VCC', '7', RED], ['AO', 'A0', CYAN], ['GND', 'GND', BLACK]]],
    ['LED', [['Long leg', '8', YELLOW, '220 Ω'], ['Short leg', 'GND', BLACK]]],
    ['Passive buzzer', [['+', '9', VIOLET], ['−', 'GND', BLACK]]],
  ]]],
  'attendance/wiring.svg': [['Arduino Uno', [
    ['R307 fingerprint sensor', [['VCC', '5V', RED], ['TX', '2', CYAN], ['RX', '3', BLUE, '1 kΩ, and 2 kΩ to GND'], ['GND', 'GND', BLACK]]],
    ['DS3231 clock', [['VCC', '5V', RED], ['SDA', 'A4', BLUE], ['SCL', 'A5', CYAN], ['GND', 'GND', BLACK]]],
    ['Green LED', [['Long leg', '5', YELLOW, '220 Ω'], ['Short leg', 'GND', BLACK]]],
    ['Red LED', [['Long leg', '6', YELLOW, '220 Ω'], ['Short leg', 'GND', BLACK]]],
    ['Passive buzzer', [['+', '8', VIOLET], ['−', 'GND', BLACK]]],
  ]]],
};

const ROW = 34, HEAD = 40, GAP = 22, W = 760;
const box = (x, y, w, h, color) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14" fill="#121726" stroke="${color}" stroke-width="2"/>`;
const text = (x, y, s, extra = '') => `<text x="${x}" y="${y}" ${extra}>${s}</text>`;

function draw(list) {
  let y = 24, out = '';
  for (const [name, parts] of list) {
    const top = y;
    let wires = '';
    y += 34;
    for (const [part, pins] of parts) {
      const h = HEAD + pins.length * ROW;
      wires += box(24, y, 270, h, '#6f9dff') + text(42, y + 27, part, 'font-weight="600"');
      pins.forEach(([pin, to, color, inline], i) => {
        const at = y + HEAD + i * ROW + 14;
        wires += `<path d="M294 ${at}H560" stroke="${color}" stroke-width="3"/><circle cx="294" cy="${at}" r="5" fill="${color}"/><circle cx="560" cy="${at}" r="5" fill="${color}"/>`
          + text(280, at + 5, pin, 'text-anchor="end" fill="#b9c2d6"') + text(576, at + 5, to, 'font-weight="600"');
        if (inline) {
          const w = inline.length * 8.2 + 22;
          wires += `<rect x="${427 - w / 2}" y="${at - 13}" width="${w}" height="26" rx="7" fill="#0a0d17" stroke="${color}" stroke-width="1.5"/>` + text(427, at + 5, inline, 'text-anchor="middle" font-size="14"');
        }
      });
      y += h + GAP;
    }
    out += box(560, top, 176, y - GAP - top, '#dfe7ff') + text(576, top + 25, name.split(': ')[0], 'font-weight="600"') + wires;
    y += 14;
  }
  const h = y - GAP + 10;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${h}" width="${W}" height="${h}" font-family="Geist, 'Segoe UI', system-ui, sans-serif" font-size="16" fill="#f0f3fa"><rect width="${W}" height="${h}" rx="20" fill="#0a0d17"/>${out.replaceAll('<path ', '<path fill="none" ')}</svg>\n`;
}

for (const [file, list] of Object.entries(boards)) await writeFile(new URL(`../${file}`, import.meta.url), draw(list));

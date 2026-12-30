// The same calculations as fir_windows.py, for the page.
const POINTS = 16384;
export const NAMES = ['Hamming', 'Hann', 'Blackman', 'Kaiser'];

/** Modified Bessel function of order zero, from its power series. */
function i0(x) {
  let sum = 1, term = 1;
  for (let k = 1; term > sum * 1e-16; k++) { term *= (x / (2 * k)) ** 2; sum += term; }
  return sum;
}

export function makeWindow(name, length, beta) {
  return Float64Array.from({ length }, (_, n) => {
    const x = 2 * Math.PI * n / (length - 1), r = 2 * n / (length - 1) - 1;
    if (name === 'Hamming') return .54 - .46 * Math.cos(x);
    if (name === 'Hann') return .5 - .5 * Math.cos(x);
    if (name === 'Blackman') return .42 - .5 * Math.cos(x) + .08 * Math.cos(2 * x);
    return i0(beta * Math.sqrt(Math.max(0, 1 - r * r))) / i0(beta);
  });
}

export function lowPass(window, cutoff) {
  return window.map((w, i) => {
    const n = i - (window.length - 1) / 2;
    return w * (n === 0 ? cutoff : Math.sin(Math.PI * cutoff * n) / (Math.PI * n));
  });
}

function fft(re, im) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) { [re[i], re[j]] = [re[j], re[i]]; [im[i], im[j]] = [im[j], im[i]]; }
  }
  for (let size = 2; size <= n; size *= 2) {
    for (let k = 0; k < size / 2; k++) {
      const c = Math.cos(-2 * Math.PI * k / size), s = Math.sin(-2 * Math.PI * k / size);
      for (let a = k; a < n; a += size) {
        const b = a + size / 2, x = re[b] * c - im[b] * s, y = re[b] * s + im[b] * c;
        re[b] = re[a] - x; im[b] = im[a] - y; re[a] += x; im[a] += y;
      }
    }
  }
}

/** Level in dB from 0 to half the sampling rate, with the peak at 0. */
export function responseDb(taps) {
  const re = new Float64Array(POINTS), im = new Float64Array(POINTS);
  re.set(taps);
  fft(re, im);
  const size = Float64Array.from({ length: POINTS / 2 + 1 }, (_, k) => Math.hypot(re[k], im[k]));
  const peak = size.reduce((a, b) => Math.max(a, b));
  return size.map(v => 20 * Math.log10(Math.max(v / peak, 1e-10)));
}

function firstDip(db, k = 1) {
  while (k < db.length - 1 && db[k + 1] < db[k]) k++;
  return k;
}
const highest = (db, from) => db.subarray(from).reduce((a, b) => Math.max(a, b));

export function compare(name, { length, beta, cutoff }) {
  const window = makeWindow(name, length, beta);
  const windowDb = responseDb(window), filterDb = responseDb(lowPass(window, cutoff));
  const edge = firstDip(windowDb);
  return {
    name, windowDb, filterDb,
    mainLobe: 4 * edge / POINTS,
    sideLobe: highest(windowDb, edge),
    stopband: highest(filterDb, firstDip(filterDb, Math.ceil(cutoff * POINTS / 2))),
  };
}

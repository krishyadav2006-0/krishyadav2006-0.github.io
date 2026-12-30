// Checks the page's numbers against the ones Python wrote to results.csv.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { compare } from './fir.js';

test('FIR windows: the page and Python agree', async () => {
  const rows = (await readFile(new URL('./results.csv', import.meta.url), 'utf8')).trim().split('\n').slice(1);
  assert.equal(rows.length, 4);
  for (const row of rows) {
    const [name, ...numbers] = row.split(',');
    const r = compare(name, { length: 51, beta: 6, cutoff: .4 });
    [r.mainLobe, r.sideLobe, r.stopband].forEach((v, i) => assert.ok(Math.abs(v - numbers[i]) < .001, `${name}: ${v} and ${numbers[i]}`));
  }
});

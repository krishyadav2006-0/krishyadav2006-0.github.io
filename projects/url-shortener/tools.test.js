// The page has to give the same answers as Python: both are checked against cases.json.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { cleanUrl, makeCode, search } from './tools.js';

const cases = JSON.parse(await readFile(new URL('./cases.json', import.meta.url), 'utf8'));

test('short links: addresses and codes', () => {
  for (const [given, wanted] of cases.good) assert.equal(cleanUrl(given), wanted);
  for (const bad of cases.bad) assert.throws(() => cleanUrl(bad), undefined, bad);
  assert.match(makeCode('', () => false), /^[A-Za-z0-9]{6}$/);
  assert.equal(makeCode('my-page', () => false), 'my-page');
  assert.throws(() => makeCode('my-page', () => true));
  assert.throws(() => makeCode('a b', () => false));
});

test('search: the right pages in the right order', () => {
  for (const [query, wanted] of cases.searches) assert.deepEqual(search(cases.pages, query).map(p => p.url), wanted.map(i => cases.pages[i].url), query);
  assert.deepEqual(search([], 'filter'), []);
});

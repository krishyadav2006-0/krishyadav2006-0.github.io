import assert from 'node:assert/strict';
import { test } from 'node:test';
import { check, stats } from './defects.js';

const good = { part: 'Housing B', type: 'Porosity', severity: 'Major', quantity: 3, date: '2026-12-30' };

test('defects: bad input is refused with a reason', () => {
  assert.equal(check(good).defect.note, '');
  for (const bad of [{ part: ' ' }, { type: 'Rust' }, { severity: 'major' }, { quantity: 0 }, { quantity: 1.5 }, { date: '2026-02-30' }, { date: 'today' }, { note: 'x'.repeat(301) }]) assert.ok(check({ ...good, ...bad }).error, JSON.stringify(bad));
  assert.ok(check(null).error);
});

test('defects: the Pareto list runs from the biggest cause up to 100%', () => {
  const s = stats([{ ...good, quantity: 6 }, { ...good, type: 'Burr', quantity: 3 }, { ...good, type: 'Crack', severity: 'Critical', quantity: 1 }]);
  assert.deepEqual(s.byType.map(t => [t.name, t.share]), [['Porosity', 60], ['Burr', 90], ['Crack', 100]]);
  assert.equal(s.critical, 1);
  assert.deepEqual(stats([]).byType, []);
});

test('defects: the REST API adds, filters, sums and removes', async t => {
  const { createApp } = await import('./server.js');
  const app = createApp().listen(0, '127.0.0.1');
  t.after(() => app.close());
  await new Promise(done => app.once('listening', done));
  const at = `http://127.0.0.1:${app.address().port}`;
  const post = (body, type = 'application/json') => fetch(`${at}/api/defects`, { method: 'POST', headers: { 'content-type': type }, body });
  const added = await post(JSON.stringify(good));
  assert.equal(added.status, 201);
  const { id } = await added.json();
  await post(JSON.stringify({ ...good, type: 'Burr', note: "Robert'); DROP TABLE defects;--" }));
  assert.equal((await post('{')).status, 400);
  assert.equal((await post(JSON.stringify(good), 'text/plain')).status, 415);
  assert.equal((await post(JSON.stringify({ ...good, quantity: -1 }))).status, 400);
  assert.equal((await (await fetch(`${at}/api/defects?type=Burr`)).json()).length, 1);
  assert.equal((await (await fetch(`${at}/api/stats`)).json()).total, 6);
  assert.equal((await fetch(`${at}/api/defects/${id}`, { method: 'DELETE' })).status, 204);
  assert.equal((await fetch(`${at}/api/defects/${id}`, { method: 'DELETE' })).status, 404);
  assert.match(await (await fetch(`${at}/defect-tracker/`)).text(), /name="store" content="server"/);
  assert.equal((await fetch(`${at}/defect-tracker/server.js`)).status, 404);
});

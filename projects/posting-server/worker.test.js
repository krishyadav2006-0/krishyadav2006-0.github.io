import assert from 'node:assert/strict';
import { test } from 'node:test';
import worker from './worker.js';

function setup(saved = {}) {
  const store = new Map(Object.entries(saved).map(([k, v]) => [k, JSON.stringify(v)]));
  const env = { KEY: 'secret', STORE: { get: async k => store.get(k) ?? null, put: async (k, v) => void store.set(k, v), delete: async k => void store.delete(k) } };
  const ask = (path, options) => worker.fetch(new Request(`https://example.com${path}`, options), env);
  const rpc = async (method, params) => (await ask('/mcp/secret', { method: 'POST', body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }) })).json();
  return { store, ask, rpc };
}

test('posting server: nothing answers without the key', async () => {
  const { ask } = setup();
  for (const path of ['/', '/mcp/wrong', '/setup/wrong', '/setup', '/auth/linkedin/wrong']) assert.equal((await ask(path)).status, 404, path);
});

test('posting server: a login needs the one-time code', async () => {
  const { ask, store } = setup({ 'app:linkedin': { id: 'my-app', secret: 's' } });
  assert.equal((await ask('/callback/linkedin?code=x&state=made-up')).status, 400);
  const to = new URL((await ask('/auth/linkedin/secret')).headers.get('location'));
  assert.equal(to.host, 'www.linkedin.com');
  assert.ok(store.has(`state:${to.searchParams.get('state')}`));
});

test('posting server: posts to LinkedIn, and reports a missing login', async t => {
  const sent = [];
  t.mock.method(globalThis, 'fetch', async (url, options) => { sent.push([url, JSON.parse(options.body)]); return new Response('', { status: 201, headers: { 'x-restli-id': 'urn:li:share:1' } }); });
  const { rpc } = setup({ 'token:linkedin': { access: 'a', expires: Date.now() + 1e6, urn: 'urn:li:person:me' } });
  assert.equal((await rpc('tools/list')).result.tools.length, 5);
  const posted = await rpc('tools/call', { name: 'linkedin_post', arguments: { text: 'Hi (all)' } });
  assert.match(posted.result.content[0].text, /urn:li:share:1/);
  assert.equal(sent[0][1].commentary, 'Hi \\(all\\)');
  const failed = await setup().rpc('tools/call', { name: 'linkedin_post', arguments: { text: 'Hi' } });
  assert.equal(failed.result.isError, true);
  assert.equal(sent.length, 1);
});

test('posting server: the simulation runs the worker and never reaches the internet', async t => {
  const { pretendServer } = await import('./pretend.js');
  const real = t.mock.method(globalThis, 'fetch', async () => { throw new Error('reached the internet'); });
  const posts = [], server = pretendServer({ onPost: p => posts.push(p) });
  assert.equal((await server.call('linkedin_post', { text: 'Hi (all) \\o/' })).failed, false);
  assert.match((await server.call('youtube_upload', { video_url: 'https://video.example/demo.mp4', title: 'T' })).text, /private/);
  assert.match((await server.call('linkedin_post', { text: 'Hi' }, { expired: true })).text, /run out/);
  assert.equal((await server.call('linkedin_post', { text: 'Hi', image_url: 'https://example.com/a.png' })).failed, true);
  assert.deepEqual(posts.map(p => p.text), ['Hi (all) \\o/', '']);
  assert.equal(real.mock.callCount(), 0);
});

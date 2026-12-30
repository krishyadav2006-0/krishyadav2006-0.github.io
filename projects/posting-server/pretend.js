// Runs worker.js with pretend storage and a pretend internet, so nothing is ever posted.
import worker from './worker.js';

const KEY = 'demo';
const DAY = 864e5;

// Cloudflare has this stream and browsers do not. Here it only has to pass bytes on.
globalThis.FixedLengthStream ??= class extends TransformStream { constructor() { super(); } };

/** `onStep(text)` hears every call the server makes, `onPost(post)` what would have been published. */
export function pretendServer({ onStep = () => {}, onPost = () => {} } = {}) {
  const store = new Map();
  const save = (key, value) => store.set(key, JSON.stringify(value));
  save('app:youtube', { id: 'demo', secret: 'demo' });
  const env = { KEY, STORE: { get: async k => store.get(k) ?? null, put: async (k, v) => void store.set(k, v), delete: async k => void store.delete(k) } };
  let video = null, count = 0;

  const json = (data, headers) => new Response(JSON.stringify(data), { headers });
  // Every address the server may call. Anything else fails: there is no way out to the real one.
  async function internet(input, options = {}) {
    const url = new URL(input), method = options.method ?? 'GET';
    onStep(`${method} ${url.host}${url.pathname}`);
    switch (`${method} ${url.host}${url.pathname}`) {
      case 'POST api.linkedin.com/rest/posts': {
        const post = JSON.parse(options.body), id = `urn:li:share:demo-${++count}`;
        onPost({ to: 'LinkedIn', text: post.commentary.replace(/\\(.)/gs, '$1'), who: post.visibility });
        return new Response('', { status: 201, headers: { 'x-restli-id': id } });
      }
      case 'POST oauth2.googleapis.com/token': return json({ access_token: 'demo' });
      case 'GET video.example/demo.mp4': return new Response(new Uint8Array(2000), { headers: { 'content-type': 'video/mp4', 'content-length': '2000' } });
      case 'POST www.googleapis.com/upload/youtube/v3/videos':
        video = JSON.parse(options.body);
        return json({}, { location: 'https://www.googleapis.com/upload/demo' });
      case 'PUT www.googleapis.com/upload/demo': {
        await new Response(options.body).arrayBuffer();
        onPost({ to: 'YouTube', title: video.snippet.title, text: video.snippet.description, who: video.status.privacyStatus });
        return json({ id: `demo-${++count}`, status: video.status });
      }
      default: throw new Error('This address is not part of the simulation.');
    }
  }

  return {
    /** Calls a tool the way an assistant does. Gives back { text, failed }. */
    async call(name, args, { expired = false } = {}) {
      const expires = Date.now() + (expired ? -DAY : 60 * DAY);
      save('token:linkedin', { access: 'demo', expires, urn: 'urn:li:person:demo' });
      save('token:youtube', { refresh: 'demo', expires });
      const request = new Request(`https://server.example/mcp/${KEY}`, { method: 'POST', body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name, arguments: args } }) });
      const real = globalThis.fetch;
      globalThis.fetch = internet;
      try {
        const { result } = await (await worker.fetch(request, env)).json();
        return { text: result.content[0].text, failed: !!result.isError };
      } finally { globalThis.fetch = real; }
    },
  };
}

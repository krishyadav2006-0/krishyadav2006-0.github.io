const LI_VER = '202611';
const IG = 'https://graph.facebook.com/v26.0';
const APPS = { linkedin: 'LinkedIn', youtube: 'YouTube', instagram: 'Instagram' };

const get = async (env, k) => JSON.parse((await env.STORE.get(k)) || 'null');
const put = (env, k, v, o) => env.STORE.put(k, JSON.stringify(v), o);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const html = (b, s) => new Response('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><body style="font-family:sans-serif;max-width:560px;margin:24px auto;padding:0 12px">' + b, {
  status: s || 200,
  headers: { 'content-type': 'text/html;charset=utf-8', 'referrer-policy': 'same-origin', 'cache-control': 'no-store' },
});

async function call(url, opt) {
  const r = await fetch(url, opt);
  const t = await r.text();
  if (!r.ok) throw new Error('API error ' + r.status + ': ' + t.slice(0, 500));
  let j = {};
  try { j = t ? JSON.parse(t) : {}; } catch (e) { /* some answers are not JSON */ }
  return { j, h: r.headers };
}
const form = o => ({ method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(o) });

// ---- Connecting an account ----

function authUrl(p, app, redirect, state) {
  const q = { client_id: app.id, redirect_uri: redirect, response_type: 'code', state };
  if (p === 'linkedin') return 'https://www.linkedin.com/oauth/v2/authorization?' + new URLSearchParams({ ...q, scope: 'openid profile w_member_social' });
  if (p === 'youtube') return 'https://accounts.google.com/o/oauth2/v2/auth?' + new URLSearchParams({ ...q, scope: 'https://www.googleapis.com/auth/youtube.upload', access_type: 'offline', prompt: 'consent' });
  return 'https://www.instagram.com/oauth/authorize?' + new URLSearchParams({ ...q, scope: 'instagram_business_basic,instagram_business_content_publish' });
}

async function connect(env, p, code, redirect) {
  const app = await get(env, 'app:' + p);
  const body = { grant_type: 'authorization_code', code, client_id: app.id, client_secret: app.secret, redirect_uri: redirect };
  if (p === 'linkedin') {
    const t = (await call('https://www.linkedin.com/oauth/v2/accessToken', form(body))).j;
    const me = (await call('https://api.linkedin.com/v2/userinfo', { headers: { authorization: 'Bearer ' + t.access_token } })).j;
    await put(env, 'token:linkedin', { access: t.access_token, expires: Date.now() + t.expires_in * 1000, urn: 'urn:li:person:' + me.sub });
  } else if (p === 'youtube') {
    const t = (await call('https://oauth2.googleapis.com/token', form(body))).j;
    if (!t.refresh_token) throw new Error('Google sent no refresh token. Press Connect again.');
    await put(env, 'token:youtube', { refresh: t.refresh_token });
  } else {
    const r = (await call('https://api.instagram.com/oauth/access_token', form(body))).j;
    const s = r.data ? r.data[0] : r;
    const t = (await call(IG + '/access_token?' + new URLSearchParams({ grant_type: 'ig_exchange_token', client_secret: app.secret, access_token: s.access_token }))).j;
    const me = (await call(IG + '/me?fields=user_id,username&access_token=' + t.access_token)).j;
    await put(env, 'token:instagram', { access: t.access_token, expires: Date.now() + t.expires_in * 1000, id: me.user_id });
  }
}

/** Saves a pasted Instagram token, and finds the account it belongs to. */
async function saveInstagram(env, tok, id) {
  const q = '?access_token=' + encodeURIComponent(tok);
  if (!id) {
    try {
      const d = (await call(IG + '/debug_token' + q + '&input_token=' + encodeURIComponent(tok))).j.data;
      for (const s of d.granular_scopes || []) if (s.scope.startsWith('instagram') && s.target_ids) { id = s.target_ids[0]; break; }
    } catch (e) { /* try the next way */ }
  }
  if (!id) {
    try {
      const d = (await call(IG + '/me/accounts' + q + '&fields=instagram_business_account')).j.data;
      const hit = (d || []).find(x => x.instagram_business_account);
      if (hit) id = hit.instagram_business_account.id;
    } catch (e) { /* ask for the ID below */ }
  }
  if (!id) throw new Error('The account ID was not found. Fill in the Instagram account ID too.');
  const me = (await call(IG + '/' + encodeURIComponent(id) + q + '&fields=username')).j;
  await put(env, 'token:instagram', { access: tok, id, username: me.username });
}

async function token(env, p) {
  const t = await get(env, 'token:' + p);
  if (!t) throw new Error(APPS[p] + ' is not connected. Press Connect on the setup page.');
  if (t.expires && t.expires < Date.now()) throw new Error('The ' + APPS[p] + ' login has run out. Press Connect on the setup page again.');
  return t;
}

// ---- Posting ----

async function linkedinPost(env, a) {
  const t = await token(env, 'linkedin');
  const h = { authorization: 'Bearer ' + t.access, 'linkedin-version': LI_VER, 'x-restli-protocol-version': '2.0.0', 'content-type': 'application/json' };
  const post = {
    author: t.urn,
    commentary: a.text.replace(/[\\|{}@\[\]()<>*_~]/g, '\\$&'), // LinkedIn reads these as formatting
    visibility: a.visibility || 'PUBLIC',
    distribution: { feedDistribution: 'MAIN_FEED', targetEntities: [], thirdPartyDistributionChannels: [] },
    lifecycleState: 'PUBLISHED',
    isReshareDisabledByAuthor: false,
  };
  if (a.image_url) {
    const img = await fetch(a.image_url);
    if (!img.ok) throw new Error('The image could not be downloaded: ' + img.status);
    const up = (await call('https://api.linkedin.com/rest/images?action=initializeUpload', { method: 'POST', headers: h, body: JSON.stringify({ initializeUploadRequest: { owner: t.urn } }) })).j.value;
    await call(up.uploadUrl, { method: 'PUT', headers: { authorization: 'Bearer ' + t.access }, body: await img.arrayBuffer() });
    post.content = { media: { id: up.image } };
  }
  const r = await call('https://api.linkedin.com/rest/posts', { method: 'POST', headers: h, body: JSON.stringify(post) });
  return 'Posted on LinkedIn: https://www.linkedin.com/feed/update/' + r.h.get('x-restli-id');
}

async function youtubeAccess(env) {
  const t = await token(env, 'youtube');
  const app = await get(env, 'app:youtube');
  return (await call('https://oauth2.googleapis.com/token', form({ grant_type: 'refresh_token', refresh_token: t.refresh, client_id: app.id, client_secret: app.secret }))).j.access_token;
}

async function youtubeUpload(env, a) {
  const access = await youtubeAccess(env);
  const v = await fetch(a.video_url);
  const size = Number(v.headers.get('content-length'));
  const type = v.headers.get('content-type') || 'video/mp4';
  if (!v.ok || !size || type.startsWith('text/')) throw new Error('video_url has to be a direct link to the video file, not a share page.');
  const start = await call('https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status', {
    method: 'POST',
    headers: { authorization: 'Bearer ' + access, 'content-type': 'application/json', 'x-upload-content-type': type, 'x-upload-content-length': String(size) },
    body: JSON.stringify({
      snippet: { title: a.title, description: a.description || '', tags: a.tags || [] },
      status: { privacyStatus: a.privacy || 'private', selfDeclaredMadeForKids: !!a.made_for_kids },
    }),
  });
  // Straight through, so a large video never has to fit in memory.
  const pipe = new FixedLengthStream(size);
  v.body.pipeTo(pipe.writable);
  const done = (await call(start.h.get('location'), { method: 'PUT', headers: { 'content-type': type }, body: pipe.readable })).j;
  return 'Uploaded to YouTube (' + done.status.privacyStatus + '): https://youtu.be/' + done.id;
}

async function instagramCreate(env, a) {
  const t = await token(env, 'instagram');
  const p = { access_token: t.access, caption: a.caption || '' };
  if (a.type === 'REELS') { p.media_type = 'REELS'; p.video_url = a.media_url; } else p.image_url = a.media_url;
  const r = (await call(IG + '/' + t.id + '/media', form(p))).j;
  return 'Prepared, NOT posted yet. creation_id: ' + r.id + '. Now run instagram_publish.';
}

async function instagramPublish(env, a) {
  const t = await token(env, 'instagram');
  const s = (await call(IG + '/' + encodeURIComponent(a.creation_id) + '?fields=status_code,status&access_token=' + t.access)).j;
  if (s.status_code !== 'FINISHED') return 'Not posted yet. Status: ' + s.status_code + ' ' + (s.status || '') + '. If it is IN_PROGRESS, run this again in a minute.';
  const r = (await call(IG + '/' + t.id + '/media_publish', form({ creation_id: a.creation_id, access_token: t.access }))).j;
  return 'Posted on Instagram. Media id: ' + r.id;
}

async function status(env) {
  const out = [];
  for (const p of Object.keys(APPS)) {
    const t = await get(env, 'token:' + p);
    out.push(APPS[p] + ': ' + (!t ? 'not connected' : t.expires ? 'connected, ' + Math.floor((t.expires - Date.now()) / 864e5) + ' days left' : 'connected'));
  }
  return out.join('\n');
}

// ---- The tools an assistant can see (MCP) ----

const S = { type: 'string' };
const tool = (name, description, properties, required, run, readOnly) => ({
  name, description, run,
  inputSchema: { type: 'object', properties, required },
  annotations: { readOnlyHint: !!readOnly, destructiveHint: !readOnly },
});
const OK = ' Publishes for real: call only after the user has approved the exact content.';
const TOOLS = [
  tool('connection_status', 'Which social accounts are connected and days left on tokens.', {}, [], status, true),
  tool('linkedin_post', 'Post text, optionally with one image, to the personal LinkedIn profile.' + OK, { text: S, image_url: S, visibility: { type: 'string', enum: ['PUBLIC', 'CONNECTIONS'] } }, ['text'], linkedinPost),
  tool('youtube_upload', 'Upload a video from a direct file URL to YouTube. Default privacy is private.' + OK, { video_url: S, title: S, description: S, tags: { type: 'array', items: S }, privacy: { type: 'string', enum: ['private', 'unlisted', 'public'] }, made_for_kids: { type: 'boolean' } }, ['video_url', 'title'], youtubeUpload),
  tool('instagram_create', 'Step 1 of an Instagram post: prepare a JPEG image or a reel from a public URL.', { media_url: S, type: { type: 'string', enum: ['IMAGE', 'REELS'] }, caption: S }, ['media_url', 'type'], instagramCreate),
  tool('instagram_publish', 'Step 2: publish a prepared Instagram container.' + OK, { creation_id: S }, ['creation_id'], instagramPublish),
];

async function mcp(req, env) {
  if (req.method !== 'POST') return new Response(null, { status: 405 });
  const m = await req.json();
  if (m.id === undefined) return new Response(null, { status: 202 });
  const reply = x => Response.json({ jsonrpc: '2.0', id: m.id, ...x });
  if (m.method === 'initialize') return reply({ result: { protocolVersion: (m.params && m.params.protocolVersion) || '2025-06-18', capabilities: { tools: {} }, serverInfo: { name: 'social-poster', version: '1.0.0' } } });
  if (m.method === 'ping') return reply({ result: {} });
  if (m.method === 'tools/list') return reply({ result: { tools: TOOLS.map(({ run, ...t }) => t) } });
  if (m.method === 'tools/call') {
    const t = TOOLS.find(x => x.name === m.params.name);
    if (!t) return reply({ error: { code: -32602, message: 'Unknown tool' } });
    try { return reply({ result: { content: [{ type: 'text', text: await t.run(env, m.params.arguments || {}) }] } }); }
    catch (e) { return reply({ result: { content: [{ type: 'text', text: e.message }], isError: true } }); }
  }
  return reply({ error: { code: -32601, message: 'Method not found' } });
}

// ---- The setup page ----

async function setup(req, env, origin) {
  if (req.method === 'POST') {
    const f = await req.formData();
    const p = f.get('p');
    if (p === 'instagram') await saveInstagram(env, f.get('token').trim(), (f.get('igid') || '').trim());
    else if (APPS[p]) await put(env, 'app:' + p, { id: f.get('id').trim(), secret: f.get('secret').trim() });
    return Response.redirect(req.url, 303);
  }
  let b = '<h2>Social Poster setup</h2><pre>' + esc(await status(env)) + '</pre>';
  for (const p of Object.keys(APPS)) {
    if (p === 'instagram') {
      b += '<hr><h3>Instagram</h3><form method="post"><input type="hidden" name="p" value="instagram"><input name="token" type="password" placeholder="Access token" required><br><input name="igid" placeholder="Instagram account ID (optional)"><br><button>Save</button></form>';
      continue;
    }
    const app = await get(env, 'app:' + p);
    b += '<hr><h3>' + APPS[p] + '</h3><p>Redirect URL, for the developer app:<br><code>' + origin + '/callback/' + p + '</code></p><form method="post"><input type="hidden" name="p" value="' + p + '"><input name="id" placeholder="Client ID" required><br><input name="secret" type="password" placeholder="Client Secret" required><br><button>Save</button></form>';
    if (app) b += '<p>Keys saved. <a href="/auth/' + p + '/' + env.KEY + '"><b>Connect ' + APPS[p] + '</b></a></p>';
  }
  return html(b);
}

export default {
  async fetch(req, env) {
    const u = new URL(req.url);
    const [a, b, c] = u.pathname.split('/').slice(1);
    try {
      if (!env.KEY) return new Response('Not configured', { status: 503 });
      if (a === 'mcp' && b === env.KEY) return await mcp(req, env);
      if (a === 'setup' && b === env.KEY) return await setup(req, env, u.origin);
      if (a === 'auth' && APPS[b] && c === env.KEY) {
        const state = crypto.randomUUID();
        await put(env, 'state:' + state, b, { expirationTtl: 600 });
        return Response.redirect(authUrl(b, await get(env, 'app:' + b), u.origin + '/callback/' + b, state), 302);
      }
      if (a === 'callback' && APPS[b]) {
        const state = u.searchParams.get('state');
        if (!state || (await get(env, 'state:' + state)) !== b) return html('This link is too old. Start again from the setup page.', 400);
        await env.STORE.delete('state:' + state);
        const code = u.searchParams.get('code');
        if (!code) return html('Permission was not given: ' + esc(u.searchParams.get('error_description') || u.searchParams.get('error') || ''), 400);
        await connect(env, b, code, u.origin + '/callback/' + b);
        return html('<h2>' + APPS[b] + ' connected</h2>You can close this tab.');
      }
      return new Response('Not found', { status: 404 });
    } catch (e) {
      return html('Error: ' + esc(e.message), 500);
    }
  },
};

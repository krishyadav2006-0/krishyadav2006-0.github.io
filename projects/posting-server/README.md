# Social Posting Server

A small server on Cloudflare Workers that posts to my own LinkedIn and YouTube accounts, and can post to Instagram too. It is an MCP server, so an AI assistant can use it: I approve the text or video, and the assistant calls the tool.

**[Try the simulation](https://krishyadav2006-0.github.io/projects/posting-server/)**. It runs `worker.js` in the browser with a pretend LinkedIn and YouTube, and posts nothing.

| Tool | What it does |
| --- | --- |
| `connection_status` | Shows which accounts are connected and when a login runs out |
| `linkedin_post` | Posts text, with an image if there is one |
| `youtube_upload` | Uploads a video from a link. Private unless asked otherwise |
| `instagram_create`, `instagram_publish` | Prepares an image or a reel, then publishes it |

## How it works

- `worker.js` is the whole server. It has no packages.
- The logins (OAuth) and app keys are kept in Cloudflare KV, never in the code.
- Every private address contains a secret `KEY`. Without it the server answers "Not found".
- Each login link carries a one-time code that lasts ten minutes, so nobody can finish a login that I did not start.
- Videos are streamed straight through to YouTube, so a large file does not have to fit in memory.

## Run your own

```
npx wrangler kv namespace create STORE     # put the id in wrangler.toml
npx wrangler secret put KEY                # a long random text
npx wrangler deploy
```

Then open `https://<your-worker>/setup/<KEY>`, add the keys of your own LinkedIn, Google and Instagram apps, and press Connect. The address for the assistant is `https://<your-worker>/mcp/<KEY>`.

## Test

`node --test` runs `worker.test.js` with pretend LinkedIn and storage. Nothing is posted.

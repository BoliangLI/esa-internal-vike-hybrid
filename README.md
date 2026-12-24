# Vike hybrid

Vike loads `+server.ts` in development and production. It registers `vike(app)`
before the Hono routes for time, echo, notes and cache refresh. Hono sets the
same cache policy for ISR pages and their `index.pageContext.json` responses.
Run `npm run dev` for local development. Shared caching and on-demand
invalidation require the PCG runtime.

In production, [`+serverEntry.ts`](https://vike.dev/serverEntry) wraps
`+server.ts` via `vike:server`. It exports a Fetch handler for EFC, which
owns the HTTP listener. The wrapper forwards the response stream and adds
`X-Vike-Server-Entry`. Use the homepage probe to request `/api/time` and
check that `serverEntry` is `"+serverEntry.ts"`. Expect `null` during
`vike dev`, where Vite runs `+server.ts` directly. Static assets and
prerendered HTML bypass the production handler.

| Route | Page renderer and check |
| --- | --- |
| `/` | The default `vike-react` integration renders the overview and navigation. |
| `/field-guide/vue` | Vue renders the page on the server and hydrates its root in the browser. Clicking the counter changes 2 to 3. |
| `/field-guide/svelte` | Svelte renders the page on the server and hydrates its root in the browser. Clicking the counter changes 3 to 4. |

The two field guides use one Vike route, `/field-guide/@view`. Its `+data.ts` validates the parameter and `+onBeforeRender.ts` sets the title. Local `+onRenderHtml.ts` and `+onRenderClient.ts` select the same renderer. These pages use full-document navigation when switching renderers. An unknown view returns 404.

Existing routes cover `/ssg`, `/ssr`, `/isr`, `/streaming`, `/revalidate`, `/api-demo` and `/actions`. The homepage links to the examples.

## Refresh `/revalidate`

The page has a 60-second TTL and one application tag, `revalidate-demo`.
Each method has its own card with **Refresh by URL** and **Refresh by Tag**.
ISR probes, page checks and refresh requests use `credentials: 'same-origin'`
so the browser can send the site's access cookies.
While visible, the page checks the same URL on load and every
2 seconds. It checks immediately when you return to the tab. Manual refresh
pauses idle polling and checks the generation ID every 1.5 seconds up to 12 times.
**Age** shows the latest response header in seconds, or `—` if absent.
The active card shows the old and new generation IDs when they differ.

Each button also samples two read-only pages before and after the request.
Compare generation IDs within one 60-second cache window. Natural expiry can
also change an ID. A dash or an unavailable result is not a cache hit.

| Page | Cache-Tag | Refresh by URL | Refresh by Tag |
| --- | --- | --- | --- |
| `/revalidate` | `revalidate-demo` | changes | changes |
| `/revalidate-shared` | `revalidate-demo` | unchanged | changes |
| `/revalidate-control` | `revalidate-control` | unchanged | unchanged |


- **@alicloud-esa/functions** calls `revalidateByPath('/revalidate')` or
  `revalidateByTag('revalidate-demo')` on the server. This public demo only
  accepts these two operations. Protect this endpoint before production use.
- **Webhook** prefills the editable header with `local-purge-token`. This value
  is public. Use it for `ESA_REVALIDATE_TOKEN` only on isolated demos where
  visitors may purge caches. Keep production tokens out of browser code.
  To test with curl, set `ORIGIN` and `ESA_REVALIDATE_TOKEN` in your shell.

```sh
curl -X POST "$ORIGIN/__esa_revalidate" -H "x-revalidate-token: $ESA_REVALIDATE_TOKEN" -H 'Content-Type: application/json' -d '{"paths":["/revalidate"]}'
curl -X POST "$ORIGIN/__esa_revalidate" -H "x-revalidate-token: $ESA_REVALIDATE_TOKEN" -H 'Content-Type: application/json' -d '{"tags":["revalidate-demo"]}'
```

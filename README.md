# Vike hybrid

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
The page checks the same URL without cookies on load and during refresh.
**Age** shows the latest response header in seconds, or `—` if absent.
The active card shows the old and new generation IDs when they differ.

- **@alicloud-esa/functions** calls `revalidateByPath('/revalidate')` or
  `revalidateByTag('revalidate-demo')` on the server. This public demo only
  accepts these two operations. Protect this endpoint before production use.
- **Webhook** requires a server-side `ESA_REVALIDATE_TOKEN`. Enter it only
  on a trusted deployment over HTTPS. To call from a trusted process, set
  `ORIGIN` to the site origin and run either command below.

```sh
curl -X POST "$ORIGIN/__esa_revalidate" -H "x-revalidate-token: $ESA_REVALIDATE_TOKEN" -H 'Content-Type: application/json' -d '{"paths":["/revalidate"]}'
curl -X POST "$ORIGIN/__esa_revalidate" -H "x-revalidate-token: $ESA_REVALIDATE_TOKEN" -H 'Content-Type: application/json' -d '{"tags":["revalidate-demo"]}'
```

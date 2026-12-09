# Vike hybrid

| Route | Page renderer and check |
| --- | --- |
| `/` | The default `vike-react` integration renders the overview and navigation. |
| `/field-guide/vue` | Vue renders the page on the server and hydrates its root in the browser. Clicking the counter changes 2 to 3. |
| `/field-guide/svelte` | Svelte renders the page on the server and hydrates its root in the browser. Clicking the counter changes 3 to 4. |

The two field guides use one Vike route, `/field-guide/@view`. Its `+data.ts` validates the parameter and `+onBeforeRender.ts` sets the title. Local `+onRenderHtml.ts` and `+onRenderClient.ts` select the same renderer. These pages use full-document navigation when switching renderers. An unknown view returns 404.

Existing routes cover `/ssg`, `/ssr`, `/isr`, `/streaming`, `/revalidate`, `/api-demo` and `/actions`. The homepage links to the examples.

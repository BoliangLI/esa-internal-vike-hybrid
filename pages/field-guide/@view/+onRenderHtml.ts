import { dangerouslySkipEscape, escapeInject } from 'vike/server';
import type { PageContextServer } from 'vike/types';
import type { Data } from './+data';

export async function onRenderHtml(pageContext: PageContextServer) {
  const { initial, view } = pageContext.data as Data;
  const title = pageContext.fieldGuideTitle!;
  let markup: string;
  if (view === 'vue') {
    const [{ createSSRApp }, { renderToString }, { default: Page }] = await Promise.all([
      import('vue'), import('vue/server-renderer'), import('../../../src/views/VueGuide'),
    ]);
    markup = await renderToString(createSSRApp(Page, { title, initial }));
  } else {
    const [{ render }, { default: Page }] = await Promise.all([
      import('svelte/server'), import('../../../src/views/SvelteGuide.svelte'),
    ]);
    markup = render(Page, { props: { title, initial } }).body;
  }
  // Only the framework-rendered page HTML bypasses Vike's escaping.
  return escapeInject`<!doctype html>
    <html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
    <title>${title} · ESA Vike</title></head><body>
    <nav class="mx-auto flex max-w-5xl gap-5 px-5 py-4" aria-label="Page renderer">
      <a href="/">React overview</a><a href="/field-guide/vue">Vue</a><a href="/field-guide/svelte">Svelte</a>
    </nav>
    <div id="view-root">${dangerouslySkipEscape(markup)}</div>
    </body></html>`;
}

import type { PageContextClient } from 'vike/types';
import type { Data } from './+data';
import '../../../src/app.css';

export async function onRenderClient(pageContext: PageContextClient) {
  const target = document.getElementById('view-root');
  if (!target) throw new Error('Missing the field guide page root');
  const { initial, view } = pageContext.data as Data;
  const title = pageContext.fieldGuideTitle!;
  if (view === 'vue') {
    const [{ createSSRApp }, { default: Page }] = await Promise.all([
      import('vue'), import('../../../src/views/VueGuide'),
    ]);
    createSSRApp(Page, { title, initial }).mount(target);
  } else {
    const [{ hydrate }, { default: Page }] = await Promise.all([
      import('svelte'), import('../../../src/views/SvelteGuide.svelte'),
    ]);
    hydrate(Page, { target, props: { title, initial } });
  }
}

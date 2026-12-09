import type { PageContextServer } from 'vike/types';
import type { Data } from './+data';

export function onBeforeRender(pageContext: PageContextServer) {
  const { view } = pageContext.data as Data;
  return { pageContext: { fieldGuideTitle: view === 'vue' ? 'Vue field guide' : 'Svelte field guide' } };
}

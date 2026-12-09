import { render } from 'vike/abort';
import type { PageContextServer } from 'vike/types';

export function data(pageContext: PageContextServer) {
  const view = pageContext.routeParams.view;
  if (view !== 'vue' && view !== 'svelte') throw render(404);
  return { view, initial: view === 'vue' ? 2 : 3 };
}

export type Data = ReturnType<typeof data>;

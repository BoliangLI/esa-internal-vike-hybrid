<script lang="ts">
  let { initial, title }: { initial: number; title: string } = $props();
  let clicks = $state(0);
</script>

<main class="mx-auto max-w-5xl space-y-5 border-t px-5 py-8" data-page-renderer="svelte">
  <h1 class="text-2xl font-semibold">{title}</h1>
  <p>Vike rendered this page with Svelte. Click the counter to verify Svelte hydrated the page root.</p>
  <button type="button" data-renderer="svelte" class="rounded-sm border border-[var(--border)] px-3 py-2" onclick={() => clicks++}>
    Svelte +1 · {initial + clicks}
  </button>
</main>

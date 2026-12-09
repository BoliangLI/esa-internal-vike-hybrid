import { defineComponent, h, ref } from 'vue';

export default defineComponent({
  props: {
    title: { type: String, required: true },
    initial: { type: Number, required: true },
  },
  setup(props) {
    const count = ref(props.initial);
    return () => h('main', { class: 'mx-auto max-w-5xl space-y-5 border-t px-5 py-8', 'data-page-renderer': 'vue' }, [
      h('h1', { class: 'text-2xl font-semibold' }, props.title),
      h('p', 'Vike rendered this page with Vue. Click the counter to verify Vue hydrated the page root.'),
      h('button', {
        type: 'button',
        'data-renderer': 'vue',
        class: 'rounded-sm border border-[var(--border)] px-3 py-2',
        onClick: () => count.value++,
      }, `Vue +1 · ${count.value}`),
    ]);
  },
});

import { useData } from 'vike-react/useData';

export default function Page() {
  const row = useData<{ generationId: string }>();
  return (
    <section className="space-y-4 border-t-2 pt-5" data-isr-generation-id={row.generationId}>
      <a className="underline" href="/revalidate">← Revalidate</a>
      <h1 className="text-xl font-semibold">Cache-Tag · revalidate-control</h1>
      <p>Generation ID · <code>{row.generationId}</code></p>
    </section>
  );
}

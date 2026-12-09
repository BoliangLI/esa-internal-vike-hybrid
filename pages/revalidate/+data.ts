import { randomUUID } from 'node:crypto';

export async function data() {
  return {
    generatedAt: new Date().toISOString(),
    generationId: randomUUID().slice(0, 8),
    ttlSeconds: 60,
    swrSeconds: 120,
    tag: 'revalidate-demo',
  };
}

export type Data = Awaited<ReturnType<typeof data>>;

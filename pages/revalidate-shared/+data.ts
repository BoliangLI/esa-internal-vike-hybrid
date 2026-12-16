import { randomUUID } from 'node:crypto';

export async function data() {
  return { generationId: randomUUID().slice(0, 8) };
}

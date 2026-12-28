import { createHash, randomUUID } from 'node:crypto';
import { revalidateByPath, revalidateByTag } from '@alicloud-esa/functions';
import { Hono } from 'hono';
import vike from '@vikejs/hono';
import type { Server } from 'vike/types';
import {
  parseNotesFromCookieHeader,
  noteHeaders,
  type NoteEntry,
} from './src/notes.js';

const app = new Hono();
vike(app);

app.use('*', async (c, next) => {
  await next();
  if (c.res.status !== 200 || (c.req.method !== 'GET' && c.req.method !== 'HEAD')) return;
  const pathname = c.req.path;
  if (pathname === '/isr' || pathname === '/isr/index.pageContext.json') {
    c.header('CDN-Cache-Control', 'public, max-age=10, stale-while-revalidate=60');
    c.header('Cache-Control', 'public, max-age=0, s-maxage=10, stale-while-revalidate=60');
    c.header('Cache-Tag', 'isr-demo');
  } else if (/^\/revalidate(?:-shared|-control)?(?:\/index\.pageContext\.json)?$/.test(pathname)) {
    c.header('CDN-Cache-Control', 'public, max-age=60, stale-while-revalidate=120');
    c.header('Cache-Control', 'public, max-age=0, s-maxage=60, stale-while-revalidate=120');
    c.header('Cache-Tag', pathname.startsWith('/revalidate-control') ? 'revalidate-control' : 'revalidate-demo');
  }
});

app.get('/api/time', () => {
  return Response.json(
    {
      timestamp: new Date().toISOString(),
      epochMs: Date.now(),
      requestId: randomUUID(),
      framework: 'vike',
      runtime: `Node ${process.version}`,
    },
    { headers: { 'Cache-Control': 'no-store' } }
  );
});

app.post('/api/echo', async (c) => {
  let rawMessage = '';
  try {
    const body = (await c.req.json()) as { message?: unknown };
    rawMessage = typeof body?.message === 'string' ? body.message : '';
  } catch {
    return Response.json({ error: 'Invalid JSON payload' }, { status: 400 });
  }
  const trimmed = rawMessage.trim();
  if (!trimmed) {
    return Response.json({ error: 'Field "message" is required' }, { status: 400 });
  }
  const bytes = Buffer.byteLength(trimmed, 'utf8');
  const sha256 = createHash('sha256').update(trimmed, 'utf8').digest('hex');
  return Response.json(
    {
      ok: true,
      requestId: randomUUID(),
      receivedAt: new Date().toISOString(),
      message: trimmed,
      bytes,
      sha256,
      runtime: `Node ${process.version}`,
    },
    { headers: { 'Cache-Control': 'no-store' } }
  );
});

app.post('/api/notes', async (c) => {
  const body = (await c.req.json().catch(() => ({}))) as {
    intent?: string;
    author?: string;
    message?: string;
  };
  const isHttps = new URL(c.req.url).protocol === 'https:';
  if (body.intent === 'clear') {
    return Response.json(
      { ok: true, notes: [] },
      {
        headers: noteHeaders([], isHttps),
      }
    );
  }
  const author = String(body.author || 'ESA Engineer').trim().slice(0, 40) || 'ESA Engineer';
  const message = String(body.message || '').trim().slice(0, 240);
  if (!message) {
    return Response.json({ ok: false, error: 'Note message cannot be empty.' }, { status: 400 });
  }
  const existing = parseNotesFromCookieHeader(c.req.header('cookie'));
  const entry: NoteEntry = {
    id: randomUUID().slice(0, 6),
    author,
    message,
    createdAt: new Date().toISOString(),
  };
  const next = [entry, ...existing].slice(0, 8);
  return Response.json(
    { ok: true, savedId: entry.id, notes: next },
    {
      headers: noteHeaders(next, isHttps),
    }
  );
});

app.post('/api/revalidate/functions', async (c) => {
  const body = await c.req.json().catch(() => null);
  if (body?.mode !== 'path' && body?.mode !== 'tag') {
    return Response.json({ error: 'Expected path or tag' }, { status: 400 });
  }
  const result = body.mode === 'path'
    ? await revalidateByPath('/revalidate')
    : await revalidateByTag('revalidate-demo');
  return Response.json({ ok: true, result }, { headers: { 'Cache-Control': 'private, no-store' } });
});

export default { fetch: app.fetch } satisfies Server;

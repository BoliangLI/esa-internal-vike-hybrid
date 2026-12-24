import { randomUUID } from 'node:crypto';
import type { PageContextServer } from 'vike/types';

const INTERESTING_HEADERS = [
  'host',
  'user-agent',
  'accept',
  'accept-language',
  'x-forwarded-proto',
  'x-forwarded-host',
  'x-real-ip',
];

export async function data(pageContext: PageContextServer) {
  const url = new URL(pageContext.urlOriginal, 'http://localhost');
  const name = (pageContext.urlParsed?.search?.name ?? url.searchParams.get('name') ?? '').trim();
  const rawHeaders = pageContext.headers ?? {};

  const headers = INTERESTING_HEADERS.map((key) => ({
    name: key,
    value: rawHeaders[key] ?? '(not present)',
  }));

  return {
    renderedAt: new Date().toISOString(),
    requestId: randomUUID().slice(0, 12),
    name,
    url: pageContext.urlOriginal,
    nodeVersion: process.version,
    esaContext: {
      hostname: rawHeaders['x-forwarded-host'] ?? rawHeaders.host ?? url.host,
      protocol: rawHeaders['x-forwarded-proto'] ?? 'http',
      clientAddress:
        rawHeaders['x-real-ip'] ?? rawHeaders['ali-cdn-real-ip'] ??
        rawHeaders['x-forwarded-for']?.split(',')[0] ?? '127.0.0.1',
      traceId: rawHeaders['eagleeye-traceid'] ?? '(none)',
    },
    headers,
  };
}

export type Data = Awaited<ReturnType<typeof data>>;

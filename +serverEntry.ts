import server from 'vike:server';

// Vike uses this wrapper only in production. EFC owns the HTTP listener.
export default {
  async fetch(request: Request) {
    const response = await server.fetch(request);
    // Forward the stream without buffering it, even when the original headers are immutable.
    const result = new Response(response.body, response);
    result.headers.set('X-Vike-Server-Entry', '+serverEntry.ts');
    return result;
  },
};

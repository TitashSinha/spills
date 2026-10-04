import photos from '@/data/photos.json';
import reserve from '@/data/reserve-photos.json';
import { createFixtureProvider } from '@/lib/photo-provider';
import { createJevSearch, validateSearchRequest } from '@/lib/jev-search';
import { createJevTransport } from '@/lib/jev-transport';
import { acceptSearchOrigin } from '@/lib/search-origin';

export const runtime = 'nodejs';
const provider = createFixtureProvider([...photos, ...reserve]);
let configuredKey: string | undefined;
let search = createJevSearch(provider);
export async function POST(request: Request) {
  const headers = { 'Cache-Control': 'no-store' };
  // Same-origin JSON prevents cross-site forms from spending the account quota.
  if (!acceptSearchOrigin(request)) return Response.json({ error: 'Invalid origin' }, { status: 403, headers });
  if (!request.headers.get('content-type')?.startsWith('application/json')) return Response.json({ error: 'Expected JSON' }, { status: 415, headers });
  try {
    const reader = request.body?.getReader();
    if (!reader) throw new Error('Missing body');
    let size = 0; const chunks: Uint8Array[] = [];
    try {
      while (true) {
        const { value, done } = await reader.read(); if (done) break;
        size += value.byteLength;
        if (size > 16_384) { await reader.cancel(); return Response.json({ error: 'Request too large' }, { status: 413, headers }); }
        chunks.push(value);
      }
    } finally { reader.releaseLock(); }
    const body = validateSearchRequest(JSON.parse(Buffer.concat(chunks).toString('utf8')), provider);
    const key = process.env.TYPESAFE_API_KEY;
    if (key !== configuredKey) { configuredKey = key; search = createJevSearch(provider, key ? createJevTransport(key) : undefined); }
    return Response.json(await search(body, request.signal), { headers });
  } catch {
    return Response.json({ error: 'Invalid or cancelled search request' }, { status: 400, headers });
  }
}

import type { PhotoProvider, PhotoRequest, ReadyPhoto } from './photo-provider';

export async function retrieveTextPhotos(provider: PhotoProvider, request: PhotoRequest, fetcher: typeof fetch = fetch): Promise<ReadyPhoto[]> {
  const fallback = () => provider.search(request);
  request.signal?.throwIfAborted();
  if (typeof request.query !== 'string' || (request.query.match(/[\p{L}\p{N}]+/gu) ?? []).length < 2) return fallback();
  try {
    const signal = request.signal ? AbortSignal.any([request.signal, AbortSignal.timeout(3000)]) : AbortSignal.timeout(3000);
    const response = await fetcher('/api/search', { method: 'POST', headers: { 'Content-Type': 'application/json' }, signal,
      body: JSON.stringify({ query: request.query, admittedIds: request.admittedIds, excludedIds: request.excludedIds ?? [], purpose: request.purpose ?? 'eligible' }),
    });
    request.signal?.throwIfAborted();
    if (!response.ok) return fallback();
    const result = await response.json();
    request.signal?.throwIfAborted();
    const candidates = provider.search({ ...request, query: '' }), byId = new Map(candidates.map(p => [p.id, p]));
    if (result?.mode !== 'jev' || !Array.isArray(result.ids) || result.ids.length > 72 || new Set(result.ids).size !== result.ids.length || result.ids.some((id: unknown) => typeof id !== 'string' || !byId.has(id))) return fallback();
    return result.ids.map((id: string) => byId.get(id)!).slice(0, request.limit ?? 72);
  } catch { request.signal?.throwIfAborted(); return fallback(); }
}

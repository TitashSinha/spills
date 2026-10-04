import { normalizeQuery } from './search';
import { COLOUR_NAMES } from './colours';
import type { PhotoProvider, ReadyPhoto } from './photo-provider';

export type JevRequest = { query: string; admittedIds: string[]; excludedIds: string[]; purpose: 'eligible' | 'spill' };
export type JevDecision = { model: string; usage: { input_tokens: number; output_tokens: number }; answers: Record<string, { score: number; confidence: number }> };
export type JevTransport = (query: string, candidates: ReadyPhoto[], signal: AbortSignal) => Promise<JevDecision>;
export type SearchDecision = { ids: string[]; mode: 'jev' | 'fallback'; reason: string; latencyMs: number; model?: string; usage?: JevDecision['usage'] };

export function validateSearchRequest(body: unknown, provider: PhotoProvider): JevRequest {
  if (!body || typeof body !== 'object') throw new Error('Invalid search request');
  const value = body as Record<string, unknown>;
  if (typeof value.query !== 'string' || value.query.length > 120 || (value.purpose !== 'eligible' && value.purpose !== 'spill')) throw new Error('Invalid search request');
  const ids = (field: unknown): string[] => {
    if (!Array.isArray(field) || field.length > 72 || field.some(id => typeof id !== 'string' || !provider.get(id))) throw new Error('Invalid photo IDs');
    return [...new Set(field)].sort();
  };
  return { query: normalizeQuery(value.query), admittedIds: ids(value.admittedIds), excludedIds: ids(value.excludedIds), purpose: value.purpose };
}

export function createJevSearch(provider: PhotoProvider, transport?: JevTransport) {
  const cache = new Map<string, { expires: number; value: SearchDecision }>();
  let windowStart = Date.now(), calls = 0, active = 0;
  return async (raw: JevRequest, signal?: AbortSignal): Promise<SearchDecision> => {
    signal?.throwIfAborted();
    const request = validateSearchRequest(raw, provider), started = Date.now();
    const fallback = (reason: string): SearchDecision => ({ ids: provider.search(request).map(p => p.id), mode: 'fallback', reason, latencyMs: Date.now() - started });
    // Prefix and named-colour search is immediate, deterministic and inexpensive.
    if ((request.query.match(/[\p{L}\p{N}]+/gu) ?? []).length < 2) return fallback('prefix');
    if (!transport) return fallback('unconfigured');
    const key = JSON.stringify(request), cached = cache.get(key);
    if (cached && cached.expires > started) return { ...cached.value, ids: [...cached.value.ids], reason: 'cached', latencyMs: 0 };
    if (cached) cache.delete(key);
    if (started - windowStart >= 60_000) { windowStart = started; calls = 0; }
    if (calls >= 30 || active >= 2) return fallback('rate-limit');
    const colourAliases: Record<string, string> = { gray: 'grey', turquoise: 'cyan', teal: 'cyan', violet: 'purple' };
    const colourQuery = (request.query.match(/[\p{L}\p{N}]+/gu) ?? []).map(token => colourAliases[token] ?? token).filter(token => (COLOUR_NAMES as readonly string[]).includes(token)).join(' ');
    const candidates = provider.search({ ...request, query: colourQuery });
    if (!candidates.length) return fallback('empty');
    calls++; active++;
    const controller = new AbortController();
    const abort = () => controller.abort(signal?.reason);
    signal?.addEventListener('abort', abort, { once: true });
    let timedOut = false;
    const timer = setTimeout(() => { timedOut = true; controller.abort(); }, 2000);
    let abortListener: (() => void) | undefined;
    try {
      const cancelled = new Promise<never>((_resolve, reject) => {
        abortListener = () => reject(new DOMException('Search cancelled', 'AbortError'));
        controller.signal.addEventListener('abort', abortListener, { once: true });
        if (controller.signal.aborted) abortListener();
      });
      const decision = await Promise.race([transport(request.query, candidates, controller.signal), cancelled]);
      signal?.throwIfAborted();
      const ids = new Set(candidates.map(p => p.id));
      if (!decision || decision.model !== 'jev-1.13.0' || !decision.answers || Object.keys(decision.answers).length !== ids.size || Object.keys(decision.answers).some(id => !ids.has(id))) return fallback('invalid');
      const scores = Object.entries(decision.answers);
      if (scores.some(([, a]) => !a || !Number.isFinite(a.score) || a.score < 0 || a.score > 2 || !Number.isFinite(a.confidence) || a.confidence < 0 || a.confidence > 1)) return fallback('invalid');
      // Preserve baseline matches. Only confidently relevant candidate IDs may expand it.
      const baseline = provider.search(request).map(p => p.id);
      const relevant = scores.filter(([, a]) => a.confidence >= 0.75 && a.score >= 1.5).sort((a, b) => b[1].score - a[1].score || a[0].localeCompare(b[0])).map(([id]) => id);
      if (!relevant.length) return fallback('low-confidence');
      const result: SearchDecision = { ids: [...new Set([...baseline, ...relevant])], mode: 'jev', reason: 'scored', latencyMs: Date.now() - started, model: decision.model };
      if (decision.usage && [decision.usage.input_tokens, decision.usage.output_tokens].every(n => Number.isInteger(n) && n >= 0)) result.usage = decision.usage;
      cache.set(key, { expires: Date.now() + 300_000, value: result });
      if (cache.size > 100) cache.delete(cache.keys().next().value!);
      return { ...result, ids: [...result.ids] };
    } catch {
      signal?.throwIfAborted();
      return fallback(timedOut ? 'timeout' : 'unavailable');
    } finally {
      clearTimeout(timer); signal?.removeEventListener('abort', abort);
      if (abortListener) controller.signal.removeEventListener('abort', abortListener);
      active--;
    }
  };
}

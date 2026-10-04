import { afterEach, expect, it, vi } from 'vitest';
import { createJevSearch, validateSearchRequest, type JevDecision } from './jev-search';
import { createFixtureProvider, type ReadyPhoto } from './photo-provider';

const photo = (id: string, pool = 'initial'): ReadyPhoto => ({ id, pool, title: 'Ocean', tags: ['ocean'], colours: { blue: 1 }, src: `/${id}`, width: 640, height: 480, source: id, creator: 'Author', license: 'CC0', licenseUrl: '', verifiedAt: '', fingerprint: id });
const provider = createFixtureProvider([photo('a'), photo('b', 'reserve')]);
const request = { query: 'blue ocean', admittedIds: [], excludedIds: [], purpose: 'eligible' as const };
const answer = (ids = ['a']): JevDecision => ({ model: 'jev-1.13.0', usage: { input_tokens: 100, output_tokens: 10 }, answers: Object.fromEntries(ids.map(id => [id, { score: 2, confidence: 0.9 }])) });
afterEach(() => vi.useRealTimers());

it('validates query, shape, purpose and bounded known IDs', () => {
  expect(validateSearchRequest(request, provider)).toEqual(request);
  for (const body of [null, {}, { ...request, query: 'x'.repeat(121) }, { ...request, admittedIds: ['unknown'] }, { ...request, excludedIds: 'a' }, { ...request, purpose: 'remote' }, { ...request, admittedIds: Array(73).fill('a') }]) expect(() => validateSearchRequest(body, provider)).toThrow();
});
it('retains prefix matching and provides immediate fallback when unconfigured', async () => {
  const search = createJevSearch(provider);
  expect(await search(request)).toMatchObject({ ids: ['a'], mode: 'fallback', reason: 'unconfigured' });
  const transport = vi.fn(async () => answer());
  expect(await createJevSearch(provider, transport)({ ...request, query: 'bl' })).toMatchObject({ ids: ['a'], reason: 'prefix' });
  expect(transport).not.toHaveBeenCalled();
});
it('scores only permitted records and caches by eligibility context', async () => {
  let calls = 0;
  const search = createJevSearch(provider, async (_query, candidates) => { calls++; return answer(candidates.map(p => p.id)); });
  expect(await search(request)).toMatchObject({ ids: ['a'], mode: 'jev', model: 'jev-1.13.0' });
  await search(request); expect(calls).toBe(1);
  expect((await search({ ...request, purpose: 'spill' })).ids).toEqual(['a', 'b']);
  expect((await search({ ...request, admittedIds: ['b'], excludedIds: ['a'] })).ids).toEqual(['b']);
  expect(calls).toBe(3);
});
it('preserves explicit measured colour requirements when Jev expands a query', async () => {
  const all = [photo('a'), { ...photo('red'), colours: { red: 1 } }];
  const search = createJevSearch(createFixtureProvider(all), async (_query, candidates) => answer(candidates.map(p => p.id)));
  expect((await search(request)).ids).toEqual(['a']);
});
it('rejects unknown, malformed, incomplete and low confidence decisions', async () => {
  for (const result of [answer(['b']), { ...answer(), model: 'unexpected-model' }, { ...answer(), answers: {} }, { ...answer(), answers: { a: { score: 9, confidence: 0.9 } } }, { ...answer(), answers: { a: { score: 2, confidence: 0.1 } } }]) {
    expect(await createJevSearch(provider, async () => result)(request)).toMatchObject({ ids: ['a'], mode: 'fallback' });
  }
  expect(await createJevSearch(provider, async () => { throw new Error('private details'); })(request)).toMatchObject({ ids: ['a'], reason: 'unavailable' });
});
it('bounds successful cached contexts to 100 entries', async () => {
  vi.useFakeTimers(); let calls = 0;
  const search = createJevSearch(provider, async () => { calls++; return answer(); });
  for (let i = 0; i < 101; i++) { if (i % 25 === 0) vi.advanceTimersByTime(60_000); await search({ ...request, query: `scene ocean ${i}` }); }
  await search({ ...request, query: 'scene ocean 100' }); expect(calls).toBe(101);
  await search({ ...request, query: 'scene ocean 0' }); expect(calls).toBe(102);
});
it('expires cached decisions after five minutes', async () => {
  vi.useFakeTimers(); let calls = 0;
  const search = createJevSearch(provider, async () => { calls++; return answer(); });
  await search(request); vi.advanceTimersByTime(300_001); await search(request);
  expect(calls).toBe(2);
});
it('limits remote requests without sacrificing deterministic fallback', async () => {
  const search = createJevSearch(provider, async () => answer());
  for (let i = 0; i < 30; i++) await search({ ...request, query: `ocean scene ${i}` });
  expect(await search({ ...request, query: 'ocean scene last' })).toMatchObject({ mode: 'fallback', reason: 'rate-limit' });
});
it('enforces a two second deadline even if transport ignores cancellation', async () => {
  vi.useFakeTimers(); let signal: AbortSignal | undefined;
  const search = createJevSearch(provider, async (_query, _photos, s) => { signal = s; return new Promise(() => {}); });
  const pending = search(request);
  await vi.advanceTimersByTimeAsync(2000);
  expect(await pending).toMatchObject({ ids: ['a'], reason: 'timeout' });
  expect(signal?.aborted).toBe(true);
});
it('propagates cancellation and never caches an aborted call', async () => {
  const controller = new AbortController();
  const search = createJevSearch(provider, async () => new Promise(() => {}));
  const pending = search(request, controller.signal);
  controller.abort();
  await expect(pending).rejects.toMatchObject({ name: 'AbortError' });
});

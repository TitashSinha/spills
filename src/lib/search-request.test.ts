import { afterEach, expect, it, vi } from 'vitest';
import { SearchRequests } from './search-request';
afterEach(() => vi.useRealTimers());
it('debounces for 250 ms and ignores replaced responses even when transport ignores abort', async () => {
  vi.useFakeTimers();
  const pending: { resolve: (ids: string[]) => void; signal: AbortSignal }[] = [];
  const results: string[][] = [];
  const requests = new SearchRequests<string[], string>(async (_input, signal) => new Promise(resolve => pending.push({ resolve, signal })));
  requests.schedule('first', ids => results.push(ids));
  await vi.advanceTimersByTimeAsync(249); expect(pending).toHaveLength(0);
  await vi.advanceTimersByTimeAsync(1); expect(pending).toHaveLength(1);
  requests.schedule('second', ids => results.push(ids));
  expect(pending[0].signal.aborted).toBe(true);
  pending[0].resolve(['stale']); await Promise.resolve(); expect(results).toEqual([]);
  await vi.advanceTimersByTimeAsync(250); pending[1].resolve(['current']);
  await vi.advanceTimersByTimeAsync(0); expect(results).toEqual([['current']]);
  requests.cancel();
});
it('cancels pending work without changing fallback results', async () => {
  vi.useFakeTimers(); let called = false;
  const requests = new SearchRequests<string[], string>(async () => { called = true; throw new Error(); });
  requests.schedule('query', () => { throw new Error('must not apply'); });
  requests.cancel(); await vi.advanceTimersByTimeAsync(300); expect(called).toBe(false);
  requests.schedule('query', () => { throw new Error('must not apply'); });
  await vi.advanceTimersByTimeAsync(300); expect(called).toBe(true);
});

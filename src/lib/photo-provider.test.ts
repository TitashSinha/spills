import { expect, it } from 'vitest';
import { createFixtureProvider, type ReadyPhoto } from './photo-provider';
import { createBatch, planSpill } from './photo-batches';
import { createImageMatcher } from './image-features';

const photo = (id: string, pool = 'initial'): ReadyPhoto => ({ id, pool, title: `Ocean ${id}`, tags: ['ocean'], colours: { blue: 1 }, src: `/photos/${id}.jpg`, width: 640, height: 480, source: `https://example.com/${id}`, creator: 'Photographer', license: 'CC0', licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/', verifiedAt: '2026-10-04', fingerprint: id });

it('uses identical visual candidates for provider and spills while preserving admission', () => {
  const all = [photo('a'), photo('b'), photo('c', 'reserve'), { ...photo('d', 'reserve'), tags: ['architecture'], colours: { red: 1 } }];
  const matcher = createImageMatcher({ dimensions: 2, entries: all.map((p, i) => ({ id: p.id, fingerprint: p.fingerprint, vector: i === 3 ? [0, 1] : [1, 0] })) });
  const provider = createFixtureProvider(all, matcher);
  const query = { imageId: 'a' };
  expect(provider.search({ query, admittedIds: [] }).map(p => p.id)).toEqual(['b']);
  expect(provider.search({ query, admittedIds: [], purpose: 'spill' }).map(p => p.id)).toEqual(['b', 'c']);
  const batch = createBatch(all, 1);
  const plan = planSpill(all, batch, query, [], ['b'], 1, matcher)!;
  expect(plan.ids).toEqual(['c']);
  expect(batch.admittedIds).toEqual([]);
  expect(provider.search({ query, admittedIds: plan.batch.admittedIds }).map(p => p.id)).toEqual(['b', 'c']);
});

it('preserves ready provenance, deduplicates, isolates reserve and bounds candidates', async () => {
  const initial = photo('a'), reserve = photo('b', 'reserve');
  const provider = createFixtureProvider([initial, { ...initial }, reserve]);
  const request = { query: { imageId: 'a' }, admittedIds: [] };
  expect(provider.get('a')).toEqual(initial);
  expect(provider.search(request)).toEqual([]);
  expect(await provider.retrieve({ ...request, purpose: 'spill' })).toEqual([reserve]);
  expect(provider.search({ ...request, admittedIds: ['b'] })).toEqual([reserve]);
  expect(provider.search({ ...request, purpose: 'spill', excludedIds: ['b'] })).toEqual([]);
  expect(provider.search({ ...request, purpose: 'spill', excludedIds: ['a'] })).toEqual([]);
  expect(provider.get('a')).toEqual(initial);
  expect(provider.search({ ...request, query: { imageId: 'missing' } })).toEqual([]);
  expect(provider.search({ query: '', admittedIds: ['b'], limit: 0 })).toEqual([]);
  const large = createFixtureProvider(Array.from({ length: 90 }, (_, i) => photo(String(i))));
  expect(large.search({ query: '', admittedIds: [], limit: 999 })).toHaveLength(72);
});

it('rejects cancellation before retrieval and across the async boundary', async () => {
  const provider = createFixtureProvider([photo('a')]);
  const controller = new AbortController();
  const pending = provider.retrieve({ query: '', admittedIds: [], signal: controller.signal });
  controller.abort();
  await expect(pending).rejects.toMatchObject({ name: 'AbortError' });
  expect(() => provider.search({ query: '', admittedIds: [], signal: controller.signal })).toThrow();
});

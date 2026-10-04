import { expect, it } from 'vitest';
import { createFixtureProvider, type ReadyPhoto } from './photo-provider';

const photo = (id: string, pool = 'initial'): ReadyPhoto => ({ id, pool, title: `Ocean ${id}`, tags: ['ocean'], colours: { blue: 1 }, src: `/photos/${id}.jpg`, width: 640, height: 480, source: `https://example.com/${id}`, creator: 'Photographer', license: 'CC0', licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/', verifiedAt: '2026-10-04', fingerprint: id });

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

import { expect, it } from 'vitest';
import { retrieveTextPhotos } from './text-retrieval';
import { createFixtureProvider, type ReadyPhoto } from './photo-provider';
const photo = (id: string, pool = 'initial'): ReadyPhoto => ({ id, pool, title: 'Ocean', tags: ['ocean'], colours: {}, src: `/${id}`, width: 1, height: 1, source: id, creator: '', license: 'CC0', licenseUrl: '', verifiedAt: '', fingerprint: id });
const provider = createFixtureProvider([photo('a'), photo('b', 'reserve')]);
const request = { query: 'coastal scene', admittedIds: [] };
const respond = (ids: unknown, mode = 'jev') => async () => Response.json({ ids, mode });
it('resolves Jev IDs only within the permitted pool', async () => {
  expect((await retrieveTextPhotos(provider, request, respond(['a']))).map(p => p.id)).toEqual(['a']);
  for (const ids of [['b'], ['unknown'], ['a', 'a'], 'a']) expect(await retrieveTextPhotos(provider, request, respond(ids))).toEqual([]);
  expect((await retrieveTextPhotos(provider, { ...request, purpose: 'spill' }, respond(['b']))).map(p => p.id)).toEqual(['b']);
});
it('keeps deterministic results on unavailable or invalid transport', async () => {
  const baseline = { ...request, query: 'ocean' };
  expect(await retrieveTextPhotos(provider, baseline, async () => { throw new Error(); })).toEqual([provider.get('a')]);
  expect(await retrieveTextPhotos(provider, request, async () => { throw new Error(); })).toEqual([]);
  expect(await retrieveTextPhotos(provider, request, respond(['a'], 'fallback'))).toEqual([]);
});
it('rejects a cancelled response even when fetch ignores the signal', async () => {
  const controller = new AbortController();
  await expect(retrieveTextPhotos(provider, { ...request, signal: controller.signal }, async () => { controller.abort(); return Response.json({ ids: ['a'], mode: 'jev' }); })).rejects.toMatchObject({ name: 'AbortError' });
});

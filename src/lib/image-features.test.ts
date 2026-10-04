import { describe, expect, it } from 'vitest';
import { createImageMatcher } from './image-features';

const photo = (id: string, fingerprint = id) => ({ id, fingerprint, title: id, tags: [], colours: {} });
const features = { dimensions: 2, entries: [{ id: 'a', fingerprint: 'a', vector: [1, 0] }, { id: 'b', fingerprint: 'b', vector: [0.8, 0.6] }, { id: 'c', fingerprint: 'c', vector: [0, 1] }] };
describe('image features', () => {
  it('ranks visually similar candidates and excludes the source', () => {
    const all = [photo('a'), photo('c'), photo('b')];
    expect(createImageMatcher(features)(all, { imageId: 'a' }, all).map(p => p.id)).toEqual(['b']);
  });
  it('retains deterministic text filtering', () => {
    const all = [photo('alpha'), photo('beta')];
    expect(createImageMatcher(features)(all, 'al', all).map(p => p.id)).toEqual(['alpha']);
  });
  it('falls back if source bytes or vector are invalid', () => {
    const all = [{ ...photo('a', 'changed'), tags: ['ocean'] }, { ...photo('b'), tags: ['ocean'] }];
    expect(createImageMatcher(features)(all, { imageId: 'a' }, all).map(p => p.id)).toEqual(['b']);
    expect(createImageMatcher({ dimensions: 2, entries: [{ id: 'a', fingerprint: 'changed', vector: [NaN, 0] }] })(all, { imageId: 'a' }, all)).toEqual([all[1]]);
  });
  it('rejects invalid candidate vectors and never invents records', () => {
    const all = [photo('a'), photo('b', 'changed'), photo('c')];
    expect(createImageMatcher(features)(all, { imageId: 'a' }, all)).toEqual([]);
  });
  it('balances semantic similarity with measured colour and shared subjects', () => {
    const all = [photo('a'), { ...photo('b'), tags: ['forest'], colours: { green: 1 } }, { ...photo('c'), tags: ['forest'], colours: { green: 1 } }];
    all[0] = { ...all[0], tags: ['forest'], colours: { green: 1 } };
    expect(createImageMatcher(features)(all, { imageId: 'a' }, all).map(p => p.id)).toEqual(['b', 'c']);
  });
  it('bounds image matches to the best 24 records', () => {
    const all = Array.from({ length: 35 }, (_, i) => photo(String(i)));
    const matcher = createImageMatcher({ dimensions: 2, entries: all.map(p => ({ id: p.id, fingerprint: p.fingerprint, vector: [1, 0] })) });
    expect(matcher(all, { imageId: '0' }, all)).toHaveLength(24);
  });
});

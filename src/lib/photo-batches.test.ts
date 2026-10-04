import { describe, expect, it } from 'vitest';
import { createBatch, eligiblePhotos, planSpill, dedupeCatalogue, batchSearchPhotos } from './photo-batches';

const photo = (id: string, pool = 'initial', colour = 'blue') => ({ id, pool, title: 'Ocean nature', tags: ['ocean'], src: `/${id}.jpg`, source: `https://source/${id}`, fingerprint: id, width: 640, height: 400, colours: { [colour]: 0.6 } });
const initial = Array.from({ length: 8 }, (_, i) => photo(`i${i}`));
const reserve = Array.from({ length: 6 }, (_, i) => photo(`r${i}`, 'reserve'));
const catalogue = [...initial, ...reserve];

describe('photo batches', () => {
  it('renders a committed semantic batch independently of another API decision', () => {
    const batch = { ...createBatch(initial, 2), admittedIds: ['r0'], queryBatch: { query: JSON.stringify({ text: 'calm blue coast' }), ids: ['r0', 'i0', 'r1'] } };
    expect(batchSearchPhotos([], batch, 'calm blue coast', catalogue, ['i0']).map(p => p.id)).toEqual(['r0']);
    expect(batchSearchPhotos([initial[1]], batch, 'blue', catalogue, [])).toEqual([initial[1]]);
  });
  it('deduplicates initial/reserve by ID, source, and fingerprint', () => {
    const duplicate = { ...reserve[0], source: initial[0].source };
    expect(dedupeCatalogue([...initial, initial[0], duplicate, { ...reserve[1], fingerprint: initial[1].fingerprint }])).toEqual(initial);
  });
  it('isolates reserve from initial display and direct search until successful admission', () => {
    const batch = createBatch(initial, 12);
    expect(batch.baselineIds.every(id => id.startsWith('i'))).toBe(true);
    expect(eligiblePhotos(catalogue, batch.admittedIds)).toEqual(initial);
    const plan = planSpill(catalogue, batch, 'blue ocean', [], batch.baselineIds, 4)!;
    expect(plan.ids.every(id => id.startsWith('r'))).toBe(true);
    expect(plan.batch.admittedIds.sort()).toEqual([...plan.ids].sort());
    expect(eligiblePhotos(catalogue, plan.batch.admittedIds)).toHaveLength(12);
    expect(batch.admittedIds).toEqual([]);
  });
  it('keeps query relevance, excludes kept IDs, respects caps, and prefers unseen alternatives', () => {
    const batch = createBatch(initial, 2);
    const mixed = [...catalogue, photo('red', 'reserve', 'red')];
    const plan = planSpill(mixed, batch, 'blue ocean', ['r0', 'i0'], batch.baselineIds, 3)!;
    expect(plan.ids).toHaveLength(3);
    expect(plan.ids.every(id => id.startsWith('r') && id !== 'r0')).toBe(true);
    expect(new Set(plan.ids).size).toBe(3);
    expect(planSpill(mixed, batch, 'zzzz', [], batch.baselineIds, 3)).toBeNull();
    expect(planSpill(mixed, batch, '', [], batch.baselineIds, 0)).toBeNull();
  });
  it('handles exhausted alternatives by reflowing unique matches deterministically', () => {
    const batch = createBatch(initial, 8);
    const plan = planSpill(initial, batch, 'blue', [], batch.baselineIds, 20)!;
    expect(plan.status).toBe('exhausted');
    expect(new Set(plan.ids).size).toBe(8);
    expect(plan.batch.seed).not.toBe(batch.seed);
    expect(planSpill(initial, batch, 'blue', [], batch.baselineIds, 20)).toEqual(plan);
  });
  it('stores an unfiltered admitted baseline independently of the query batch', () => {
    const mixed = [...initial, ...reserve, photo('green', 'initial', 'green')];
    const batch = createBatch(mixed.filter(p => p.pool === 'initial'), 20);
    const plan = planSpill(mixed, batch, 'blue', [], batch.baselineIds, 4)!;
    expect(plan.batch.queryBatch).toEqual({ query: JSON.stringify({ text: 'blue' }), ids: plan.ids });
    expect(plan.batch.baselineIds).toContain('green');
    expect(plan.batch.baselineIds.every(id => !id.startsWith('r') || plan.batch.admittedIds.includes(id))).toBe(true);
  });
  it('bounds recent state across repeated spills without mutating previous batches', () => {
    const large = Array.from({ length: 200 }, (_, i) => photo(String(i), i < 50 ? 'initial' : 'reserve'));
    let batch = createBatch(large.filter(p => p.pool === 'initial'), 12);
    for (let i = 0; i < 8; i++) batch = planSpill(large, batch, '', [], batch.baselineIds, 48)!.batch;
    expect(batch.recentIds.length).toBeLessThanOrEqual(144);
    expect(new Set(batch.recentIds).size).toBe(batch.recentIds.length);
    expect(batch.admittedIds.length).toBeGreaterThan(48);
  });
});

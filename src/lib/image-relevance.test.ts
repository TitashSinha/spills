import { expect, it } from 'vitest';
import { writeFile } from 'node:fs/promises';
import initial from '../data/photos.json';
import reserve from '../data/reserve-photos.json';
import features from '../data/image-features.json';
import labels from '../data/relevance-labels.json';
import holdout from '../data/relevance-holdout.json';
import { filterQueryPhotos } from './search';
import { createImageMatcher } from './image-features';

it('validates feature provenance and improves the frozen small visual benchmark', async () => {
  const all = [...initial, ...reserve], matcher = createImageMatcher(features);
  expect(features.entries).toHaveLength(72); expect(features.dimensions).toBe(512);
  expect(new Set(features.entries.map(entry => entry.id)).size).toBe(72);
  for (const photo of all) {
    const entry = features.entries.find(entry => entry.id === photo.id)!;
    expect(entry.fingerprint).toBe(photo.fingerprint);
    expect(entry.vector.length).toBe(512); expect(entry.vector.every(Number.isFinite)).toBe(true);
    expect(Math.hypot(...entry.vector)).toBeCloseTo(1, 5);
  }
  const cases = [...labels.cases.map(item => ({ ...item, set: 'development' })), ...holdout.cases.map(item => ({ ...item, set: 'holdout' }))].flatMap(item => ['eligible', 'spill'].map(pool => {
    const candidates = pool === 'eligible' ? initial : all;
    const baseline = filterQueryPhotos(candidates, { imageId: item.sourceId }, all).slice(0, 5).map(p => p.id);
    const visual = matcher(candidates, { imageId: item.sourceId }, all).slice(0, 5).map(p => p.id);
    const source = features.entries.find(entry => entry.id === item.sourceId)!;
    const standalone = candidates.filter(photo => photo.id !== item.sourceId).map(photo => {
      const entry = features.entries.find(entry => entry.id === photo.id)!;
      return { id: photo.id, cosine: entry.vector.reduce((sum, value, i) => sum + value * source.vector[i], 0) };
    }).filter(photo => photo.cosine >= 0.7).sort((a, b) => b.cosine - a.cosine || a.id.localeCompare(b.id)).slice(0, 5).map(photo => photo.id);
    const precision = (ids: string[]) => ids.filter(id => item.relevantIds.includes(id)).length / 5;
    return { ...item, pool, baseline, visual, standalone, standalonePrecisionAt5: precision(standalone), baselinePrecisionAt5: precision(baseline), visualPrecisionAt5: precision(visual) };
  }));
  const average = (field: 'baselinePrecisionAt5' | 'visualPrecisionAt5') => cases.reduce((sum, item) => sum + item[field], 0) / cases.length;
  const holdoutMean = (field: 'baselinePrecisionAt5' | 'visualPrecisionAt5') => cases.filter(item => item.set === 'holdout').reduce((sum, item) => sum + item[field], 0) / 8;
  const rejectedStandaloneClipPrecisionAt5 = cases.filter(item => item.set === 'development').reduce((sum, item) => sum + item.standalonePrecisionAt5, 0) / 16;
  const result = { method: labels.method, holdoutMethod: holdout.method, weights: { clip: 0.6, colour: 0.25, sharedTag: 0.15 }, threshold: 0.5, baseline: 'C4 matching in existing manifest order; no baseline similarity ranking', denominator: 'Fixed five slots; missing results count as non-relevant. Both initial-only and spill pools, eight development and four holdout source cases.', rejectedStandaloneClipPrecisionAt5, baselinePrecisionAt5: average('baselinePrecisionAt5'), visualPrecisionAt5: average('visualPrecisionAt5'), holdoutBaselinePrecisionAt5: holdoutMean('baselinePrecisionAt5'), holdoutVisualPrecisionAt5: holdoutMean('visualPrecisionAt5'), cases };
  console.log(JSON.stringify({ ...result, cases: undefined }, null, 2));
  expect(result.visualPrecisionAt5).toBeGreaterThan(result.baselinePrecisionAt5);
  expect(result.holdoutVisualPrecisionAt5).toBeGreaterThan(result.holdoutBaselinePrecisionAt5);
  await writeFile('design/c5-relevance.json', JSON.stringify(result, null, 2) + '\n');
});

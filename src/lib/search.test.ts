import { describe, expect, it } from 'vitest';
import { filterPhotos, resultSeed } from './search';

const photos = [
  { id: 'bird', title: 'Kingfisher', tags: ['birds'], colours: { blue: 0.2, red: 0.01 } },
  { id: 'sea', title: 'Coast', tags: ['ocean'], colours: { blue: 0.5 } },
  { id: 'flower', title: 'Blue flower label', tags: ['flowers'], colours: { blue: 0.01, red: 0.3 } },
];

describe('fixture search', () => {
  it('restores everything for empty input and handles normalized prefixes', () => {
    expect(filterPhotos(photos, '   ')).toEqual(photos);
    expect(filterPhotos(photos, '  BIR  ').map(p => p.id)).toEqual(['bird']);
    expect(filterPhotos(photos, 'flowers').map(p => p.id)).toEqual(['flower']);
  });
  it('uses actual blue coverage rather than a blue title', () => {
    expect(filterPhotos(photos, 'blue').map(p => p.id)).toEqual(['bird', 'sea']);
    expect(filterPhotos(photos, 'BLUE BIRD').map(p => p.id)).toEqual(['bird']);
    expect(filterPhotos(photos, 'zzzz')).toEqual([]);
  });
  it('matches partial colour words without requiring completion', () => {
    expect(filterPhotos(photos, 'bl').map(p => p.id)).toContain('sea');
  });
  it('keeps layout seed stable for the same result set', () => {
    expect(resultSeed(['bird', 'sea'], 12)).toBe(resultSeed(['sea', 'bird'], 12));
    expect(resultSeed(['bird'], 12)).not.toBe(resultSeed(['bird', 'sea'], 12));
  });
});

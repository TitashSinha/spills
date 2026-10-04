import { expect, it } from 'vitest';
import initial from '../data/photos.json';
import reserve from '../data/reserve-photos.json';
import { dedupeCatalogue, eligiblePhotos } from './photo-batches';
import { filterPhotos } from './search';
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import sharp from 'sharp';

it('keeps separately verified, colour-measured, unique initial and reserve fixtures', async () => {
  const all = [...initial, ...reserve];
  expect(initial).toHaveLength(48); expect(reserve).toHaveLength(24);
  expect(initial.every(p => p.pool === 'initial')).toBe(true);
  expect(reserve.every(p => p.pool === 'reserve')).toBe(true);
  expect(dedupeCatalogue(all)).toHaveLength(72);
  for (const photo of all) {
    expect(photo.license).toBe('CC0');
    expect(photo.licenseUrl).toContain('creativecommons.org/publicdomain/zero/1.0');
    expect(photo.source).toMatch(/^https:\/\/commons.wikimedia.org\/wiki\/File:/);
    expect(photo.fingerprint).toMatch(/^[a-f0-9]{64}$/);
    expect(photo.verifiedAt).toMatch(/^2026-\d\d-\d\d$/);
    expect(photo.width).toBeGreaterThan(0); expect(photo.height).toBeGreaterThan(0);
    const bytes = await readFile(new URL(`../../public${photo.src}`, import.meta.url));
    const metadata = await sharp(bytes).metadata();
    expect(createHash('sha256').update(bytes).digest('hex')).toBe(photo.fingerprint);
    const swapped = metadata.orientation && metadata.orientation >= 5 && metadata.orientation <= 8;
    expect(photo.width).toBe(swapped ? metadata.height : metadata.width); expect(photo.height).toBe(swapped ? metadata.width : metadata.height);
    expect(Object.values(photo.colours).reduce((sum, coverage) => sum + coverage, 0)).toBeCloseTo(1, 2);
  }
  expect(filterPhotos(reserve, 'blue').length).toBeGreaterThan(0);
  expect(eligiblePhotos(all, [])).toEqual(initial);
});

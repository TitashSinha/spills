import { describe, expect, it } from 'vitest';
import { createScatter } from './scatter';

const photos = Array.from({ length: 80 }, (_, i) => ({ id: String(i), width: 500, height: i % 2 ? 375 : 650 }));

describe('scatter layout', () => {
  it('preserves a composition for the same seed and viewport', () => {
    expect(createScatter(photos, 1440, 900, 42)).toEqual(createScatter(photos, 1440, 900, 42));
    expect(createScatter(photos, 1440, 900, 42)).not.toEqual(createScatter(photos, 1440, 900, 43));
  });
  it('limits mobile work and never duplicates photograph identities', () => {
    const result = createScatter(photos, 390, 844, 42);
    expect(result.length).toBeLessThanOrEqual(35);
    expect(new Set(result.map(p => p.id)).size).toBe(result.length);
  });
  it('preserves source aspect ratios and bounds rotations and sizes', () => {
    const result = createScatter(photos, 1440, 900, 42);
    expect(result.length).toBeGreaterThan(0);
    for (const p of result) {
      const source = photos.find(s => s.id === p.id)!;
      expect(p.height / p.width).toBeCloseTo(source.height / source.width);
      expect(Math.abs(p.rotation)).toBeLessThanOrEqual(24);
      expect(p.width).toBeGreaterThan(0);
      expect([p.x, p.y, p.width, p.height, p.rotation].every(Number.isFinite)).toBe(true);
    }
  });
  it('handles empty catalogues and unavailable viewport measurements', () => {
    expect(createScatter([], 1440, 900, 1)).toEqual([]);
    expect(createScatter(photos, 0, 0, 1)).toEqual([]);
  });
  it('enlarges sparse matches within base, source and viewport limits', () => {
    const baseWidths = { '0': 180, '1': 180 };
    const result = createScatter(photos.slice(0, 2), 1440, 900, 42, { baseWidths });
    for (const p of result) {
      expect(p.width).toBeGreaterThan(310);
      expect(p.width).toBeLessThanOrEqual(360);
      expect(p.height).toBeLessThanOrEqual(900 * 0.8);
    }
  });
});

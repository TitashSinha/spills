import { describe, expect, it } from 'vitest';
import { createPhotoMotion } from './photo-motion';
import type { Placement } from './scatter';

const viewport = { width: 1440, height: 900 };
const print: Placement = { id: 'ocean', x: 40, y: 250, width: 240, height: 360, rotation: 23, zIndex: 1 };

function bounds(target: { x: number; y: number; rotation: number }, photo: Placement) {
  const radians = target.rotation * Math.PI / 180;
  const halfWidth = (Math.abs(Math.cos(radians)) * photo.width + Math.abs(Math.sin(radians)) * photo.height) / 2;
  const halfHeight = (Math.abs(Math.sin(radians)) * photo.width + Math.abs(Math.cos(radians)) * photo.height) / 2;
  const cx = target.x + photo.width / 2;
  const cy = target.y + photo.height / 2;
  return { left: cx - halfWidth, right: cx + halfWidth, top: cy - halfHeight, bottom: cy + halfHeight };
}

describe('physical photo motion', () => {
  it('is repeatable for an identity and composition seed', () => {
    expect(createPhotoMotion(print, viewport, 42)).toEqual(createPhotoMotion(print, viewport, 42));
    expect(createPhotoMotion(print, viewport, 42)).not.toEqual(createPhotoMotion(print, viewport, 43));
  });

  it('gathers prints from all four edges with varied bounded timings', () => {
    const edges = new Set<string>();
    const durations = new Set<number>();
    for (let i = 0; i < 48; i++) {
      const photo = { ...print, id: String(i) };
      const motion = createPhotoMotion(photo, viewport, 42);
      const b = bounds(motion.enter, photo);
      if (b.right < 0) edges.add('left');
      else if (b.left > viewport.width) edges.add('right');
      else if (b.bottom < 0) edges.add('top');
      else if (b.top > viewport.height) edges.add('bottom');
      else throw new Error('Entrance is still inside the viewport');
      durations.add(motion.settleDuration);
      for (const target of [motion.enter, motion.exit]) {
        expect(Object.values(target).every(Number.isFinite)).toBe(true);
        expect(target.delay).toBeGreaterThanOrEqual(0);
        expect(target.delay).toBeLessThanOrEqual(0.12);
      }
      expect(motion.enter.duration).toBeGreaterThanOrEqual(0.38);
      expect(motion.enter.duration).toBeLessThanOrEqual(0.62);
      expect(motion.exit.duration).toBeGreaterThanOrEqual(0.22);
      expect(motion.exit.duration).toBeLessThanOrEqual(0.36);
      expect(motion.settleDuration).toBeGreaterThanOrEqual(0.4);
      expect(motion.settleDuration).toBeLessThanOrEqual(0.65);
    }
    expect(edges.size).toBe(4);
    expect(durations.size).toBeGreaterThan(20);
  });

  it('clears the nearest edge completely even for rotated oversized portraits', () => {
    const positions = [
      { x: -50, y: 200, edge: 'left' },
      { x: 1250, y: 200, edge: 'right' },
      { x: 600, y: -250, edge: 'top' },
      { x: 600, y: 650, edge: 'bottom' },
    ];
    for (const position of positions) {
      const photo = { ...print, ...position, width: 200, height: 650, rotation: -24 };
      const target = createPhotoMotion(photo, viewport, 1).exit;
      const b = bounds(target, photo);
      if (position.edge === 'left') expect(b.right).toBeLessThan(-20);
      if (position.edge === 'right') expect(b.left).toBeGreaterThan(viewport.width + 20);
      if (position.edge === 'top') expect(b.bottom).toBeLessThan(-20);
      if (position.edge === 'bottom') expect(b.top).toBeGreaterThan(viewport.height + 20);
      expect(Math.abs(target.rotation - photo.rotation)).toBeLessThanOrEqual(12);
    }
  });
});

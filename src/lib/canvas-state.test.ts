import { describe, expect, it } from 'vitest';
import { INITIAL_CANVAS_STATE, composePlacements, fitPlacement, keepPhoto, photoActionPosition, placePhoto, releasePhoto, resetOrdinary, uprightPlacement } from './canvas-state';
import type { Placement } from './scatter';

const a: Placement = { id: 'a', x: 120, y: 160, width: 400, height: 600, rotation: 22, zIndex: 30 };
const b: Placement = { ...a, id: 'b', x: 350, rotation: -10, zIndex: 80 };
const desktop = { width: 1440, height: 900 };
const mobile = { width: 390, height: 844 };

describe('photo arrangements', () => {
  it('places contextual actions within the viewport and clear of the central search', () => {
    for (const viewport of [desktop, mobile, { width: 390, height: 320 }]) {
      for (const y of [20, viewport.height / 2 - 230, viewport.height / 2 + 10]) {
        const position = photoActionPosition({ ...a, x: 20, y, width: 180, height: 240 }, viewport, 98);
        expect(position.left).toBeGreaterThanOrEqual(12);
        expect(position.left + 260).toBeLessThanOrEqual(viewport.width - 12);
        expect(position.top).toBeGreaterThanOrEqual(12);
        expect(position.top + 98).toBeLessThanOrEqual(viewport.height - 12);
        expect(position.top + 98 <= viewport.height / 2 - 31 || position.top >= viewport.height / 2 + (viewport.width < 1000 ? 89 : 31)).toBe(true);
      }
    }
  });
  it('makes portrait/landscape/square viewing prints upright without changing source ratio', () => {
    for (const source of [{ id: 'a', width: 600, height: 900 }, { id: 'a', width: 900, height: 600 }, { id: 'a', width: 100, height: 100 }]) {
      for (const viewport of [desktop, mobile]) {
        const p = uprightPlacement(source, a, viewport);
        expect(p.rotation).toBe(0);
        expect(p.width / p.height).toBeCloseTo(source.width / source.height);
        expect(p.width).toBeLessThanOrEqual(viewport.width < 640 ? 240 : 320);
        expect(p.height).toBeLessThanOrEqual(viewport.width < 640 ? 200 : 240);
        expect(p.width).toBeLessThanOrEqual(source.width);
      }
    }
  });
  it('fits saved prints after resize, preserving ratio and leaving controls reachable', () => {
    const p = fitPlacement({ ...a, x: 1300, y: 850 }, mobile);
    expect(p.width / p.height).toBeCloseTo(a.width / a.height);
    expect(p.x).toBeGreaterThanOrEqual(12);
    expect(p.x + p.width).toBeLessThanOrEqual(378);
    expect(p.y + p.height).toBeLessThanOrEqual(844 - 68);
  });
  it('keeps a placement fixed across query changes and ordinary resets', () => {
    const upright = uprightPlacement({ id: 'a', width: 600, height: 900 }, a, desktop);
    const state = keepPhoto(placePhoto(INITIAL_CANVAS_STATE, upright, false), 'a');
    const composed = composePlacements([b], resetOrdinary(state), desktop);
    const kept = composed.find(p => p.id === 'a')!;
    expect(kept).toMatchObject({ x: upright.x, y: upright.y, width: upright.width, height: upright.height, rotation: 0 });
    expect(kept.zIndex).toBeGreaterThan(composed.find(p => p.id === 'b')!.zIndex);
    expect(INITIAL_CANVAS_STATE.arrangements).toEqual({});
  });
  it('repositioning kept prints retains Keep and fixed dimensions', () => {
    const upright = uprightPlacement({ id: 'a', width: 600, height: 900 }, a, desktop);
    let state = keepPhoto(placePhoto(INITIAL_CANVAS_STATE, upright, false), 'a');
    state = placePhoto(state, { ...upright, x: 200, y: 250 }, false);
    expect(state.arrangements.a).toMatchObject({ kept: true, width: upright.width, height: upright.height, x: 200, y: 250 });
  });
  it('Release returns a photo to the query pool and can remove unrelated photos', () => {
    const state = keepPhoto(placePhoto(INITIAL_CANVAS_STATE, { ...a, rotation: 0 }, false), 'a');
    expect(composePlacements([b], releasePhoto(state, 'a'), desktop).map(p => p.id)).toEqual(['b']);
    expect(composePlacements([a, b], releasePhoto(state, 'a'), desktop).find(p => p.id === 'a')).toEqual(a);
  });
  it('free arrangement preserves size/rotation, rises among ordinary peers, and resets on search', () => {
    const state = placePhoto(INITIAL_CANVAS_STATE, { ...a, x: 20 }, true);
    const composed = composePlacements([a, b], state, desktop);
    expect(composed.find(p => p.id === 'a')).toMatchObject({ x: 20, width: 400, height: 600, rotation: 22 });
    expect(composed.find(p => p.id === 'a')!.zIndex).toBeGreaterThan(b.zIndex);
    expect(state.selectedId).toBeNull();
    expect(resetOrdinary(state).arrangements).toEqual({});
  });
  it('counts kept photos toward mobile capacity and never duplicates their IDs', () => {
    const state = keepPhoto(placePhoto(INITIAL_CANVAS_STATE, { ...a, rotation: 0 }, false), 'a');
    const ordinary = [a, ...Array.from({ length: 35 }, (_, i) => ({ ...b, id: String(i) }))];
    const layout = composePlacements(ordinary, state, mobile);
    expect(layout.length).toBe(28);
    expect(new Set(layout.map(p => p.id)).size).toBe(28);
    expect(layout.filter(p => p.id === 'a')).toHaveLength(1);
    expect(composePlacements(ordinary, state, { width: 0, height: 0 })).toEqual([]);
  });
  it('bounds kept photos so a mobile resize does not silently hide them', () => {
    let state = INITIAL_CANVAS_STATE;
    for (let i = 0; i < 29; i++) state = keepPhoto(placePhoto(state, { ...a, id: String(i), rotation: 0 }, false), String(i));
    expect(Object.values(state.arrangements).filter(p => p.kept)).toHaveLength(28);
  });
  it('fits a single-row search action panel on compact mobile without covering search controls', () => {
    const viewport = { width: 390, height: 320 };
    const position = photoActionPosition({ ...a, x: 300, y: 200 }, viewport, 98);
    expect(position.left + 320).toBeLessThanOrEqual(378);
    expect(position.top).toBeGreaterThanOrEqual(12);
    expect(position.top + 98 <= 129 || position.top >= 249).toBe(true);
  });
});

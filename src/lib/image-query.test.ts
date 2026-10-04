import { describe, expect, it } from 'vitest';
import { filterQueryPhotos, isFiltering, queryKey } from './search';
import { createBatch, planSpill } from './photo-batches';
import { createHistory, recordAction, undoAction } from './canvas-history';
import { INITIAL_CANVAS_STATE, keepPhoto, placePhoto } from './canvas-state';
import { searchDrop } from './search-drop';

const photo = (id: string, tag: string, colours: Record<string, number>, pool = 'initial') => ({ id, title: `${tag} photo 001.jpg`, tags: [tag], colours, pool });
const source = photo('ocean', 'ocean', { blue: 0.8, white: 0.2 });
const beach = photo('beach', 'beach', { blue: 0.75, white: 0.25 });
const red = photo('red', 'architecture', { red: 1 });
const sea = photo('sea', 'ocean', { grey: 1 }, 'reserve');
const all = [source, beach, red, sea];

describe('photo queries', () => {
  it('uses meaningful subjects or colour overlap without matching generic filename words', () => {
    expect(filterQueryPhotos(all, { imageId: source.id }, all).map(p => p.id)).toEqual(['beach', 'sea']);
    expect(filterQueryPhotos([red], { imageId: source.id }, all)).toEqual([]);
    expect(filterQueryPhotos(all, 'blue', all).map(p => p.id)).toEqual(['ocean', 'beach']);
    expect(filterQueryPhotos(all, { imageId: 'missing' }, all)).toEqual([]);
  });
  it('has mode-safe query identities and filters even when the source is not visible', () => {
    expect(queryKey(' BLUE ')).toBe(queryKey('blue'));
    expect(queryKey('image:ocean')).not.toBe(queryKey({ imageId: 'ocean' }));
    expect(isFiltering({ imageId: 'ocean' })).toBe(true);
    expect(isFiltering('!?')).toBe(false);
    expect(filterQueryPhotos([beach], { imageId: 'ocean' }, all)).toEqual([beach]);
  });
  it('spills related reserve without duplicating or replacing a kept source', () => {
    const batch = createBatch(all.filter(p => p.pool === 'initial'), 3);
    const plan = planSpill(all, batch, { imageId: source.id }, [source.id], ['beach'], 28)!;
    expect(plan.ids).toEqual(expect.arrayContaining(['beach', 'sea']));
    expect(plan.ids).not.toContain(source.id);
    expect(plan.ids).not.toContain(red.id);
    expect(plan.batch.admittedIds).toEqual(['sea']);
    expect(plan.batch.queryBatch?.query).toBe(queryKey({ imageId: source.id }));
  });
  it('undo retains image mode and reflows after text/image or image-source changes', () => {
    const placement = { id: source.id, x: 10, y: 20, width: 180, height: 120, rotation: 0, zIndex: 2 };
    const canvas = placePhoto(keepPhoto(placePhoto(INITIAL_CANVAS_STATE, placement, false), source.id), { ...placement, id: beach.id }, false);
    const session = { canvas, batch: createBatch(all, 3) };
    const changed = { ...session, batch: { ...session.batch, seed: 9 } };
    const history = recordAction(createHistory(session), changed, { imageId: source.id });
    expect(undoAction(history, { imageId: source.id }).present).toEqual(session);
    const other = undoAction(history, { imageId: beach.id });
    expect(Object.keys(other.present.canvas.arrangements)).toEqual([source.id]);
    expect(other.present.canvas.arrangements[source.id]).toEqual(canvas.arrangements[source.id]);
    expect(Object.keys(undoAction(history, 'blue').present.canvas.arrangements)).toEqual([source.id]);
  });
});

it('submits only a normal release inside the actual search bounds', () => {
  const bounds = { left: 100, top: 100, right: 300, bottom: 160 };
  expect(searchDrop({ x: 120, y: 140 }, bounds, false)).toBe(true);
  expect(searchDrop({ x: 120, y: 170 }, bounds, false)).toBe(false);
  expect(searchDrop({ x: 120, y: 140 }, bounds, true)).toBe(false);
  expect(searchDrop({ x: 120, y: 140 }, null, false)).toBe(false);
});

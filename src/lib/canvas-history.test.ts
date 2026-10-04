import { describe, expect, it } from 'vitest';
import { createHistory, recordAction, undoAction } from './canvas-history';
import { createBatch } from './photo-batches';
import { INITIAL_CANVAS_STATE, keepPhoto, placePhoto, releasePhoto } from './canvas-state';

const placement = { id: 'a', x: 10, y: 20, width: 180, height: 120, rotation: 0, zIndex: 3 };
const session = { canvas: INITIAL_CANVAS_STATE, batch: createBatch([{ id: 'a', pool: 'initial' }], 3) };

describe('bounded canvas Undo', () => {
  it('restores completed drag, Keep, Release, and batch/admission/recent state without reroll', () => {
    let history = createHistory(session);
    const dropped = { ...session, canvas: placePhoto(session.canvas, placement, false) };
    history = recordAction(history, dropped, 'blue');
    const kept = { ...dropped, canvas: keepPhoto(dropped.canvas, 'a') };
    history = recordAction(history, kept, 'blue');
    history = recordAction(history, { ...kept, canvas: releasePhoto(kept.canvas, 'a') }, 'blue');
    history = undoAction(history, 'blue');
    expect(history.present).toEqual(kept);
    history = undoAction(history, 'blue');
    expect(history.present).toEqual(dropped);
    history = recordAction(history, { ...dropped, batch: { ...dropped.batch, seed: 99, baselineIds: ['r'], admittedIds: ['r'], recentIds: ['r'], queryBatch: { query: 'blue', ids: ['r'] } } }, 'blue');
    expect(undoAction(history, 'blue').present).toEqual(dropped);
  });
  it('retains the current query, reflows ordinary state on query mismatch, and preserves kept placements', () => {
    const canvas = placePhoto(keepPhoto(placePhoto(session.canvas, placement, false), 'a'), { ...placement, id: 'b' }, true);
    const before = { ...session, canvas, batch: { ...session.batch, queryBatch: { query: 'blue', ids: ['a'] } } };
    const history = recordAction(createHistory(before), { ...before, batch: { ...before.batch, seed: 44 } }, 'blue');
    const undone = undoAction(history, 'forest');
    expect(Object.keys(undone.present.canvas.arrangements)).toEqual(['a']);
    expect(undone.present.canvas.arrangements.a).toEqual(before.canvas.arrangements.a);
    expect(undone.present.batch.queryBatch).toBeNull();
    expect(undone.present.batch.seed).toBe(3);
  });
  it('keeps only 20 immutable pre-action snapshots and leaves empty/no-op Undo alone', () => {
    let history = createHistory(session);
    expect(undoAction(history, '')).toBe(history);
    expect(recordAction(history, history.present, '')).toBe(history);
    for (let i = 1; i <= 25; i++) history = recordAction(history, { ...session, batch: { ...session.batch, seed: i } }, '');
    expect(history.past).toHaveLength(20);
    for (let i = 0; i < 20; i++) history = undoAction(history, '');
    expect(history.present.batch.seed).toBe(5);
    expect(history.past).toHaveLength(0);
    expect(session.batch.seed).toBe(3);
  });
});

import { resetOrdinary, type CanvasState } from './canvas-state';
import { queryKey, type SearchQuery } from './search';
import type { BatchState } from './photo-batches';

export type CanvasSession = { canvas: CanvasState; batch: BatchState };
export type CanvasHistory = { present: CanvasSession; past: { session: CanvasSession; query: string }[] };
export const createHistory = (present: CanvasSession): CanvasHistory => ({ present, past: [] });

export function recordAction(history: CanvasHistory, present: CanvasSession, query: SearchQuery): CanvasHistory {
  if (present === history.present) return history;
  return { present, past: [...history.past, { session: history.present, query: queryKey(query) }].slice(-20) };
}

export function undoAction(history: CanvasHistory, query: SearchQuery): CanvasHistory {
  const previous = history.past.at(-1);
  if (!previous) return history;
  const present = previous.query === queryKey(query) ? previous.session : {
    canvas: resetOrdinary(previous.session.canvas),
    batch: { ...previous.session.batch, queryBatch: null },
  };
  return { present, past: history.past.slice(0, -1) };
}

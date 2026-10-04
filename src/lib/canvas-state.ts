import type { PhotoShape, Placement } from './scatter';

export type Viewport = { width: number; height: number };
export type Arrangement = Placement & { kept: boolean; free: boolean; order: number };
export type CanvasState = { arrangements: Record<string, Arrangement>; selectedId: string | null; nextOrder: number };
export const INITIAL_CANVAS_STATE: CanvasState = { arrangements: {}, selectedId: null, nextOrder: 1 };
export const MAX_KEPT = 28;

export function photoActionPosition(photo: Placement, viewport: Viewport, height: number) {
  const clamp = (y: number) => Math.max(12, Math.min(y, viewport.height - height - 12));
  const candidates = [photo.y + photo.height + 10, photo.y - height - 10, 12, viewport.height - height - 12].map(clamp);
  const controlsBottom = viewport.height / 2 + (viewport.width < 1000 ? 89 : 31);
  const top = candidates.find(y => y + height <= viewport.height / 2 - 31 || y >= controlsBottom) ?? 12;
  const panelWidth = Math.min(320, viewport.width - 24);
  return { left: Math.max(12, Math.min(photo.x + photo.width / 2 - panelWidth / 2, viewport.width - panelWidth - 12)), top };
}

export function fitPlacement(placement: Placement, viewport: Viewport): Placement {
  const maxWidth = Math.max(1, viewport.width - 24);
  const maxHeight = Math.max(1, viewport.height - 80);
  const scale = Math.min(1, maxWidth / placement.width, maxHeight / placement.height);
  const width = placement.width * scale;
  const height = placement.height * scale;
  return { ...placement, width, height,
    x: Math.max(12, Math.min(placement.x, viewport.width - width - 12)),
    y: Math.max(12, Math.min(placement.y, viewport.height - height - 68)),
  };
}

export function uprightPlacement(source: PhotoShape, placement: Placement, viewport: Viewport): Placement {
  const mobile = viewport.width < 640;
  const scale = Math.min(1, (mobile ? 240 : 320) / source.width, (mobile ? 200 : 240) / source.height);
  return fitPlacement({ ...placement, width: source.width * scale, height: source.height * scale, rotation: 0 }, viewport);
}

export function placePhoto(state: CanvasState, placement: Placement, free: boolean): CanvasState {
  const kept = state.arrangements[placement.id]?.kept ?? false;
  const arrangement = { ...placement, rotation: free && !kept ? placement.rotation : 0, kept, free: free && !kept, order: state.nextOrder };
  return { arrangements: { ...state.arrangements, [placement.id]: arrangement }, selectedId: free ? null : placement.id, nextOrder: state.nextOrder + 1 };
}

export function keepPhoto(state: CanvasState, id: string): CanvasState {
  const photo = state.arrangements[id];
  if (!photo || photo.kept || Object.values(state.arrangements).filter(p => p.kept).length >= MAX_KEPT) return state;
  return { ...state, arrangements: { ...state.arrangements, [id]: { ...photo, kept: true, free: false, rotation: 0 } } };
}

export function releasePhoto(state: CanvasState, id: string): CanvasState {
  const arrangements = { ...state.arrangements };
  delete arrangements[id];
  return { ...state, arrangements, selectedId: state.selectedId === id ? null : state.selectedId };
}

export function resetOrdinary(state: CanvasState): CanvasState {
  const arrangements = Object.fromEntries(Object.entries(state.arrangements).filter(([, p]) => p.kept));
  return { ...state, arrangements, selectedId: state.selectedId && arrangements[state.selectedId] ? state.selectedId : null };
}

export function composePlacements(ordinary: Placement[], state: CanvasState, viewport: Viewport): Placement[] {
  if (viewport.width <= 0 || viewport.height <= 0) return [];
  const ordered = Object.values(state.arrangements).sort((a, b) => a.order - b.order);
  const kept = ordered.filter(p => p.kept).map((p, i) => ({ ...fitPlacement(p, viewport), zIndex: 1000 + i }));
  const keptIds = new Set(kept.map(p => p.id));
  const cap = viewport.width < 640 ? 28 : 72;
  const peers = [...new Map(ordinary.map(p => [p.id, p])).values()].filter(p => !keptIds.has(p.id)).slice(0, Math.max(0, cap - kept.length));
  return [...peers.map(p => {
    const arranged = state.arrangements[p.id];
    if (!arranged) return p;
    return { ...(arranged.free ? arranged : fitPlacement(arranged, viewport)), zIndex: 200 + ordered.indexOf(arranged) };
  }), ...kept];
}

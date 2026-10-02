import type { Placement } from './scatter';

export type MotionTarget = { x: number; y: number; rotation: number; duration: number; delay: number };
type Viewport = { width: number; height: number };

function photoRandom(id: string, seed: number) {
  let state = seed >>> 0;
  for (const character of id) state = Math.imul(state ^ character.charCodeAt(0), 16777619) >>> 0;
  return () => {
    state += 0x6d2b79f5;
    let value = Math.imul(state ^ (state >>> 15), state | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

// Coordinates share scatter's top-left origin; rotation is around the print centre.
function beyondEdge(photo: Placement, viewport: Viewport, edge: number, rotation: number, drift: number) {
  const angle = rotation * Math.PI / 180;
  const halfWidth = (Math.abs(Math.cos(angle)) * photo.width + Math.abs(Math.sin(angle)) * photo.height) / 2;
  const halfHeight = (Math.abs(Math.sin(angle)) * photo.width + Math.abs(Math.cos(angle)) * photo.height) / 2;
  let cx = photo.x + photo.width / 2;
  let cy = photo.y + photo.height / 2;
  // Include paper/shadow clearance, rather than merely putting the centre off-screen.
  if (edge === 0) { cx = -halfWidth - 40; cy += drift; }
  if (edge === 1) { cx = viewport.width + halfWidth + 40; cy += drift; }
  if (edge === 2) { cy = -halfHeight - 40; cx += drift; }
  if (edge === 3) { cy = viewport.height + halfHeight + 40; cx += drift; }
  return { x: cx - photo.width / 2, y: cy - photo.height / 2, rotation };
}

export function createPhotoMotion(photo: Placement, viewport: Viewport, seed: number) {
  const random = photoRandom(photo.id, seed);
  const enterEdge = Math.floor(random() * 4);
  const enterRotation = photo.rotation + (random() - 0.5) * 20;
  const enter = {
    ...beyondEdge(photo, viewport, enterEdge, enterRotation, (random() - 0.5) * 160),
    duration: 0.38 + random() * 0.24, delay: random() * 0.12,
  };
  const cx = photo.x + photo.width / 2;
  const cy = photo.y + photo.height / 2;
  const distances = [cx, viewport.width - cx, cy, viewport.height - cy];
  const exitEdge = distances.indexOf(Math.min(...distances));
  const exitRotation = photo.rotation + (random() - 0.5) * 24;
  const exit = {
    ...beyondEdge(photo, viewport, exitEdge, exitRotation, (random() - 0.5) * 140),
    duration: 0.22 + random() * 0.14, delay: random() * 0.06,
  };
  return { enter, exit, settleDuration: 0.4 + random() * 0.25 };
}

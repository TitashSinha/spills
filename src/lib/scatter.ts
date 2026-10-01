export type PhotoShape = { id: string; width: number; height: number };
export type Placement = PhotoShape & { x: number; y: number; rotation: number; zIndex: number };

function randomSource(seed: number) {
  let state = seed >>> 0;
  return () => {
    state += 0x6d2b79f5;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function createScatter(photos: PhotoShape[], width: number, height: number, seed: number, options?: { baseWidths: Record<string, number> }): Placement[] {
  if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) return [];
  const random = randomSource(seed);
  const unique = [...new Map(photos.filter(p => p.width > 0 && p.height > 0).map(p => [p.id, p])).values()];
  for (let i = unique.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [unique[i], unique[j]] = [unique[j], unique[i]];
  }
  const mobile = width < 640;
  const selected = unique.slice(0, mobile ? 28 : 72);
  if (!selected.length) return [];
  const columns = Math.max(2, Math.ceil(Math.sqrt(selected.length * width / height)));
  const rows = Math.ceil(selected.length / columns);
  const cellHeight = height / rows;
  return selected.map((photo, index) => {
    const row = Math.floor(index * rows / selected.length);
    const rowStart = Math.ceil(row * selected.length / rows);
    const rowCount = Math.ceil((row + 1) * selected.length / rows) - rowStart;
    const cellWidth = width / rowCount;
    const baseWidth = options?.baseWidths[photo.id] ?? (mobile ? 165 : 240);
    const maxWidth = options ? Math.min(baseWidth * 2, width * 0.9, height * 0.8 * photo.width / photo.height, photo.width) : (mobile ? 200 : 310);
    const photoWidth = Math.min(maxWidth, Math.max(mobile ? 145 : 180, cellWidth * (1.55 + random() * 0.3)));
    const photoHeight = photoWidth * photo.height / photo.width;
    return {
      id: photo.id, width: photoWidth, height: photoHeight,
      x: (index - rowStart + 0.5) * cellWidth - photoWidth / 2 + (random() - 0.5) * cellWidth * 0.65,
      y: (row + 0.5) * cellHeight - photoHeight / 2 + (random() - 0.5) * cellHeight * 0.5,
      rotation: (random() - 0.5) * 48,
      zIndex: Math.floor(random() * 100) + 1,
    };
  });
}

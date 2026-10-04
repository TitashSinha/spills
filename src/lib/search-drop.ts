export type SearchPoint = { x: number; y: number };
export type SearchBounds = { left: number; top: number; right: number; bottom: number };

export function searchDrop(point: SearchPoint, bounds: SearchBounds | null, blocked: boolean): boolean {
  return !blocked && !!bounds && point.x >= bounds.left && point.x <= bounds.right && point.y >= bounds.top && point.y <= bounds.bottom;
}

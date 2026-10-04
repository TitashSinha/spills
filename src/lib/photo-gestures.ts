type Point = { x: number; y: number };
type PointerStart = Point & { pointerId: number; ctrlKey: boolean; kept: boolean; isPrimary: boolean; button: number };
type Callbacks = {
  onPreview: () => void; onTap: () => void;
  onDragStart: (origin: Point, free: boolean) => void;
  onDragMove: (point: Point, free: boolean) => void;
  onDrop: (free: boolean, point?: Point) => void; onCancel: () => void;
};

export class PhotoGesture {
  private phase: 'idle' | 'candidate' | 'drag' | 'preview' = 'idle';
  private origin: Point = { x: 0, y: 0 };
  private pointerId: number | null = null;
  private free = false;
  private timer: ReturnType<typeof setTimeout> | undefined;

  constructor(private callbacks: Callbacks) {}

  start(pointer: PointerStart) {
    if (!pointer.isPrimary || pointer.button !== 0 || this.phase !== 'idle') return false;
    this.pointerId = pointer.pointerId;
    this.origin = { x: pointer.x, y: pointer.y };
    this.free = pointer.ctrlKey && !pointer.kept;
    this.phase = 'candidate';
    if (!this.free) this.timer = setTimeout(() => {
      this.timer = undefined;
      if (this.phase !== 'candidate') return;
      this.phase = 'preview';
      this.callbacks.onPreview();
    }, 750);
    return true;
  }

  move(pointer: Point & { pointerId: number }) {
    if (pointer.pointerId !== this.pointerId) return;
    if (this.phase === 'candidate' && Math.hypot(pointer.x - this.origin.x, pointer.y - this.origin.y) > 8) {
      this.clearTimer();
      this.phase = 'drag';
      this.callbacks.onDragStart(this.origin, this.free);
    }
    if (this.phase === 'drag') this.callbacks.onDragMove({ x: pointer.x, y: pointer.y }, this.free);
  }

  end(pointerId: number, point?: Point) {
    if (pointerId !== this.pointerId) return;
    const phase = this.phase;
    this.clearTimer();
    this.phase = 'idle';
    this.pointerId = null;
    if (phase === 'drag') {
      if (point) this.callbacks.onDrop(this.free, point); else this.callbacks.onDrop(this.free);
    }
    else if (phase === 'candidate' && !this.free) this.callbacks.onTap();
  }

  cancel() {
    const wasActive = this.phase !== 'idle';
    this.clearTimer();
    this.phase = 'idle';
    this.pointerId = null;
    if (wasActive) this.callbacks.onCancel();
  }

  private clearTimer() { clearTimeout(this.timer); this.timer = undefined; }
}

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { PhotoGesture } from './photo-gestures';

function setup() {
  const callbacks = { onPreview: vi.fn(), onTap: vi.fn(), onDragStart: vi.fn(), onDragMove: vi.fn(), onDrop: vi.fn(), onCancel: vi.fn() };
  return { gesture: new PhotoGesture(callbacks), callbacks };
}
const pointer = { pointerId: 1, x: 10, y: 20, ctrlKey: false, kept: false, isPrimary: true, button: 0 };
beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

describe('exclusive photo gestures', () => {
  it('previews exactly at 750 ms, once, and never drags after preview', () => {
    const { gesture, callbacks } = setup();
    gesture.start(pointer);
    vi.advanceTimersByTime(749);
    expect(callbacks.onPreview).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(callbacks.onPreview).toHaveBeenCalledTimes(1);
    gesture.move({ pointerId: 1, x: 100, y: 100 });
    gesture.end(1);
    vi.advanceTimersByTime(1000);
    expect(callbacks.onDragStart).not.toHaveBeenCalled();
    expect(callbacks.onDrop).not.toHaveBeenCalled();
    expect(callbacks.onPreview).toHaveBeenCalledTimes(1);
  });
  it('allows threshold jitter but movement above 8 px starts drag and cancels hold', () => {
    const { gesture, callbacks } = setup();
    gesture.start(pointer);
    gesture.move({ pointerId: 1, x: 18, y: 20 });
    expect(callbacks.onDragStart).not.toHaveBeenCalled();
    gesture.move({ pointerId: 1, x: 19, y: 20 });
    expect(callbacks.onDragStart).toHaveBeenCalledWith({ x: 10, y: 20 }, false);
    vi.advanceTimersByTime(1000);
    gesture.end(1);
    expect(callbacks.onPreview).not.toHaveBeenCalled();
    expect(callbacks.onDrop).toHaveBeenCalledWith(false);
  });
  it('early release selects actions without opening a preview', () => {
    const { gesture, callbacks } = setup();
    gesture.start(pointer);
    vi.advanceTimersByTime(600);
    gesture.end(1);
    vi.advanceTimersByTime(1000);
    expect(callbacks.onTap).toHaveBeenCalledTimes(1);
    expect(callbacks.onPreview).not.toHaveBeenCalled();
  });
  it('cancellation clears timers and never commits a drag', () => {
    const { gesture, callbacks } = setup();
    gesture.start(pointer);
    gesture.cancel();
    vi.advanceTimersByTime(1000);
    expect(callbacks.onPreview).not.toHaveBeenCalled();
    gesture.start(pointer);
    gesture.move({ pointerId: 1, x: 30, y: 30 });
    gesture.cancel();
    gesture.end(1);
    expect(callbacks.onDrop).not.toHaveBeenCalled();
    expect(callbacks.onCancel).toHaveBeenCalledTimes(2);
  });
  it('ignores unrelated/secondary pointers and buttons', () => {
    const { gesture, callbacks } = setup();
    expect(gesture.start({ ...pointer, button: 2 })).toBe(false);
    expect(gesture.start({ ...pointer, isPrimary: false })).toBe(false);
    gesture.start(pointer);
    gesture.move({ pointerId: 2, x: 100, y: 100 });
    gesture.end(2);
    vi.advanceTimersByTime(750);
    expect(callbacks.onPreview).toHaveBeenCalledTimes(1);
    expect(callbacks.onDragStart).not.toHaveBeenCalled();
  });
  it('Ctrl ordinary drag bypasses preview and tap actions', () => {
    const { gesture, callbacks } = setup();
    gesture.start({ ...pointer, ctrlKey: true });
    vi.advanceTimersByTime(1000);
    gesture.move({ pointerId: 1, x: 30, y: 30 });
    gesture.end(1);
    expect(callbacks.onPreview).not.toHaveBeenCalled();
    expect(callbacks.onDragStart).toHaveBeenCalledWith({ x: 10, y: 20 }, true);
    expect(callbacks.onDrop).toHaveBeenCalledWith(true);
    gesture.start({ ...pointer, ctrlKey: true });
    gesture.end(1);
    expect(callbacks.onTap).not.toHaveBeenCalled();
  });
  it('Ctrl on a kept photo still uses the normal hold/drag rules', () => {
    const { gesture, callbacks } = setup();
    gesture.start({ ...pointer, ctrlKey: true, kept: true });
    vi.advanceTimersByTime(750);
    expect(callbacks.onPreview).toHaveBeenCalledTimes(1);
  });
  it('passes the final release point, including movement after the last move event', () => {
    const { gesture, callbacks } = setup();
    gesture.start(pointer);
    gesture.move({ pointerId: 1, x: 30, y: 30 });
    gesture.end(1, { x: 200, y: 140 });
    expect(callbacks.onDrop).toHaveBeenCalledWith(false, { x: 200, y: 140 });
    gesture.start(pointer);
    gesture.cancel();
    gesture.end(1, { x: 200, y: 140 });
    expect(callbacks.onDrop).toHaveBeenCalledTimes(1);
  });
});

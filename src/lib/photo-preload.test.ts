import { describe, expect, it, vi } from 'vitest';
import { SpillLoader, preloadPhotos } from './photo-preload';

describe('atomic spill loading', () => {
  it('computes a retrieved plan inside the same cancellation boundary as readiness', async () => {
    const loader = new SpillLoader();
    let finish!: (value: string) => void;
    const old = loader.prepare(() => new Promise<string>(resolve => { finish = resolve; }));
    expect(await loader.prepare(async () => 'new composition')).toBe('new composition');
    finish('stale composition'); expect(await old).toBeNull();
  });
  it('publishes only after every proposed image is ready and rejects a failed image', async () => {
    const images: any[] = [];
    const factory = () => { const image = { src: '', onload: null, onerror: null, decode: vi.fn().mockResolvedValue(undefined) }; images.push(image); return image; };
    const ready = preloadPhotos([{ src: '/a.jpg' }, { src: '/b.jpg' }], new AbortController().signal, factory);
    let published = false; void ready.then(() => { published = true; });
    images[0].onload(); await Promise.resolve(); expect(published).toBe(false);
    images[1].onload(); await ready; expect(published).toBe(true);
    const failing = preloadPhotos([{ src: '/bad.jpg' }], new AbortController().signal, factory);
    images[2].onerror(); await expect(failing).rejects.toThrow('Photo unavailable');
  });
  it('cleans up aborted and timed-out readiness checks', async () => {
    vi.useFakeTimers();
    try {
      const controller = new AbortController();
      const image: any = { src: '', onload: null, onerror: null };
      const pending = preloadPhotos([{ src: '/a.jpg' }], controller.signal, () => image);
      const rejection = expect(pending).rejects.toMatchObject({ name: 'AbortError' });
      controller.abort(); await rejection;
      expect(image.onload).toBeNull(); expect(image.onerror).toBeNull();
      const timeout = preloadPhotos([{ src: '/b.jpg' }], new AbortController().signal, () => image);
      const timedOut = expect(timeout).rejects.toThrow('Photo readiness timed out');
      await vi.advanceTimersByTimeAsync(5000); await timedOut;
      expect(vi.getTimerCount()).toBe(0);
    } finally { vi.useRealTimers(); }
  });
  it('rejects stale completions even if the loader ignores abort and propagates current failures', async () => {
    const loader = new SpillLoader();
    let finish!: () => void;
    const old = loader.run('old', () => new Promise<void>(resolve => { finish = resolve; }));
    const latest = loader.run('latest', async () => {});
    expect(await latest).toBe('latest'); finish(); expect(await old).toBeNull();
    const cancelled = loader.run('cancelled', () => new Promise<void>(resolve => { finish = resolve; }));
    loader.cancel(); finish(); expect(await cancelled).toBeNull();
    await expect(loader.run('failed', async () => { throw new Error('unavailable'); })).rejects.toThrow('unavailable');
  });
});

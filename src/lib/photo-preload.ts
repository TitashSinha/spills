type ReadyImage = Pick<HTMLImageElement, 'src' | 'onload' | 'onerror'> & Partial<Pick<HTMLImageElement, 'decode'>>;

export async function preloadPhotos(photos: { src: string }[], signal: AbortSignal, factory: () => ReadyImage = () => new Image()): Promise<void> {
  // One shared cancellation signal tears down sibling loads on failure as well.
  const local = new AbortController();
  const abort = () => local.abort();
  signal.addEventListener('abort', abort, { once: true });
  if (signal.aborted) local.abort();
  try {
    await Promise.all([...new Set(photos.map(p => p.src))].map(src => new Promise<void>((resolve, reject) => {
      if (local.signal.aborted) { reject(new DOMException('Cancelled', 'AbortError')); return; }
      const image = factory();
      let done = false;
      const finish = (error?: Error) => {
        if (done) return; done = true;
        clearTimeout(timer); local.signal.removeEventListener('abort', cancel);
        image.onload = null; image.onerror = null;
        if (error) reject(error); else resolve();
      };
      const cancel = () => finish(new DOMException('Cancelled', 'AbortError'));
      const timer = setTimeout(() => finish(new Error('Photo readiness timed out')), 5000);
      local.signal.addEventListener('abort', cancel, { once: true });
      image.onload = () => { if (image.decode) void image.decode().then(() => finish(), () => finish(new Error('Photo unavailable'))); else finish(); };
      image.onerror = () => finish(new Error('Photo unavailable'));
      image.src = src;
    })));
  } catch (error) { local.abort(); throw error; }
  finally { signal.removeEventListener('abort', abort); }
}

export class SpillLoader {
  private revision = 0;
  private controller: AbortController | null = null;
  cancel() { this.revision++; this.controller?.abort(); this.controller = null; }
  async run<T>(plan: T, load: (signal: AbortSignal) => Promise<void>): Promise<T | null> {
    return this.prepare(async signal => { await load(signal); return plan; });
  }
  async prepare<T>(load: (signal: AbortSignal) => Promise<T>): Promise<T | null> {
    this.cancel();
    const revision = this.revision;
    const controller = new AbortController(); this.controller = controller;
    try { const plan = await load(controller.signal); return revision === this.revision && !controller.signal.aborted ? plan : null; }
    catch (error) { if (revision !== this.revision || controller.signal.aborted) return null; throw error; }
    finally { if (revision === this.revision) this.controller = null; }
  }
}

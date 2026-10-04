export class SearchRequests<Result, Input> {
  private revision = 0;
  private controller: AbortController | null = null;
  private timer: ReturnType<typeof setTimeout> | null = null;
  constructor(private retrieve: (input: Input, signal: AbortSignal) => Promise<Result>) {}
  cancel() {
    this.revision++; this.controller?.abort(); this.controller = null;
    if (this.timer) clearTimeout(this.timer);
    this.timer = null;
  }
  schedule(input: Input, apply: (result: Result) => void) {
    this.cancel();
    const revision = this.revision;
    this.timer = setTimeout(async () => {
      this.timer = null;
      const controller = new AbortController(); this.controller = controller;
      try {
        const result = await this.retrieve(input, controller.signal);
        if (!controller.signal.aborted && revision === this.revision) apply(result);
      } catch { /* Keep deterministic results on transport failure. */ }
      finally { if (this.controller === controller) this.controller = null; }
    }, 250);
  }
}

/**
 * Throttled request queue — limits concurrency and enforces
 * minimum delay between requests to avoid rate limiting.
 */
export class RequestQueue {
  private active = 0;
  private queue: Array<() => void> = [];
  private lastRequestTime = 0;

  constructor(
    private maxConcurrent: number = 5,
    private minDelayMs: number = 200
  ) {}

  async enqueue<T>(fn: () => Promise<T>): Promise<T> {
    // Wait for a slot
    if (this.active >= this.maxConcurrent) {
      await new Promise<void>((resolve) => this.queue.push(resolve));
    }

    // Enforce minimum delay between requests
    const now = Date.now();
    const elapsed = now - this.lastRequestTime;
    if (elapsed < this.minDelayMs) {
      await new Promise((resolve) =>
        setTimeout(resolve, this.minDelayMs - elapsed)
      );
    }

    this.active++;
    this.lastRequestTime = Date.now();

    try {
      return await fn();
    } finally {
      this.active--;
      if (this.queue.length > 0) {
        const next = this.queue.shift();
        next?.();
      }
    }
  }
}

export const yahooQueue = new RequestQueue(5, 200);

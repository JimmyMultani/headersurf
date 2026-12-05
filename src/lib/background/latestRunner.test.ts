import { describe, expect, it, vi } from 'vitest';
import { createLatestRunner } from './latestRunner';

function deferred() {
  let resolve!: () => void;
  const promise = new Promise<void>((r) => (resolve = r));
  return { promise, resolve };
}

describe('createLatestRunner', () => {
  it('runs a single scheduled value', async () => {
    const task = vi.fn(async () => {});
    const schedule = createLatestRunner(task);
    await schedule(1);
    expect(task).toHaveBeenCalledExactlyOnceWith(1);
  });

  it('never runs tasks concurrently and skips superseded values', async () => {
    const gate = deferred();
    const seen: number[] = [];
    let running = 0;
    let maxRunning = 0;

    const schedule = createLatestRunner(async (value: number) => {
      running++;
      maxRunning = Math.max(maxRunning, running);
      if (value === 1) await gate.promise;
      seen.push(value);
      running--;
    });

    const first = schedule(1);
    void schedule(2);
    const last = schedule(3);
    gate.resolve();
    await Promise.all([first, last]);

    expect(seen).toEqual([1, 3]);
    expect(maxRunning).toBe(1);
  });

  it('keeps running after a task throws', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    const seen: number[] = [];
    const schedule = createLatestRunner(async (value: number) => {
      if (value === 1) throw new Error('boom');
      seen.push(value);
    });

    await schedule(1);
    await schedule(2);

    expect(seen).toEqual([2]);
    expect(error).toHaveBeenCalledOnce();
    error.mockRestore();
  });
});

/**
 * Runs `task` one call at a time. Values scheduled while a run is in progress
 * collapse into the most recent one, so rapid changes (like typing in a header
 * value) never apply concurrently or out of order.
 */
export function createLatestRunner<T>(
  task: (value: T) => Promise<void>,
): (value: T) => Promise<void> {
  let pending: { value: T } | null = null;
  let draining: Promise<void> | null = null;

  async function drain(): Promise<void> {
    while (pending) {
      const { value } = pending;
      pending = null;
      try {
        await task(value);
      } catch (error) {
        console.error('HeaderSurf: background task failed', error);
      }
    }
    draining = null;
  }

  return (value: T) => {
    pending = { value };
    draining ??= drain();
    return draining;
  };
}

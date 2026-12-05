import { fakeBrowser } from 'wxt/testing/fake-browser';
import { beforeEach, describe, expect, it } from 'vitest';
import { appState, updateAppState } from './storage';

describe('appState', () => {
  beforeEach(() => {
    fakeBrowser.reset();
  });

  it('initializes and persists a default state on first read', async () => {
    const first = await appState.getValue();
    const second = await appState.getValue();

    expect(first.profiles).toHaveLength(1);
    expect(second).toEqual(first);
  });

  it('updateAppState persists the updated state', async () => {
    const returned = await updateAppState((state) => ({ ...state, paused: true }));

    expect(returned.paused).toBe(true);
    expect((await appState.getValue()).paused).toBe(true);
  });

  it('notifies watchers when the state changes', async () => {
    await appState.getValue();
    const seen: boolean[] = [];
    const unwatch = appState.watch((state) => seen.push(state.paused));

    await updateAppState((state) => ({ ...state, paused: true }));
    unwatch();

    expect(seen).toEqual([true]);
  });
});

// @vitest-environment happy-dom
import { act, renderHook, waitFor } from '@testing-library/react';
import { fakeBrowser } from 'wxt/testing/fake-browser';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { appState } from '@/lib/profiles/storage';
import { useAppState } from './useAppState';

describe('useAppState', () => {
  beforeEach(() => {
    fakeBrowser.reset();
  });

  it('starts loading, then exposes the stored state', async () => {
    const { result } = renderHook(() => useAppState());
    expect(result.current.status).toBe('loading');

    await waitFor(() => expect(result.current.status).toBe('ready'));
    const stored = await appState.getValue();
    expect(result.current).toMatchObject({ status: 'ready', state: stored });
  });

  it('applies updates immediately and persists them', async () => {
    const { result } = renderHook(() => useAppState());
    await waitFor(() => expect(result.current.status).toBe('ready'));

    act(() => result.current.update((s) => ({ ...s, paused: true })));

    expect(result.current).toMatchObject({ state: { paused: true } });
    await waitFor(async () => expect((await appState.getValue()).paused).toBe(true));
  });

  it('keeps the latest of rapid updates', async () => {
    const { result } = renderHook(() => useAppState());
    await waitFor(() => expect(result.current.status).toBe('ready'));

    act(() => {
      for (const name of ['a', 'ab', 'abc']) {
        result.current.update((s) => ({
          ...s,
          profiles: s.profiles.map((p, i) => (i === 0 ? { ...p, name } : p)),
        }));
      }
    });

    await waitFor(async () => expect((await appState.getValue()).profiles[0]!.name).toBe('abc'));
    expect(result.current).toMatchObject({ state: { profiles: [{ name: 'abc' }] } });
  });

  it('reflects changes made elsewhere, such as the pause shortcut', async () => {
    const { result } = renderHook(() => useAppState());
    await waitFor(() => expect(result.current.status).toBe('ready'));

    await act(async () => {
      const state = await appState.getValue();
      await appState.setValue({ ...state, paused: true });
    });

    await waitFor(() => expect(result.current).toMatchObject({ state: { paused: true } }));
  });

  it('reports a load failure', async () => {
    const error = new Error('storage unavailable');
    vi.spyOn(appState, 'getValue').mockRejectedValueOnce(error);

    const { result } = renderHook(() => useAppState());

    await waitFor(() => expect(result.current).toMatchObject({ status: 'error', error }));
  });
});

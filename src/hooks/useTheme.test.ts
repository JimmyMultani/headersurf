// @vitest-environment happy-dom
import { act, renderHook, waitFor } from '@testing-library/react';
import { fakeBrowser } from 'wxt/testing/fake-browser';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { settings } from '@/lib/settings/storage';
import { useTheme } from './useTheme';

/** Stubs `matchMedia` so tests control the OS dark-mode preference. */
function stubSystemTheme(dark: boolean) {
  const listeners = new Set<(event: MediaQueryListEvent) => void>();
  const query = {
    matches: dark,
    addEventListener: (_: string, listener: (event: MediaQueryListEvent) => void) =>
      listeners.add(listener),
    removeEventListener: (_: string, listener: (event: MediaQueryListEvent) => void) =>
      listeners.delete(listener),
  };
  vi.spyOn(window, 'matchMedia').mockReturnValue(query as unknown as MediaQueryList);
  return {
    change(nowDark: boolean) {
      query.matches = nowDark;
      listeners.forEach((listener) => listener({ matches: nowDark } as MediaQueryListEvent));
    },
  };
}

describe('useTheme', () => {
  let root: HTMLElement;

  beforeEach(() => {
    fakeBrowser.reset();
    root = document.createElement('html');
  });
  afterEach(() => vi.restoreAllMocks());

  it('follows the system theme by default, including live changes', async () => {
    const system = stubSystemTheme(true);
    const { result } = renderHook(() => useTheme(root));

    expect(result.current.preference).toBe('system');
    await waitFor(() => expect(root.classList.contains('dark')).toBe(true));

    act(() => system.change(false));
    expect(root.classList.contains('dark')).toBe(false);
  });

  it('applies and saves an explicit choice', async () => {
    stubSystemTheme(true);
    const { result } = renderHook(() => useTheme(root));

    act(() => result.current.setPreference('light'));

    expect(result.current.preference).toBe('light');
    expect(root.classList.contains('dark')).toBe(false);
    await waitFor(async () => expect((await settings.getValue()).theme).toBe('light'));
  });

  it('loads the saved preference', async () => {
    stubSystemTheme(false);
    await settings.setValue({ theme: 'dark' });

    const { result } = renderHook(() => useTheme(root));

    await waitFor(() => expect(result.current.preference).toBe('dark'));
    expect(root.classList.contains('dark')).toBe(true);
  });

  it('picks up changes made in another SurfHeader page', async () => {
    stubSystemTheme(false);
    const { result } = renderHook(() => useTheme(root));
    await waitFor(() => expect(result.current.preference).toBe('system'));

    await act(() => settings.setValue({ theme: 'dark' }));

    await waitFor(() => expect(root.classList.contains('dark')).toBe(true));
  });
});

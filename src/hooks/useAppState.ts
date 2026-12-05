import { useCallback, useEffect, useRef, useState } from 'react';
import { appState } from '@/lib/profiles/storage';
import type { AppState } from '@/lib/profiles/types';

export type AppStateSnapshot =
  | { status: 'loading' }
  | { status: 'error'; error: unknown }
  | { status: 'ready'; state: AppState };

export type AppStateUpdater = (update: (state: AppState) => AppState) => void;

/**
 * Reads and writes the persisted app state.
 *
 * Updates apply to the local snapshot immediately and are then persisted.
 * Storage change events are ignored while our own writes are in flight:
 * otherwise the echo of an earlier keystroke could briefly overwrite a newer
 * one and drop characters from a controlled input.
 */
export function useAppState(): AppStateSnapshot & { update: AppStateUpdater } {
  const [snapshot, setSnapshot] = useState<AppStateSnapshot>({ status: 'loading' });
  const current = useRef<AppState | null>(null);
  const pendingWrites = useRef(0);

  useEffect(() => {
    let active = true;
    const show = (state: AppState) => {
      current.current = state;
      setSnapshot({ status: 'ready', state });
    };

    appState.getValue().then(
      (state) => active && show(state),
      (error: unknown) => active && setSnapshot({ status: 'error', error }),
    );
    const unwatch = appState.watch((state) => {
      if (active && pendingWrites.current === 0) show(state);
    });

    return () => {
      active = false;
      unwatch();
    };
  }, []);

  const update = useCallback<AppStateUpdater>((fn) => {
    if (!current.current) return;
    const next = fn(current.current);
    current.current = next;
    setSnapshot({ status: 'ready', state: next });

    pendingWrites.current++;
    appState
      .setValue(next)
      .catch((error: unknown) => setSnapshot({ status: 'error', error }))
      .finally(() => pendingWrites.current--);
  }, []);

  return { ...snapshot, update };
}

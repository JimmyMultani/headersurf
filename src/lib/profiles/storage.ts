import { storage } from 'wxt/utils/storage';
import { createDefaultState } from './factories';
import type { AppState } from './types';

/**
 * Persisted extension state. Bump `version` and add a migration whenever the
 * shape of `AppState` changes so existing users' data is upgraded in place.
 */
export const appState = storage.defineItem<AppState>('local:appState', {
  init: createDefaultState,
  version: 1,
});

/** Applies `update` to the current state and persists the result. */
export async function updateAppState(update: (state: AppState) => AppState): Promise<AppState> {
  const next = update(await appState.getValue());
  await appState.setValue(next);
  return next;
}

import { storage } from 'wxt/utils/storage';
import type { ThemePreference } from './theme';

/** App-wide preferences, separate from profiles so they aren't part of profile exports. */
export interface Settings {
  theme: ThemePreference;
}

export const DEFAULT_SETTINGS: Settings = { theme: 'system' };

/**
 * Persisted settings. Bump `version` and add a migration whenever the shape of `Settings`
 * changes.
 */
export const settings = storage.defineItem<Settings>('local:settings', {
  fallback: DEFAULT_SETTINGS,
  version: 1,
});

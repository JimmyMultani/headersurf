import { useCallback, useEffect, useState } from 'react';
import { settings } from '@/lib/settings/storage';
import { applyTheme, resolveTheme, type ThemePreference } from '@/lib/settings/theme';

const DARK_QUERY = '(prefers-color-scheme: dark)';

/**
 * Applies the saved theme to the document (following the OS when set to `system`, including
 * live changes) and exposes the preference for the settings UI.
 */
export function useTheme(root: HTMLElement = document.documentElement) {
  const [preference, setPreferenceState] = useState<ThemePreference>('system');
  const [systemPrefersDark, setSystemPrefersDark] = useState(
    () => window.matchMedia(DARK_QUERY).matches,
  );

  // Load and follow the saved preference (it can change from another SurfHeader page).
  useEffect(() => {
    let active = true;
    settings.getValue().then(
      (value) => active && setPreferenceState(value.theme),
      (error: unknown) => console.error('SurfHeader: failed to load theme setting', error),
    );
    const unwatch = settings.watch((value) => setPreferenceState(value.theme));
    return () => {
      active = false;
      unwatch();
    };
  }, []);

  // Follow OS light/dark changes.
  useEffect(() => {
    const query = window.matchMedia(DARK_QUERY);
    const onChange = (event: MediaQueryListEvent) => setSystemPrefersDark(event.matches);
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    applyTheme(root, resolveTheme(preference, systemPrefersDark));
  }, [root, preference, systemPrefersDark]);

  const setPreference = useCallback((theme: ThemePreference) => {
    setPreferenceState(theme);
    settings
      .setValue({ theme })
      .catch((error: unknown) => console.error('SurfHeader: failed to save theme setting', error));
  }, []);

  return { preference, setPreference };
}

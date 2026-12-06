import { useCallback, useEffect, useState } from 'react';
import {
  hasHostAccess,
  requestHostAccess,
  watchPermissions,
  type PermissionsApi,
} from '@/lib/permissions/hostAccess';

export type HostAccessStatus = 'checking' | 'granted' | 'missing' | 'error';

export interface HostAccess {
  status: HostAccessStatus;
  /** Why checking or requesting failed, when it did. */
  error?: string;
  /** Prompts for site access. Must be called from a click handler. */
  request: () => Promise<void>;
}

function message(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

/** Tracks whether SurfHeader can modify headers on websites, staying in sync with browser settings. */
export function useHostAccess(api: PermissionsApi): HostAccess {
  const [status, setStatus] = useState<HostAccessStatus>('checking');
  const [error, setError] = useState<string>();

  useEffect(() => {
    let active = true;
    const check = () =>
      hasHostAccess(api).then(
        (granted) => {
          if (!active) return;
          setStatus(granted ? 'granted' : 'missing');
          setError(undefined);
        },
        (e: unknown) => {
          if (!active) return;
          setStatus('error');
          setError(message(e));
        },
      );

    void check();
    const unwatch = watchPermissions(api, () => void check());
    return () => {
      active = false;
      unwatch();
    };
  }, [api]);

  const request = useCallback(async () => {
    try {
      // In Firefox the popup may close while the prompt is open; the background script and the
      // permission listeners pick up the grant either way.
      const granted = await requestHostAccess(api);
      setStatus(granted ? 'granted' : 'missing');
      setError(granted ? undefined : 'Access was not granted.');
    } catch (e) {
      setError(message(e));
    }
  }, [api]);

  return { status, error, request };
}

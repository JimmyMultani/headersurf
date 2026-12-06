/**
 * Site access ("host permissions"). Header rules only apply to sites the extension has access to.
 * Chrome grants `<all_urls>` at install; Firefox treats it as opt-in for Manifest V3 extensions,
 * so users have to grant it before anything works.
 */

export const ALL_SITES = { origins: ['<all_urls>'] };

/** The slice of `browser.permissions` used here, so callers and tests can pass their own. */
export interface PermissionsApi {
  contains(permissions: typeof ALL_SITES): Promise<boolean>;
  request(permissions: typeof ALL_SITES): Promise<boolean>;
  onAdded: PermissionsEvent;
  onRemoved: PermissionsEvent;
}

interface PermissionsEvent {
  addListener(listener: () => void): void;
  removeListener(listener: () => void): void;
}

export function hasHostAccess(api: PermissionsApi): Promise<boolean> {
  return api.contains(ALL_SITES);
}

/** Must be called from a user gesture (e.g. a click), or the browser rejects it. */
export function requestHostAccess(api: PermissionsApi): Promise<boolean> {
  return api.request(ALL_SITES);
}

/** Calls `onChange` whenever permissions are granted or revoked. Returns an unsubscribe function. */
export function watchPermissions(api: PermissionsApi, onChange: () => void): () => void {
  api.onAdded.addListener(onChange);
  api.onRemoved.addListener(onChange);
  return () => {
    api.onAdded.removeListener(onChange);
    api.onRemoved.removeListener(onChange);
  };
}

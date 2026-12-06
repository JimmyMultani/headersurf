import type { PermissionsApi } from './hostAccess';

/** In-memory `PermissionsApi` for tests. `grantOnRequest` decides how a request prompt resolves. */
export function createFakePermissions(initiallyGranted: boolean, grantOnRequest = true) {
  let granted = initiallyGranted;
  const added = new Set<() => void>();
  const removed = new Set<() => void>();

  const api: PermissionsApi = {
    contains: async () => granted,
    request: async () => {
      if (grantOnRequest && !granted) {
        granted = true;
        added.forEach((listener) => listener());
      }
      return granted;
    },
    onAdded: { addListener: (l) => added.add(l), removeListener: (l) => added.delete(l) },
    onRemoved: { addListener: (l) => removed.add(l), removeListener: (l) => removed.delete(l) },
  };

  return {
    api,
    /** Simulates the user revoking access in browser settings. */
    revoke() {
      granted = false;
      removed.forEach((listener) => listener());
    },
    /** Simulates the user granting access outside the popup. */
    grant() {
      granted = true;
      added.forEach((listener) => listener());
    },
  };
}

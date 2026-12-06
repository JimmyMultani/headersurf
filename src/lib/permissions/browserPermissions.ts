import { browser } from 'wxt/browser';
import type { PermissionsApi } from './hostAccess';

// The browser typings model permission objects with optional fields; our narrower interface is
// structurally compatible, so this cast only bridges the type declarations.
export const browserPermissions = browser.permissions as unknown as PermissionsApi;

/** A single header modification within a profile. */
export interface HeaderRule {
  id: string;
  enabled: boolean;
  name: string;
  value: string;
  comment: string;
  /** Append to an existing header instead of replacing it. */
  append: boolean;
  /**
   * An empty `value` removes the header by default. When true, the header is
   * sent with an empty value instead.
   */
  sendEmptyValue: boolean;
}

export type UrlFilterType = 'include' | 'exclude';

/**
 * Restricts which request URLs a profile applies to.
 *
 * - `include`: a wildcard pattern (`*` matches anything) matched anywhere in
 *   the URL. With no includes, the profile applies to every URL.
 * - `exclude`: an RE2 regular expression. Matching URLs skip this profile and
 *   every lower-priority active profile (a browser limitation).
 */
export interface UrlFilter {
  id: string;
  enabled: boolean;
  type: UrlFilterType;
  pattern: string;
}

export interface Profile {
  id: string;
  name: string;
  /** Up to a few characters shown in the badge and profile list. */
  shortTitle: string;
  /** Hex color used for the badge and profile accent. */
  color: string;
  /** Apply this profile even when it isn't the selected one. */
  alwaysOn: boolean;
  requestHeaders: HeaderRule[];
  responseHeaders: HeaderRule[];
  urlFilters: UrlFilter[];
}

export interface AppState {
  profiles: Profile[];
  selectedProfileId: string;
  /** When true, no modifications are applied. */
  paused: boolean;
}

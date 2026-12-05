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

/** Restricts which request URLs a profile applies to. */
export interface UrlFilter {
  id: string;
  enabled: boolean;
  type: UrlFilterType;
  /** RE2-compatible regular expression matched against the request URL. */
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

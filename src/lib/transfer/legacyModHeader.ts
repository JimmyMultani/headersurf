import {
  PROFILE_COLORS,
  createHeaderRule,
  createProfile,
  createUrlFilter,
} from '../profiles/factories';
import type { HeaderRule, Profile, UrlFilter } from '../profiles/types';
import { isSupportedRegex } from '../rules/urlFilters';
import { asBoolean, asHexColor, asRecords, asString, isRecord, type JsonRecord } from './coerce';
import { regexToWildcard } from './regexToWildcard';
import type { ImportResult } from './types';

/**
 * Converts profiles exported from the legacy ModHeader extension ("Export
 * JSON") into SurfHeader profiles. Only the data format is read; no ModHeader
 * code is used.
 */

/** Legacy features SurfHeader doesn't support yet (singular label), reported when present. */
const UNSUPPORTED_LISTS: Record<string, string> = {
  cookieHeaders: 'cookie modification',
  setCookieHeaders: 'Set-Cookie modification',
  cspHeaders: 'CSP modification',
  urlReplacements: 'URL redirect',
  resourceFilters: 'resource type filter',
  tabFilters: 'tab filter',
  tabGroupFilters: 'tab group filter',
  windowFilters: 'window filter',
  timeFilters: 'time filter',
};

/** Whether parsed JSON looks like a legacy ModHeader export (one profile or a list). */
export function isLegacyModHeaderExport(data: unknown): boolean {
  const looksLikeProfile = (value: unknown) =>
    isRecord(value) && ('headers' in value || 'respHeaders' in value || 'title' in value);
  return Array.isArray(data) ? data.some(looksLikeProfile) : looksLikeProfile(data);
}

export function convertLegacyModHeader(data: unknown): ImportResult {
  const raw = Array.isArray(data) ? asRecords(data) : isRecord(data) ? [data] : [];
  const warnings: string[] = [];
  const profiles = raw.map((profile, index) => convertProfile(profile, index, warnings));
  return { profiles, warnings };
}

function convertProfile(raw: JsonRecord, index: number, warnings: string[]): Profile {
  const name = asString(raw.title).trim() || `Imported profile ${index + 1}`;
  const note = (message: string) => warnings.push(`"${name}": ${message}`);

  // Older exports set append/empty-value behavior per profile instead of per header.
  const profileAppend = isAppendMode(raw.appendMode);
  const profileSendEmpty = asBoolean(raw.sendEmptyHeader, false);
  const toRule = (header: JsonRecord): HeaderRule =>
    createHeaderRule({
      enabled: asBoolean(header.enabled, true),
      name: asString(header.name),
      value: asString(header.value),
      comment: asString(header.comment),
      append: 'appendMode' in header ? isAppendMode(header.appendMode) : profileAppend,
      sendEmptyValue: asBoolean(header.sendEmptyHeader, profileSendEmpty),
    });

  for (const [key, label] of Object.entries(UNSUPPORTED_LISTS)) {
    const count = asRecords(raw[key]).length;
    if (count > 0) note(`skipped ${count} ${label}${count === 1 ? '' : 's'} (not supported yet)`);
  }
  if (Array.isArray(raw.filters) && raw.filters.length > 0) {
    note('skipped filters saved in an old ModHeader format');
  }

  return createProfile(index, {
    name,
    shortTitle: asString(raw.shortTitle).trim().slice(0, 3) || String(index + 1),
    color: asHexColor(raw.backgroundColor, PROFILE_COLORS[index % PROFILE_COLORS.length]!),
    alwaysOn: asBoolean(raw.alwaysOn, false),
    requestHeaders: asRecords(raw.headers).map(toRule),
    responseHeaders: asRecords(raw.respHeaders).map(toRule),
    urlFilters: [
      ...convertIncludes(asRecords(raw.urlFilters), note),
      ...convertExcludes(asRecords(raw.excludeUrlFilters), note),
    ],
  });
}

function isAppendMode(value: unknown): boolean {
  return value === true || value === 'true' || value === 'append' || value === 'comma';
}

function warnAboutMethods(filters: JsonRecord[], note: (message: string) => void) {
  if (filters.some((f) => Array.isArray(f.methods) && f.methods.length > 0)) {
    note('dropped request-method restrictions on URL filters (not supported yet)');
  }
}

/** Legacy include regexes become wildcard patterns where they translate safely. */
function convertIncludes(filters: JsonRecord[], note: (message: string) => void): UrlFilter[] {
  warnAboutMethods(filters, note);
  const converted: UrlFilter[] = [];
  let matchesAll = false;

  for (const filter of filters) {
    const regex = asString(filter.urlRegex);
    const result = regexToWildcard(regex);
    if (!result.ok) {
      note(`skipped include filter ${JSON.stringify(regex)}: ${result.reason}`);
    } else if ('matchesAll' in result) {
      matchesAll ||= asBoolean(filter.enabled, true);
    } else {
      converted.push(
        createUrlFilter('include', {
          pattern: result.pattern,
          enabled: asBoolean(filter.enabled, true),
        }),
      );
    }
  }

  // A filter matching every URL makes the others redundant.
  return matchesAll ? [] : converted;
}

/** Legacy exclude regexes stay regexes, but now also skip lower-priority profiles. */
function convertExcludes(filters: JsonRecord[], note: (message: string) => void): UrlFilter[] {
  warnAboutMethods(filters, note);
  const converted: UrlFilter[] = [];

  for (const filter of filters) {
    const regex = asString(filter.urlRegex).trim();
    if (!isSupportedRegex(regex)) {
      note(`skipped exclude filter ${JSON.stringify(regex)}: not a supported regular expression`);
      continue;
    }
    converted.push(
      createUrlFilter('exclude', { pattern: regex, enabled: asBoolean(filter.enabled, true) }),
    );
  }

  if (converted.length > 0) {
    note('exclude filters now also skip lower-priority profiles');
  }
  return converted;
}

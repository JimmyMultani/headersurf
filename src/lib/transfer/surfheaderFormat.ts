import {
  PROFILE_COLORS,
  createHeaderRule,
  createProfile,
  createUrlFilter,
} from '../profiles/factories';
import type { Profile } from '../profiles/types';
import { asBoolean, asHexColor, asRecords, asString, isRecord, type JsonRecord } from './coerce';
import type { ImportResult } from './types';

export const EXPORT_FORMAT = 'surfheader';
export const EXPORT_VERSION = 1;

export interface SurfHeaderExport {
  format: typeof EXPORT_FORMAT;
  version: number;
  exportedAt: string;
  profiles: Profile[];
}

export function createExport(profiles: Profile[], now: Date = new Date()): SurfHeaderExport {
  return {
    format: EXPORT_FORMAT,
    version: EXPORT_VERSION,
    exportedAt: now.toISOString(),
    profiles,
  };
}

export function serializeExport(profiles: Profile[], now?: Date): string {
  return JSON.stringify(createExport(profiles, now), null, 2);
}

export function isSurfHeaderExport(data: unknown): data is JsonRecord {
  return isRecord(data) && data.format === EXPORT_FORMAT;
}

/**
 * Reads a SurfHeader export. Every field is re-validated and every id is
 * regenerated, so a hand-edited or duplicated file can't corrupt state.
 */
export function parseSurfHeaderExport(data: JsonRecord): ImportResult | { error: string } {
  const version = typeof data.version === 'number' ? data.version : NaN;
  if (!(version >= 1 && version <= EXPORT_VERSION)) {
    return {
      error: `This file uses export version ${String(data.version)}, which this version of SurfHeader can't read.`,
    };
  }

  const profiles = asRecords(data.profiles).map((raw, index) => sanitizeProfile(raw, index));
  return { profiles, warnings: [] };
}

function sanitizeProfile(raw: JsonRecord, index: number): Profile {
  const toRule = (rule: JsonRecord) =>
    createHeaderRule({
      enabled: asBoolean(rule.enabled, true),
      name: asString(rule.name),
      value: asString(rule.value),
      comment: asString(rule.comment),
      append: asBoolean(rule.append, false),
      sendEmptyValue: asBoolean(rule.sendEmptyValue, false),
    });

  return createProfile(index, {
    name: asString(raw.name).trim() || `Imported profile ${index + 1}`,
    shortTitle: asString(raw.shortTitle).trim().slice(0, 3) || String(index + 1),
    color: asHexColor(raw.color, PROFILE_COLORS[index % PROFILE_COLORS.length]!),
    alwaysOn: asBoolean(raw.alwaysOn, false),
    requestHeaders: asRecords(raw.requestHeaders).map(toRule),
    responseHeaders: asRecords(raw.responseHeaders).map(toRule),
    urlFilters: asRecords(raw.urlFilters)
      .filter((f) => f.type === 'include' || f.type === 'exclude')
      .map((f) =>
        createUrlFilter(f.type as 'include' | 'exclude', {
          enabled: asBoolean(f.enabled, true),
          pattern: asString(f.pattern),
        }),
      ),
  });
}

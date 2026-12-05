import { convertLegacyModHeader, isLegacyModHeaderExport } from './legacyModHeader';
import { isSurfHeaderExport, parseSurfHeaderExport } from './surfheaderFormat';
import type { ImportResult } from './types';

export type ParsedImport = ({ ok: true } & ImportResult) | { ok: false; error: string };

/**
 * Parses pasted or uploaded JSON as either a SurfHeader export or a legacy
 * ModHeader export. Nothing is fetched; the text is only read.
 */
export function parseImport(text: string): ParsedImport {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    return { ok: false, error: `That isn't valid JSON (${detail}).` };
  }

  let result: ImportResult | { error: string };
  if (isSurfHeaderExport(data)) {
    result = parseSurfHeaderExport(data);
  } else if (isLegacyModHeaderExport(data)) {
    result = convertLegacyModHeader(data);
  } else {
    return {
      ok: false,
      error: "This doesn't look like a SurfHeader or ModHeader export.",
    };
  }

  if ('error' in result) return { ok: false, error: result.error };
  if (result.profiles.length === 0) {
    return { ok: false, error: 'The file has no profiles to import.' };
  }
  return { ok: true, ...result };
}

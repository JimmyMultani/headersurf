import { describe, expect, it } from 'vitest';
import { createProfile } from '../profiles/factories';
import { parseImport } from './parseImport';
import { serializeExport } from './surfheaderFormat';

describe('parseImport', () => {
  it('reads a SurfHeader export', () => {
    const result = parseImport(serializeExport([createProfile(0, { name: 'Mine' })]));
    expect(result).toMatchObject({ ok: true, profiles: [{ name: 'Mine' }], warnings: [] });
  });

  it('reads a legacy ModHeader export', () => {
    const result = parseImport(JSON.stringify([{ title: 'Theirs', headers: [] }]));
    expect(result).toMatchObject({ ok: true, profiles: [{ name: 'Theirs' }] });
  });

  it('explains invalid JSON', () => {
    const result = parseImport('{not json');
    expect(result.ok).toBe(false);
    expect(result).toHaveProperty('error', expect.stringContaining("isn't valid JSON"));
  });

  it('rejects unrecognized JSON', () => {
    expect(parseImport('{"hello":"world"}')).toEqual({
      ok: false,
      error: "This doesn't look like a SurfHeader or ModHeader export.",
    });
  });

  it('rejects exports without profiles', () => {
    expect(parseImport('{"format":"surfheader","version":1,"profiles":[]}')).toEqual({
      ok: false,
      error: 'The file has no profiles to import.',
    });
  });

  it('passes through version errors', () => {
    const result = parseImport('{"format":"surfheader","version":99,"profiles":[]}');
    expect(result).toMatchObject({ ok: false, error: expect.stringContaining('version 99') });
  });
});

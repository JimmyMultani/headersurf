import { describe, expect, it } from 'vitest';
import { createHeaderRule, createProfile, createUrlFilter } from '../profiles/factories';
import { createExport, parseSurfHeaderExport, serializeExport } from './surfheaderFormat';

const profile = createProfile(0, {
  name: 'Staging',
  shortTitle: 'STG',
  color: '#8b5cf6',
  alwaysOn: true,
  requestHeaders: [createHeaderRule({ name: 'X-Env', value: 'staging', append: true })],
  responseHeaders: [createHeaderRule({ name: 'X-Frame-Options', sendEmptyValue: true })],
  urlFilters: [
    createUrlFilter('include', { pattern: '*://staging.test/*' }),
    createUrlFilter('exclude', { pattern: '/health$', enabled: false }),
  ],
});

describe('createExport', () => {
  it('wraps profiles with the format, version, and timestamp', () => {
    expect(createExport([profile], new Date('2026-12-05T12:00:00Z'))).toEqual({
      format: 'surfheader',
      version: 1,
      exportedAt: '2026-12-05T12:00:00.000Z',
      profiles: [profile],
    });
  });
});

describe('parseSurfHeaderExport', () => {
  it('round-trips profiles with fresh ids', () => {
    const data = JSON.parse(serializeExport([profile]));
    const result = parseSurfHeaderExport(data);
    if ('error' in result) throw new Error(result.error);

    const [imported] = result.profiles;
    const strip = (p: typeof profile) => ({
      ...p,
      id: '',
      requestHeaders: p.requestHeaders.map((r) => ({ ...r, id: '' })),
      responseHeaders: p.responseHeaders.map((r) => ({ ...r, id: '' })),
      urlFilters: p.urlFilters.map((f) => ({ ...f, id: '' })),
    });
    expect(strip(imported!)).toEqual(strip(profile));
    expect(imported!.id).not.toBe(profile.id);
    expect(result.warnings).toEqual([]);
  });

  it('rejects newer or missing versions', () => {
    expect(
      parseSurfHeaderExport({ format: 'surfheader', version: 2, profiles: [] }),
    ).toHaveProperty('error');
    expect(parseSurfHeaderExport({ format: 'surfheader', profiles: [] })).toHaveProperty('error');
  });

  it('repairs malformed fields instead of trusting them', () => {
    const result = parseSurfHeaderExport({
      format: 'surfheader',
      version: 1,
      profiles: [
        {
          name: '',
          shortTitle: 'TOOLONG',
          color: 'red',
          alwaysOn: 'yes',
          requestHeaders: [{ name: 'X-A', value: 5, enabled: 'no' }],
          urlFilters: [
            { type: 'include', pattern: 'a.test' },
            { type: 'bogus', pattern: 'b.test' },
          ],
        },
      ],
    });
    if ('error' in result) throw new Error(result.error);

    expect(result.profiles[0]).toMatchObject({
      name: 'Imported profile 1',
      shortTitle: 'TOO',
      color: '#0ea5e9',
      alwaysOn: false,
      requestHeaders: [{ name: 'X-A', value: '', enabled: true }],
      responseHeaders: [],
      urlFilters: [{ type: 'include', pattern: 'a.test' }],
    });
  });
});

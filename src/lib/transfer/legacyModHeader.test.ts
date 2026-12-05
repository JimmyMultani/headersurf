import { describe, expect, it } from 'vitest';
import { PROFILE_COLORS } from '../profiles/factories';
import { convertLegacyModHeader, isLegacyModHeaderExport } from './legacyModHeader';

/** Synthetic export in the legacy ModHeader shape (not real user data). */
const legacyExport = [
  {
    title: 'Local dev',
    shortTitle: 'DEV',
    backgroundColor: '#1E88E5',
    textColor: '#ffffff',
    alwaysOn: true,
    version: 2,
    headers: [
      { enabled: true, name: 'Authorization', value: 'Bearer test-token', comment: 'dev token' },
      { enabled: false, name: 'X-Debug', value: '1', comment: '' },
      { enabled: true, name: 'Accept-Language', value: 'fr', comment: '', appendMode: 'comma' },
    ],
    respHeaders: [{ enabled: true, name: 'Access-Control-Allow-Origin', value: '*', comment: '' }],
    urlFilters: [
      { enabled: true, urlRegex: '.*://localhost:3000/.*', comment: '' },
      { enabled: true, urlRegex: '/api/(users|teams)', comment: '' },
    ],
    excludeUrlFilters: [{ enabled: true, urlRegex: '/health$', comment: '' }],
    cookieHeaders: [{ enabled: true, name: 'session', value: 'x' }],
    urlReplacements: [],
  },
];

describe('isLegacyModHeaderExport', () => {
  it('recognizes a list or a single legacy profile', () => {
    expect(isLegacyModHeaderExport(legacyExport)).toBe(true);
    expect(isLegacyModHeaderExport(legacyExport[0])).toBe(true);
  });

  it('rejects other shapes', () => {
    expect(isLegacyModHeaderExport({ format: 'surfheader' })).toBe(false);
    expect(isLegacyModHeaderExport([1, 2])).toBe(false);
    expect(isLegacyModHeaderExport('text')).toBe(false);
  });
});

describe('convertLegacyModHeader', () => {
  const { profiles, warnings } = convertLegacyModHeader(legacyExport);
  const [profile] = profiles;

  it('maps profile settings', () => {
    expect(profiles).toHaveLength(1);
    expect(profile).toMatchObject({
      name: 'Local dev',
      shortTitle: 'DEV',
      color: '#1e88e5',
      alwaysOn: true,
    });
  });

  it('maps request and response headers, including disabled ones and comments', () => {
    expect(profile!.requestHeaders).toMatchObject([
      { enabled: true, name: 'Authorization', value: 'Bearer test-token', comment: 'dev token' },
      { enabled: false, name: 'X-Debug', value: '1' },
      { name: 'Accept-Language', append: true },
    ]);
    expect(profile!.responseHeaders).toMatchObject([
      { name: 'Access-Control-Allow-Origin', value: '*', append: false },
    ]);
  });

  it('converts include regexes to wildcards and keeps excludes as regexes', () => {
    expect(profile!.urlFilters).toMatchObject([
      { type: 'include', pattern: '*://localhost:3000/*', enabled: true },
      { type: 'exclude', pattern: '/health$', enabled: true },
    ]);
  });

  it('reports what it could not carry over', () => {
    expect(warnings).toEqual([
      '"Local dev": skipped 1 cookie modification (not supported yet)',
      '"Local dev": skipped include filter "/api/(users|teams)": "(" has no wildcard equivalent',
      '"Local dev": exclude filters now also skip lower-priority profiles',
    ]);
  });

  it('generates fresh, unique ids', () => {
    const ids = [
      profile!.id,
      ...profile!.requestHeaders.map((r) => r.id),
      ...profile!.urlFilters.map((f) => f.id),
    ];
    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe('convertLegacyModHeader edge cases', () => {
  it('applies older profile-level append and empty-value settings to every header', () => {
    const [profile] = convertLegacyModHeader({
      title: 'Old',
      appendMode: 'true',
      sendEmptyHeader: true,
      headers: [{ name: 'X-A', value: '' }],
    }).profiles;
    expect(profile!.requestHeaders[0]).toMatchObject({ append: true, sendEmptyValue: true });
  });

  it('fills in missing names, short titles, and invalid colors', () => {
    const [profile] = convertLegacyModHeader([{ headers: [], backgroundColor: 'blue' }]).profiles;
    expect(profile).toMatchObject({
      name: 'Imported profile 1',
      shortTitle: '1',
      color: PROFILE_COLORS[0],
    });
  });

  it('drops redundant includes when one matches every URL', () => {
    const { profiles } = convertLegacyModHeader({
      title: 'All',
      urlFilters: [{ urlRegex: '.*' }, { urlRegex: 'example\\.com' }],
    });
    expect(profiles[0]!.urlFilters).toEqual([]);
  });

  it('skips unsupported exclude regexes and request-method restrictions with notes', () => {
    const { profiles, warnings } = convertLegacyModHeader({
      title: 'P',
      excludeUrlFilters: [{ urlRegex: '^(?!https)', methods: ['GET'] }],
    });
    expect(profiles[0]!.urlFilters).toEqual([]);
    expect(warnings).toEqual([
      '"P": dropped request-method restrictions on URL filters (not supported yet)',
      '"P": skipped exclude filter "^(?!https)": not a supported regular expression',
    ]);
  });

  it('pluralizes skipped counts', () => {
    const { warnings } = convertLegacyModHeader({
      title: 'P',
      urlReplacements: [{ from: 'a' }, { from: 'b' }],
    });
    expect(warnings).toEqual(['"P": skipped 2 URL redirects (not supported yet)']);
  });

  it('notes filters saved in the oldest format', () => {
    const { warnings } = convertLegacyModHeader({ title: 'Ancient', filters: [{ type: 'urls' }] });
    expect(warnings).toEqual(['"Ancient": skipped filters saved in an old ModHeader format']);
  });

  it('ignores non-object entries and fields of the wrong type', () => {
    const { profiles } = convertLegacyModHeader([
      'junk',
      { title: 42, headers: [{ name: 7, value: null, enabled: 'yes' }, 'junk'] },
    ]);
    expect(profiles).toHaveLength(1);
    expect(profiles[0]!.name).toBe('Imported profile 1');
    expect(profiles[0]!.requestHeaders).toMatchObject([{ name: '', value: '', enabled: true }]);
  });
});

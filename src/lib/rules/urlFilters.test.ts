import { describe, expect, it } from 'vitest';
import { createUrlFilter } from '../profiles/factories';
import { getActivePatterns, isSupportedRegex, isValidUrlPattern } from './urlFilters';

describe('isValidUrlPattern', () => {
  it.each(['*://localhost:3000/*', 'localhost:3000', '||example.com^', '|https://api.', 'a*b'])(
    'accepts %s',
    (pattern) => {
      expect(isValidUrlPattern(pattern)).toBe(true);
    },
  );

  it.each(['', 'has space', 'café.com', '||*.example.com'])('rejects %j', (pattern) => {
    expect(isValidUrlPattern(pattern)).toBe(false);
  });
});

describe('isSupportedRegex', () => {
  it.each(['^https://admin\\.', '/health$', '\\.(png|jpg)$', '^http://localhost:\\d+/'])(
    'accepts %s',
    (pattern) => {
      expect(isSupportedRegex(pattern)).toBe(true);
    },
  );

  it.each([
    ['empty', ''],
    ['syntax error', '(unclosed'],
    ['lookahead', '^(?!https)'],
    ['negative lookbehind', '(?<!api)\\.example'],
    ['backreference', '(a)\\1'],
  ])('rejects %s', (_label, pattern) => {
    expect(isSupportedRegex(pattern)).toBe(false);
  });
});

describe('getActivePatterns', () => {
  const filters = [
    createUrlFilter('include', { pattern: ' *://localhost/* ' }),
    createUrlFilter('include', { pattern: 'disabled', enabled: false }),
    createUrlFilter('include', { pattern: 'has space' }),
    createUrlFilter('exclude', { pattern: '/health$' }),
    createUrlFilter('exclude', { pattern: '(?!x)' }),
  ];

  it('returns trimmed, enabled, valid patterns of the requested type', () => {
    expect(getActivePatterns(filters, 'include')).toEqual(['*://localhost/*']);
    expect(getActivePatterns(filters, 'exclude')).toEqual(['/health$']);
  });
});

import { describe, expect, it } from 'vitest';
import { regexToWildcard } from './regexToWildcard';

describe('regexToWildcard', () => {
  it.each([
    ['.*://localhost:3000/.*', '*://localhost:3000/*'],
    ['^https?://api\\.example\\.com/', '|http*://api.example.com/'],
    ['^http://localhost:\\d+/', '|http://localhost:*/'],
    ['example\\.com$', 'example.com|'],
    ['^https://example\\.com/.*$', '|https://example.com/*'],
    ['.*\\.example\\.com/api/.+', '*.example.com/api/*'],
    ['/users/[0-9]+/profile', '/users/*/profile'],
    ['/items/[^/]+/edit', '/items/*/edit'],
    ['example.com/a', 'example.com/a'],
    ['\\?debug=1', '?debug=1'],
    ['.*.*/x', '*/x'],
  ])('converts %s to %s', (regex, pattern) => {
    expect(regexToWildcard(regex)).toEqual({ ok: true, pattern });
  });

  it.each(['.*', '^.*$', '.+', '  .*  '])('reports %j as matching everything', (regex) => {
    expect(regexToWildcard(regex)).toEqual({ ok: true, matchesAll: true });
  });

  it.each([
    ['empty', ''],
    ['alternation', '/api/(users|teams)'],
    ['character class', '[a-z]+\\.test'],
    ['quantifier', 'ab{2}'],
    ['optional character', 'colou?r'],
    ['unsupported escape', '\\s+'],
    ['literal asterisk', 'a\\*b'],
    ['trailing backslash', 'abc\\'],
    ['mid-pattern anchor', 'a^b'],
    ['spaces', 'has space'],
  ])('refuses %s', (_label, regex) => {
    const result = regexToWildcard(regex);
    expect(result.ok).toBe(false);
    expect(result).toHaveProperty('reason');
  });
});

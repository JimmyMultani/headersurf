import { isValidUrlPattern } from '../rules/urlFilters';

export type WildcardConversion =
  { ok: true; pattern: string } | { ok: true; matchesAll: true } | { ok: false; reason: string };

/**
 * Regex fragments that mean "any run of characters" and translate to `*`.
 * Ordered so longer fragments match before their prefixes.
 */
const WILDCARD_FRAGMENTS = [
  '[^/]*?',
  '.*?',
  '.+?',
  '[^/]+',
  '[^/]*',
  '[0-9]+',
  '[0-9]*',
  '\\d+',
  '\\d*',
  '\\w+',
  '\\w*',
  '.*',
  '.+',
];

/** Characters that have special meaning in wildcard patterns and can't appear literally. */
const WILDCARD_SPECIALS = new Set(['*', '^', '|']);

/**
 * Best-effort translation of a URL regex (as used by legacy ModHeader filters)
 * into a `declarativeNetRequest` wildcard pattern.
 *
 * Handles the shapes people commonly write: `.*` and similar runs become `*`,
 * `^`/`$` become `|` anchors, `https?` becomes `http*`, and escaped characters
 * become literals. An unescaped `.` is treated as a literal dot, matching how
 * it's almost always meant in a URL. Anything else (groups, alternation,
 * character classes, quantifiers) is reported as unconvertible rather than
 * guessed at.
 *
 * Some translations are slightly broader than the regex (e.g. `.+` and
 * `https?`), never narrower in a way that would drop intended matches, except
 * for the literal-dot interpretation.
 */
export function regexToWildcard(regex: string): WildcardConversion {
  let source = regex.trim();
  if (source === '') return { ok: false, reason: 'the pattern is empty' };

  const anchoredStart = source.startsWith('^');
  if (anchoredStart) source = source.slice(1);
  const anchoredEnd = source.endsWith('$') && !source.endsWith('\\$');
  if (anchoredEnd) source = source.slice(0, -1);

  let out = '';
  let i = 0;
  while (i < source.length) {
    if (source.startsWith('https?', i)) {
      out += 'http*';
      i += 6;
      continue;
    }

    const fragment = WILDCARD_FRAGMENTS.find((f) => source.startsWith(f, i));
    if (fragment) {
      out += '*';
      i += fragment.length;
      continue;
    }

    const char = source[i]!;
    if (char === '\\') {
      const next = source[i + 1];
      if (next === undefined) return { ok: false, reason: 'it ends with a backslash' };
      if (/[A-Za-z0-9]/.test(next)) {
        return { ok: false, reason: `\\${next} has no wildcard equivalent` };
      }
      if (WILDCARD_SPECIALS.has(next)) {
        return { ok: false, reason: `a literal "${next}" can't be expressed as a wildcard` };
      }
      out += next;
      i += 2;
      continue;
    }

    if ('()[]{}|+?*^$'.includes(char)) {
      return { ok: false, reason: `"${char}" has no wildcard equivalent` };
    }

    out += char;
    i += 1;
  }

  out = out.replace(/\*{2,}/g, '*');
  if (out === '' || out === '*') return { ok: true, matchesAll: true };

  if (anchoredStart && !out.startsWith('*')) out = `|${out}`;
  if (anchoredEnd && !out.endsWith('*')) out = `${out}|`;

  if (!isValidUrlPattern(out)) {
    return { ok: false, reason: 'it contains spaces or non-ASCII characters' };
  }
  return { ok: true, pattern: out };
}

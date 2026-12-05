import type { UrlFilter, UrlFilterType } from '../profiles/types';

/** Printable ASCII without spaces, which is what `urlFilter` accepts. */
const PRINTABLE_ASCII = /^[\x21-\x7e]+$/;

/** RE2 has no lookarounds or backreferences. */
const UNSUPPORTED_REGEX = /\(\?<?[=!]|\\[1-9]/;

/**
 * Whether `pattern` is a usable include pattern for `declarativeNetRequest`'s
 * `urlFilter` (where `*` matches anything and the match can be anywhere in the
 * URL). The browser rejects non-ASCII patterns and ones starting with `||*`.
 */
export function isValidUrlPattern(pattern: string): boolean {
  return PRINTABLE_ASCII.test(pattern) && !pattern.startsWith('||*');
}

/**
 * Whether `pattern` is a regular expression the browser's RE2 engine accepts.
 * This catches syntax errors and the common unsupported features; the browser
 * remains the final judge.
 */
export function isSupportedRegex(pattern: string): boolean {
  if (pattern === '' || UNSUPPORTED_REGEX.test(pattern)) return false;
  try {
    new RegExp(pattern);
    return true;
  } catch {
    return false;
  }
}

export function isValidUrlFilterPattern(type: UrlFilterType, pattern: string): boolean {
  return type === 'include' ? isValidUrlPattern(pattern) : isSupportedRegex(pattern);
}

/** Enabled, valid patterns of one type, trimmed. Invalid ones would make the browser reject every rule. */
export function getActivePatterns(filters: UrlFilter[], type: UrlFilterType): string[] {
  return filters
    .filter((f) => f.enabled && f.type === type)
    .map((f) => f.pattern.trim())
    .filter((pattern) => isValidUrlFilterPattern(type, pattern));
}

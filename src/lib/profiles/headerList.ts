import { createHeaderRule, createId } from './factories';
import type { HeaderRule } from './types';

/** Pure helpers for editing a profile's list of header rows. */

export type HeaderRulePatch = Partial<Omit<HeaderRule, 'id'>>;

/** Appends `rule` (a new empty row by default). */
export function addRule(rules: HeaderRule[], rule: HeaderRule = createHeaderRule()): HeaderRule[] {
  return [...rules, rule];
}

export function updateRule(rules: HeaderRule[], id: string, patch: HeaderRulePatch): HeaderRule[] {
  return rules.map((r) => (r.id === id ? { ...r, ...patch } : r));
}

export function removeRule(rules: HeaderRule[], id: string): HeaderRule[] {
  return rules.filter((r) => r.id !== id);
}

/** Inserts `rule` at `index`, clamped to the list bounds. Used to undo a delete. */
export function insertRule(rules: HeaderRule[], rule: HeaderRule, index: number): HeaderRule[] {
  const at = Math.max(0, Math.min(index, rules.length));
  return [...rules.slice(0, at), rule, ...rules.slice(at)];
}

/** Inserts a copy (with a new id) directly below the original. */
export function duplicateRule(rules: HeaderRule[], id: string): HeaderRule[] {
  const index = rules.findIndex((r) => r.id === id);
  if (index === -1) return rules;
  return insertRule(rules, { ...rules[index]!, id: createId() }, index + 1);
}

/** Moves a row up (negative `offset`) or down. Out-of-range moves are ignored. */
export function moveRule(rules: HeaderRule[], id: string, offset: number): HeaderRule[] {
  const from = rules.findIndex((r) => r.id === id);
  const to = from + offset;
  if (from === -1 || to < 0 || to >= rules.length) return rules;
  const next = [...rules];
  const [rule] = next.splice(from, 1);
  next.splice(to, 0, rule!);
  return next;
}

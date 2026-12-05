import { describe, expect, it } from 'vitest';
import { createHeaderRule } from './factories';
import { addRule, duplicateRule, insertRule, moveRule, removeRule, updateRule } from './headerList';

const a = createHeaderRule({ name: 'A' });
const b = createHeaderRule({ name: 'B' });
const c = createHeaderRule({ name: 'C' });
const names = (rules: { name: string }[]) => rules.map((r) => r.name);

describe('addRule', () => {
  it('appends an empty enabled row', () => {
    const next = addRule([a]);
    expect(next).toHaveLength(2);
    expect(next[1]).toMatchObject({ name: '', value: '', enabled: true });
  });
});

describe('updateRule', () => {
  it('patches only the matching row', () => {
    const next = updateRule([a, b], b.id, { value: '1', enabled: false });
    expect(next[1]).toMatchObject({ name: 'B', value: '1', enabled: false });
    expect(next[0]).toBe(a);
  });
});

describe('removeRule', () => {
  it('removes the matching row', () => {
    expect(names(removeRule([a, b, c], b.id))).toEqual(['A', 'C']);
  });
});

describe('insertRule', () => {
  it('inserts at the given index', () => {
    expect(names(insertRule([a, c], b, 1))).toEqual(['A', 'B', 'C']);
  });

  it('clamps out-of-range indexes', () => {
    expect(names(insertRule([a], b, 5))).toEqual(['A', 'B']);
    expect(names(insertRule([a], b, -1))).toEqual(['B', 'A']);
  });
});

describe('duplicateRule', () => {
  it('inserts a copy with a new id below the original', () => {
    const next = duplicateRule([a, b], a.id);
    expect(names(next)).toEqual(['A', 'A', 'B']);
    expect(next[1]!.id).not.toBe(a.id);
  });

  it('ignores unknown ids', () => {
    const rules = [a];
    expect(duplicateRule(rules, 'missing')).toBe(rules);
  });
});

describe('moveRule', () => {
  it('moves a row up and down', () => {
    expect(names(moveRule([a, b, c], c.id, -1))).toEqual(['A', 'C', 'B']);
    expect(names(moveRule([a, b, c], a.id, 1))).toEqual(['B', 'A', 'C']);
  });

  it('ignores moves past either end', () => {
    const rules = [a, b];
    expect(moveRule(rules, a.id, -1)).toBe(rules);
    expect(moveRule(rules, b.id, 1)).toBe(rules);
  });
});

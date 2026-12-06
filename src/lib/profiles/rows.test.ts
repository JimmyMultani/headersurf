import { describe, expect, it } from 'vitest';
import { createHeaderRule, createUrlFilter } from './factories';
import { addRow, duplicateRow, insertRow, moveRow, removeRow, reorderRow, updateRow } from './rows';

const a = createHeaderRule({ name: 'A' });
const b = createHeaderRule({ name: 'B' });
const c = createHeaderRule({ name: 'C' });
const names = (rows: { name: string }[]) => rows.map((r) => r.name);

describe('addRow', () => {
  it('appends the given row', () => {
    const next = addRow([a], b);
    expect(names(next)).toEqual(['A', 'B']);
  });

  it('works for URL filters too', () => {
    const filter = createUrlFilter('include', { pattern: 'x' });
    expect(addRow([], filter)).toEqual([filter]);
  });
});

describe('updateRow', () => {
  it('patches only the matching row', () => {
    const next = updateRow([a, b], b.id, { value: '1', enabled: false });
    expect(next[1]).toMatchObject({ name: 'B', value: '1', enabled: false });
    expect(next[0]).toBe(a);
  });
});

describe('removeRow', () => {
  it('removes the matching row', () => {
    expect(names(removeRow([a, b, c], b.id))).toEqual(['A', 'C']);
  });
});

describe('insertRow', () => {
  it('inserts at the given index', () => {
    expect(names(insertRow([a, c], b, 1))).toEqual(['A', 'B', 'C']);
  });

  it('clamps out-of-range indexes', () => {
    expect(names(insertRow([a], b, 5))).toEqual(['A', 'B']);
    expect(names(insertRow([a], b, -1))).toEqual(['B', 'A']);
  });
});

describe('duplicateRow', () => {
  it('inserts a copy with a new id below the original', () => {
    const next = duplicateRow([a, b], a.id);
    expect(names(next)).toEqual(['A', 'A', 'B']);
    expect(next[1]!.id).not.toBe(a.id);
  });

  it('ignores unknown ids', () => {
    const rows = [a];
    expect(duplicateRow(rows, 'missing')).toBe(rows);
  });
});

describe('moveRow', () => {
  it('moves a row up and down', () => {
    expect(names(moveRow([a, b, c], c.id, -1))).toEqual(['A', 'C', 'B']);
    expect(names(moveRow([a, b, c], a.id, 1))).toEqual(['B', 'A', 'C']);
  });

  it('ignores moves past either end', () => {
    const rows = [a, b];
    expect(moveRow(rows, a.id, -1)).toBe(rows);
    expect(moveRow(rows, b.id, 1)).toBe(rows);
  });
});

describe('reorderRow', () => {
  it('moves a row down to the position of the row it was dropped on', () => {
    expect(names(reorderRow([a, b, c], a.id, c.id))).toEqual(['B', 'C', 'A']);
  });

  it('moves a row up to the position of the row it was dropped on', () => {
    expect(names(reorderRow([a, b, c], c.id, a.id))).toEqual(['C', 'A', 'B']);
  });

  it('ignores drops on itself or on unknown rows', () => {
    const rows = [a, b];
    expect(reorderRow(rows, a.id, a.id)).toBe(rows);
    expect(reorderRow(rows, a.id, 'missing')).toBe(rows);
    expect(reorderRow(rows, 'missing', b.id)).toBe(rows);
  });
});

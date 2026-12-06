import { createId } from './factories';

/** Pure helpers for editing a profile's rows (header rules or URL filters). */

export interface Row {
  id: string;
}

export type RowPatch<T extends Row> = Partial<Omit<T, 'id'>>;

export function addRow<T extends Row>(rows: T[], row: T): T[] {
  return [...rows, row];
}

export function updateRow<T extends Row>(rows: T[], id: string, patch: RowPatch<T>): T[] {
  return rows.map((r) => (r.id === id ? { ...r, ...patch } : r));
}

export function removeRow<T extends Row>(rows: T[], id: string): T[] {
  return rows.filter((r) => r.id !== id);
}

/** Inserts `row` at `index`, clamped to the list bounds. Used to undo a delete. */
export function insertRow<T extends Row>(rows: T[], row: T, index: number): T[] {
  const at = Math.max(0, Math.min(index, rows.length));
  return [...rows.slice(0, at), row, ...rows.slice(at)];
}

/** Inserts a copy (with a new id) directly below the original. */
export function duplicateRow<T extends Row>(rows: T[], id: string): T[] {
  const index = rows.findIndex((r) => r.id === id);
  if (index === -1) return rows;
  return insertRow(rows, { ...rows[index]!, id: createId() }, index + 1);
}

/** Moves the row `activeId` to the position of row `overId` (as when dropping a dragged row). */
export function reorderRow<T extends Row>(rows: T[], activeId: string, overId: string): T[] {
  const from = rows.findIndex((r) => r.id === activeId);
  const to = rows.findIndex((r) => r.id === overId);
  if (from === -1 || to === -1 || from === to) return rows;
  return moveRow(rows, activeId, to - from);
}

/** Moves a row up (negative `offset`) or down. Out-of-range moves are ignored. */
export function moveRow<T extends Row>(rows: T[], id: string, offset: number): T[] {
  const from = rows.findIndex((r) => r.id === id);
  const to = from + offset;
  if (from === -1 || to < 0 || to >= rows.length) return rows;
  const next = [...rows];
  const [row] = next.splice(from, 1);
  next.splice(to, 0, row!);
  return next;
}

import { useCallback, useState } from 'react';
import { createHeaderRule } from '@/lib/profiles/factories';
import {
  addRow,
  duplicateRow,
  insertRow,
  moveRow,
  removeRow,
  updateRow,
} from '@/lib/profiles/rows';
import type { HeaderRule } from '@/lib/profiles/types';
import type { HeaderDirection } from '@/lib/rules/headers';
import { HEADER_SUGGESTIONS } from '@/lib/rules/suggestions';
import HeaderRow from './HeaderRow';
import UndoToast from './UndoToast';

export interface HeaderEditorProps {
  rules: HeaderRule[];
  direction: HeaderDirection;
  onEdit: (edit: (rules: HeaderRule[]) => HeaderRule[]) => void;
}

interface DeletedRow {
  rule: HeaderRule;
  index: number;
}

/** Editable list of one profile's request or response headers. */
export default function HeaderEditor({ rules, direction, onEdit }: HeaderEditorProps) {
  const [focusRuleId, setFocusRuleId] = useState<string | null>(null);
  const [deleted, setDeleted] = useState<DeletedRow | null>(null);
  const dismissUndo = useCallback(() => setDeleted(null), []);
  const suggestionsId = `${direction}-header-suggestions`;

  const add = () => {
    const rule = createHeaderRule();
    onEdit((list) => addRow(list, rule));
    setFocusRuleId(rule.id);
  };

  const remove = (rule: HeaderRule, index: number) => {
    onEdit((list) => removeRow(list, rule.id));
    setDeleted({ rule, index });
  };

  const undo = () => {
    if (!deleted) return;
    onEdit((list) => insertRow(list, deleted.rule, deleted.index));
    setDeleted(null);
  };

  return (
    <>
      <datalist id={suggestionsId}>
        {HEADER_SUGGESTIONS[direction].map((name) => (
          <option key={name} value={name} />
        ))}
      </datalist>

      {rules.length === 0 ? (
        <p className="py-8 text-center text-slate-500 dark:text-slate-400">
          No {direction} headers in this profile yet.
        </p>
      ) : (
        <ul className="space-y-1.5">
          {rules.map((rule, index) => (
            <HeaderRow
              key={rule.id}
              rule={rule}
              direction={direction}
              suggestionsId={suggestionsId}
              canMoveUp={index > 0}
              canMoveDown={index < rules.length - 1}
              autoFocus={rule.id === focusRuleId}
              onChange={(patch) => onEdit((list) => updateRow(list, rule.id, patch))}
              onDuplicate={() => onEdit((list) => duplicateRow(list, rule.id))}
              onMove={(offset) => onEdit((list) => moveRow(list, rule.id, offset))}
              onRemove={() => remove(rule, index)}
            />
          ))}
        </ul>
      )}

      <button
        type="button"
        onClick={add}
        className="mt-2 rounded-md px-2 py-1 text-xs font-medium text-sky-700 hover:bg-sky-100 focus-visible:outline-2 focus-visible:outline-sky-500 dark:text-sky-400 dark:hover:bg-sky-500/10"
      >
        + Add {direction} header
      </button>

      {deleted && (
        <div className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center">
          <UndoToast
            key={deleted.rule.id}
            message={`Deleted ${deleted.rule.name.trim() || 'header'}`}
            onUndo={undo}
            onDismiss={dismissUndo}
          />
        </div>
      )}
    </>
  );
}

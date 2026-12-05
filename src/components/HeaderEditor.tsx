import { useCallback, useState } from 'react';
import { createHeaderRule } from '@/lib/profiles/factories';
import {
  addRule,
  duplicateRule,
  insertRule,
  moveRule,
  removeRule,
  updateRule,
} from '@/lib/profiles/headerList';
import type { HeaderListKey } from '@/lib/profiles/operations';
import type { HeaderRule, Profile } from '@/lib/profiles/types';
import type { HeaderDirection } from '@/lib/rules/headers';
import { HEADER_SUGGESTIONS } from '@/lib/rules/suggestions';
import HeaderRow from './HeaderRow';
import UndoToast from './UndoToast';

export interface HeaderEditorProps {
  profile: Profile;
  onEditList: (key: HeaderListKey, edit: (rules: HeaderRule[]) => HeaderRule[]) => void;
}

const TABS: { key: HeaderListKey; direction: HeaderDirection; label: string }[] = [
  { key: 'requestHeaders', direction: 'request', label: 'Request headers' },
  { key: 'responseHeaders', direction: 'response', label: 'Response headers' },
];

interface DeletedRow {
  key: HeaderListKey;
  rule: HeaderRule;
  index: number;
}

export default function HeaderEditor({ profile, onEditList }: HeaderEditorProps) {
  const [activeKey, setActiveKey] = useState<HeaderListKey>('requestHeaders');
  const [focusRuleId, setFocusRuleId] = useState<string | null>(null);
  const [deleted, setDeleted] = useState<DeletedRow | null>(null);
  const dismissUndo = useCallback(() => setDeleted(null), []);

  const tab = TABS.find((t) => t.key === activeKey)!;
  const rules = profile[activeKey];
  const suggestionsId = `${tab.direction}-header-suggestions`;

  const add = () => {
    const rule = createHeaderRule();
    onEditList(activeKey, (list) => addRule(list, rule));
    setFocusRuleId(rule.id);
  };

  const remove = (rule: HeaderRule, index: number) => {
    onEditList(activeKey, (list) => removeRule(list, rule.id));
    setDeleted({ key: activeKey, rule, index });
  };

  const undo = () => {
    if (!deleted) return;
    onEditList(deleted.key, (list) => insertRule(list, deleted.rule, deleted.index));
    setActiveKey(deleted.key);
    setDeleted(null);
  };

  return (
    <section className="relative flex min-h-0 flex-1 flex-col">
      <div
        role="tablist"
        aria-label="Header type"
        className="flex gap-4 border-b border-slate-200 px-4 dark:border-slate-800"
      >
        {TABS.map((t) => {
          const selected = t.key === activeKey;
          const count = profile[t.key].filter((r) => r.enabled && r.name.trim() !== '').length;
          return (
            <button
              key={t.key}
              type="button"
              role="tab"
              id={`${t.key}-tab`}
              aria-selected={selected}
              aria-controls={`${t.key}-panel`}
              onClick={() => setActiveKey(t.key)}
              className={`-mb-px border-b-2 py-2 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-sky-500 ${
                selected
                  ? 'border-sky-500 text-slate-900 dark:text-slate-100'
                  : 'border-transparent text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              {t.label}
              {count > 0 && (
                <span className="ml-1.5 rounded-full bg-slate-100 px-1.5 text-[10px] text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div
        role="tabpanel"
        id={`${activeKey}-panel`}
        aria-labelledby={`${activeKey}-tab`}
        className="min-h-0 flex-1 overflow-y-auto px-3 py-2"
      >
        <datalist id={suggestionsId}>
          {HEADER_SUGGESTIONS[tab.direction].map((name) => (
            <option key={name} value={name} />
          ))}
        </datalist>

        {rules.length === 0 ? (
          <div className="flex flex-col items-center gap-2 py-8 text-center text-slate-500 dark:text-slate-400">
            <p>No {tab.label.toLowerCase()} in this profile yet.</p>
          </div>
        ) : (
          <ul className="space-y-1.5">
            {rules.map((rule, index) => (
              <HeaderRow
                key={rule.id}
                rule={rule}
                direction={tab.direction}
                suggestionsId={suggestionsId}
                canMoveUp={index > 0}
                canMoveDown={index < rules.length - 1}
                autoFocus={rule.id === focusRuleId}
                onChange={(patch) =>
                  onEditList(activeKey, (list) => updateRule(list, rule.id, patch))
                }
                onDuplicate={() => onEditList(activeKey, (list) => duplicateRule(list, rule.id))}
                onMove={(offset) =>
                  onEditList(activeKey, (list) => moveRule(list, rule.id, offset))
                }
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
          + Add {tab.direction} header
        </button>
      </div>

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
    </section>
  );
}

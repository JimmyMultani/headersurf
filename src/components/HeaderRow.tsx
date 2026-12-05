import { useState } from 'react';
import type { HeaderRulePatch } from '@/lib/profiles/headerList';
import type { HeaderRule } from '@/lib/profiles/types';
import {
  canAppend,
  isValidHeaderName,
  isValidHeaderValue,
  type HeaderDirection,
} from '@/lib/rules/headers';
import Chip from './Chip';
import HeaderRowMenu from './HeaderRowMenu';
import Switch from './Switch';

export interface HeaderRowProps {
  rule: HeaderRule;
  direction: HeaderDirection;
  suggestionsId: string;
  canMoveUp: boolean;
  canMoveDown: boolean;
  autoFocus?: boolean;
  onChange: (patch: HeaderRulePatch) => void;
  onDuplicate: () => void;
  onMove: (offset: number) => void;
  onRemove: () => void;
}

const fieldClass =
  'min-w-0 rounded-md border border-transparent bg-transparent px-2 py-1 font-mono text-[13px] outline-none placeholder:font-sans placeholder:text-slate-400 hover:border-slate-200 focus:border-sky-500 focus:bg-white focus:ring-2 focus:ring-sky-500/30 aria-invalid:border-red-400 aria-invalid:ring-red-500/30 dark:hover:border-slate-700 dark:focus:bg-slate-900 dark:placeholder:text-slate-500';

export default function HeaderRow({
  rule,
  direction,
  suggestionsId,
  canMoveUp,
  canMoveDown,
  autoFocus,
  onChange,
  onDuplicate,
  onMove,
  onRemove,
}: HeaderRowProps) {
  const [showComment, setShowComment] = useState(rule.comment !== '');

  const name = rule.name.trim();
  const nameInvalid = name !== '' && !isValidHeaderName(name);
  const valueInvalid = !isValidHeaderValue(rule.value);
  const removes = isValidHeaderName(name) && rule.value === '' && !rule.sendEmptyValue;
  const appendFallsBack = rule.append && !removes && name !== '' && !canAppend(name, direction);

  const chips: { label: string; tone?: 'warn' }[] = [];
  if (removes) chips.push({ label: 'Removes header' });
  if (rule.sendEmptyValue) chips.push({ label: 'Sends empty value' });
  if (rule.append && !appendFallsBack && !removes) chips.push({ label: 'Appends' });
  if (appendFallsBack) chips.push({ label: "Replaces: can't append to this header", tone: 'warn' });

  const toggleComment = () => {
    if (showComment) onChange({ comment: '' });
    setShowComment(!showComment);
  };

  return (
    <li
      className={`rounded-lg border border-slate-200 bg-white transition-opacity dark:border-slate-800 dark:bg-slate-950 ${
        rule.enabled ? '' : 'opacity-55'
      }`}
    >
      <div className="flex items-center gap-1.5 p-1.5">
        <Switch
          checked={rule.enabled}
          onChange={(enabled) => onChange({ enabled })}
          label={`Enable ${name || 'header'}`}
        />
        <input
          aria-label="Header name"
          list={suggestionsId}
          value={rule.name}
          onChange={(e) => onChange({ name: e.target.value })}
          placeholder="Header name"
          aria-invalid={nameInvalid || undefined}
          title={
            nameInvalid
              ? "Header names can only contain letters, digits, and !#$%&'*+-.^_`|~"
              : undefined
          }
          spellCheck={false}
          autoFocus={autoFocus}
          className={`${fieldClass} w-40`}
        />
        <input
          aria-label="Header value"
          value={rule.value}
          onChange={(e) => onChange({ value: e.target.value })}
          placeholder={rule.sendEmptyValue ? 'Empty value' : 'Value'}
          aria-invalid={valueInvalid || undefined}
          spellCheck={false}
          className={`${fieldClass} flex-1`}
        />
        <HeaderRowMenu
          append={rule.append}
          sendEmptyValue={rule.sendEmptyValue}
          hasComment={showComment}
          canMoveUp={canMoveUp}
          canMoveDown={canMoveDown}
          onToggleAppend={(append) => onChange({ append })}
          onToggleSendEmptyValue={(sendEmptyValue) => onChange({ sendEmptyValue })}
          onToggleComment={toggleComment}
          onDuplicate={onDuplicate}
          onMove={onMove}
          onRemove={onRemove}
        />
      </div>
      {(chips.length > 0 || showComment || nameInvalid || valueInvalid) && (
        <div className="flex flex-wrap items-center gap-1.5 pr-1.5 pb-1.5 pl-12">
          {nameInvalid && <Chip tone="warn">Invalid name: row is ignored</Chip>}
          {valueInvalid && <Chip tone="warn">Line breaks aren't allowed: row is ignored</Chip>}
          {chips.map((chip) => (
            <Chip key={chip.label} tone={chip.tone}>
              {chip.label}
            </Chip>
          ))}
          {showComment && (
            <input
              aria-label="Comment"
              value={rule.comment}
              onChange={(e) => onChange({ comment: e.target.value })}
              placeholder="Comment"
              autoFocus={rule.comment === ''}
              className="min-w-24 flex-1 rounded-md border border-transparent bg-transparent px-2 py-0.5 text-xs text-slate-600 outline-none placeholder:text-slate-400 hover:border-slate-200 focus:border-sky-500 dark:text-slate-300 dark:hover:border-slate-700"
            />
          )}
        </div>
      )}
    </li>
  );
}

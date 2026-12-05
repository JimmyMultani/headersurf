import type { RowPatch } from '@/lib/profiles/rows';
import type { UrlFilter } from '@/lib/profiles/types';
import { isValidUrlFilterPattern } from '@/lib/rules/urlFilters';
import Chip from './Chip';
import Switch from './Switch';

export interface UrlFilterRowProps {
  filter: UrlFilter;
  placeholder: string;
  autoFocus?: boolean;
  onChange: (patch: RowPatch<UrlFilter>) => void;
  onRemove: () => void;
}

const INVALID_MESSAGE = {
  include: 'Invalid pattern (no spaces or non-ASCII characters): filter is ignored',
  exclude: 'Unsupported regex (no lookarounds or backreferences): filter is ignored',
} as const;

export default function UrlFilterRow({
  filter,
  placeholder,
  autoFocus,
  onChange,
  onRemove,
}: UrlFilterRowProps) {
  const pattern = filter.pattern.trim();
  const invalid = pattern !== '' && !isValidUrlFilterPattern(filter.type, pattern);

  return (
    <li
      className={`rounded-lg border border-slate-200 bg-white transition-opacity dark:border-slate-800 dark:bg-slate-950 ${
        filter.enabled ? '' : 'opacity-55'
      }`}
    >
      <div className="flex items-center gap-1.5 p-1.5">
        <Switch
          checked={filter.enabled}
          onChange={(enabled) => onChange({ enabled })}
          label={`Enable ${filter.type} filter ${pattern}`.trim()}
        />
        <input
          aria-label={filter.type === 'include' ? 'Include pattern' : 'Exclude regex'}
          value={filter.pattern}
          onChange={(e) => onChange({ pattern: e.target.value })}
          placeholder={placeholder}
          aria-invalid={invalid || undefined}
          spellCheck={false}
          autoFocus={autoFocus}
          className="min-w-0 flex-1 rounded-md border border-transparent bg-transparent px-2 py-1 font-mono text-[13px] outline-none placeholder:font-sans placeholder:text-slate-400 hover:border-slate-200 focus:border-sky-500 focus:bg-white focus:ring-2 focus:ring-sky-500/30 aria-invalid:border-red-400 dark:hover:border-slate-700 dark:focus:bg-slate-900 dark:placeholder:text-slate-500"
        />
        <button
          type="button"
          onClick={onRemove}
          aria-label="Remove filter"
          className="flex size-7 shrink-0 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 hover:text-red-600 focus-visible:outline-2 focus-visible:outline-sky-500 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-red-400"
        >
          ×
        </button>
      </div>
      {invalid && (
        <div className="pr-1.5 pb-1.5 pl-12">
          <Chip tone="warn">{INVALID_MESSAGE[filter.type]}</Chip>
        </div>
      )}
    </li>
  );
}

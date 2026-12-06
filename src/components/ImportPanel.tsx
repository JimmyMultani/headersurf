import { useState, type ChangeEvent } from 'react';
import type { Profile } from '@/lib/profiles/types';
import { parseImport } from '@/lib/transfer/parseImport';

export interface ImportPanelProps {
  onImport: (profiles: Profile[]) => void;
}

type Outcome =
  | { kind: 'idle' }
  | { kind: 'error'; message: string }
  | { kind: 'imported'; count: number; warnings: string[] };

export default function ImportPanel({ onImport }: ImportPanelProps) {
  const [text, setText] = useState('');
  const [outcome, setOutcome] = useState<Outcome>({ kind: 'idle' });

  const runImport = () => {
    const result = parseImport(text);
    if (!result.ok) {
      setOutcome({ kind: 'error', message: result.error });
      return;
    }
    onImport(result.profiles);
    setOutcome({ kind: 'imported', count: result.profiles.length, warnings: result.warnings });
    setText('');
  };

  const readFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    try {
      setText(await file.text());
      setOutcome({ kind: 'idle' });
    } catch (error) {
      setOutcome({
        kind: 'error',
        message: `Couldn't read ${file.name}: ${error instanceof Error ? error.message : String(error)}`,
      });
    }
  };

  return (
    <div className="space-y-3">
      <p className="text-slate-600 dark:text-slate-300">
        Paste a SurfHeader or legacy ModHeader export. Imported profiles are added alongside your
        existing ones.
      </p>
      <label className="block">
        <span className="sr-only">Export JSON</span>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder='{"format": "surfheader", ...} or [{"title": "...", "headers": [...]}]'
          spellCheck={false}
          rows={6}
          className="w-full resize-none rounded-md border border-slate-300 bg-white p-2 font-mono text-xs outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-500/30 dark:border-slate-700 dark:bg-slate-900"
        />
      </label>
      <div className="flex items-center justify-between gap-2">
        <label className="text-xs text-slate-500 dark:text-slate-400">
          <span className="cursor-pointer font-medium text-sky-700 hover:underline dark:text-sky-400">
            Choose a file…
          </span>
          <input
            type="file"
            accept="application/json,.json"
            onChange={readFile}
            className="sr-only"
          />
          <span className="block text-[11px]">
            In the Firefox popup this closes it; use Open in tab instead.
          </span>
        </label>
        <button
          type="button"
          onClick={runImport}
          disabled={text.trim() === ''}
          className="rounded-md bg-sky-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-sky-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Import
        </button>
      </div>

      {outcome.kind === 'error' && (
        <p role="alert" className="text-xs text-red-600 dark:text-red-400">
          {outcome.message}
        </p>
      )}
      {outcome.kind === 'imported' && (
        <div role="status" className="space-y-1 text-xs">
          <p className="font-medium text-emerald-700 dark:text-emerald-400">
            Imported {outcome.count} {outcome.count === 1 ? 'profile' : 'profiles'}.
          </p>
          {outcome.warnings.length > 0 && (
            <>
              <p className="text-amber-800 dark:text-amber-300">
                Some things couldn't be imported:
              </p>
              <ul className="max-h-24 list-disc space-y-0.5 overflow-y-auto pl-4 text-slate-600 dark:text-slate-300">
                {outcome.warnings.map((warning) => (
                  <li key={warning}>{warning}</li>
                ))}
              </ul>
            </>
          )}
        </div>
      )}
    </div>
  );
}

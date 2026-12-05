import * as Dialog from '@radix-ui/react-dialog';
import { useState } from 'react';
import type { Profile } from '@/lib/profiles/types';
import ExportPanel from './ExportPanel';
import ImportPanel from './ImportPanel';

export interface TransferDialogProps {
  profiles: Profile[];
  onImport: (profiles: Profile[]) => void;
}

type Mode = 'import' | 'export';

/** Dialog for importing and exporting profiles as JSON. */
export default function TransferDialog({ profiles, onImport }: TransferDialogProps) {
  const [mode, setMode] = useState<Mode>('import');

  return (
    <Dialog.Root>
      <Dialog.Trigger className="w-full rounded-lg px-2 py-1.5 text-left text-xs font-medium text-slate-600 hover:bg-slate-200/60 focus-visible:outline-2 focus-visible:outline-sky-500 dark:text-slate-300 dark:hover:bg-slate-800/60">
        Import / Export
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-slate-950/40" />
        <Dialog.Content className="fixed top-1/2 left-1/2 z-50 w-[440px] max-w-[calc(100vw-2rem)] -translate-x-1/2 -translate-y-1/2 rounded-xl bg-white p-4 text-sm text-slate-900 shadow-xl dark:bg-slate-900 dark:text-slate-100">
          <div className="mb-3 flex items-center justify-between">
            <Dialog.Title className="font-semibold">Import / Export profiles</Dialog.Title>
            <Dialog.Close
              aria-label="Close"
              className="flex size-7 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-sky-500 dark:text-slate-400 dark:hover:bg-slate-800"
            >
              ×
            </Dialog.Close>
          </div>
          <Dialog.Description className="sr-only">
            Import profiles from JSON or export your profiles.
          </Dialog.Description>

          <div
            role="tablist"
            aria-label="Import or export"
            className="mb-3 inline-flex rounded-lg bg-slate-100 p-0.5 dark:bg-slate-800"
          >
            {(['import', 'export'] as const).map((m) => (
              <button
                key={m}
                type="button"
                role="tab"
                aria-selected={mode === m}
                onClick={() => setMode(m)}
                className={`rounded-md px-3 py-1 text-xs font-medium capitalize focus-visible:outline-2 focus-visible:outline-sky-500 ${
                  mode === m
                    ? 'bg-white shadow-sm dark:bg-slate-700'
                    : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                {m}
              </button>
            ))}
          </div>

          <div role="tabpanel">
            {mode === 'import' ? (
              <ImportPanel onImport={onImport} />
            ) : (
              <ExportPanel profiles={profiles} />
            )}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

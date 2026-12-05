import { useState } from 'react';
import type { Profile } from '@/lib/profiles/types';
import { serializeExport } from '@/lib/transfer/surfheaderFormat';

export interface ExportPanelProps {
  profiles: Profile[];
}

type CopyStatus = { kind: 'idle' } | { kind: 'copied' } | { kind: 'error'; message: string };

const buttonClass =
  'rounded-md px-3 py-1.5 text-xs font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500';

function downloadJson(json: string, filename: string) {
  const url = URL.createObjectURL(new Blob([json], { type: 'application/json' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export default function ExportPanel({ profiles }: ExportPanelProps) {
  const [status, setStatus] = useState<CopyStatus>({ kind: 'idle' });
  const count = profiles.length;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(serializeExport(profiles));
      setStatus({ kind: 'copied' });
    } catch (error) {
      setStatus({
        kind: 'error',
        message: error instanceof Error ? error.message : String(error),
      });
    }
  };

  const download = () => {
    const date = new Date().toISOString().slice(0, 10);
    downloadJson(serializeExport(profiles), `surfheader-profiles-${date}.json`);
  };

  return (
    <div className="space-y-3">
      <p className="text-slate-600 dark:text-slate-300">
        Exports all {count} {count === 1 ? 'profile' : 'profiles'}, including headers and URL
        filters, as JSON you can import into SurfHeader on another browser.
      </p>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={copy}
          className={`${buttonClass} bg-sky-600 text-white hover:bg-sky-700`}
        >
          Copy JSON
        </button>
        <button
          type="button"
          onClick={download}
          className={`${buttonClass} text-sky-700 ring-1 ring-sky-600/40 hover:bg-sky-50 dark:text-sky-400 dark:hover:bg-sky-500/10`}
        >
          Download .json
        </button>
        {status.kind === 'copied' && (
          <span role="status" className="text-xs text-emerald-700 dark:text-emerald-400">
            Copied to clipboard
          </span>
        )}
      </div>
      {status.kind === 'error' && (
        <p role="alert" className="text-xs text-red-600 dark:text-red-400">
          Couldn't copy: {status.message}
        </p>
      )}
    </div>
  );
}

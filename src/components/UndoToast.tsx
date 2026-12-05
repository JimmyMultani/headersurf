import { useEffect } from 'react';

export interface UndoToastProps {
  message: string;
  onUndo: () => void;
  onDismiss: () => void;
  durationMs?: number;
}

/** Transient "undo" notice. Re-mount it (via `key`) to restart the timer. */
export default function UndoToast({
  message,
  onUndo,
  onDismiss,
  durationMs = 6000,
}: UndoToastProps) {
  useEffect(() => {
    const timer = setTimeout(onDismiss, durationMs);
    return () => clearTimeout(timer);
  }, [onDismiss, durationMs]);

  return (
    <div
      role="status"
      className="pointer-events-auto flex items-center gap-3 rounded-lg bg-slate-900 px-3 py-2 text-xs text-white shadow-lg dark:bg-slate-100 dark:text-slate-900"
    >
      <span>{message}</span>
      <button
        type="button"
        onClick={onUndo}
        className="font-semibold text-sky-300 hover:underline focus-visible:outline-2 focus-visible:outline-sky-400 dark:text-sky-700"
      >
        Undo
      </button>
    </div>
  );
}

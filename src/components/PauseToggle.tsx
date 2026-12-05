export interface PauseToggleProps {
  paused: boolean;
  onToggle: () => void;
}

export default function PauseToggle({ paused, onToggle }: PauseToggleProps) {
  return (
    <button
      type="button"
      aria-pressed={paused}
      onClick={onToggle}
      title={paused ? 'Resume header changes (Alt+Shift+P)' : 'Pause header changes (Alt+Shift+P)'}
      className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500 ${
        paused
          ? 'bg-amber-100 text-amber-800 hover:bg-amber-200 dark:bg-amber-500/15 dark:text-amber-300 dark:hover:bg-amber-500/25'
          : 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200 dark:bg-emerald-500/15 dark:text-emerald-300 dark:hover:bg-emerald-500/25'
      }`}
    >
      <span
        aria-hidden
        className={`size-2 rounded-full ${paused ? 'bg-amber-500' : 'bg-emerald-500'}`}
      />
      {paused ? 'Paused' : 'Active'}
    </button>
  );
}

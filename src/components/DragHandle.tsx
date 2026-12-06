import type { ComponentProps } from 'react';

export interface DragHandleProps extends ComponentProps<'button'> {
  /** Announced to screen readers, e.g. "Reorder X-Debug". */
  label: string;
}

/**
 * Grip that starts a drag. Spread a sortable's attributes and listeners onto it; it also supports
 * keyboard reordering (Space to pick up, arrows to move, Space to drop).
 */
export default function DragHandle({ label, className = '', ...props }: DragHandleProps) {
  return (
    <button
      type="button"
      aria-label={label}
      title="Drag to reorder"
      className={`flex h-7 w-4 shrink-0 cursor-grab touch-none items-center justify-center rounded text-slate-400 hover:bg-slate-100 hover:text-slate-600 focus-visible:outline-2 focus-visible:outline-sky-500 active:cursor-grabbing dark:text-slate-500 dark:hover:bg-slate-800 dark:hover:text-slate-300 ${className}`}
      {...props}
    >
      <svg aria-hidden width="8" height="14" viewBox="0 0 8 14" fill="currentColor">
        <circle cx="2" cy="2" r="1.25" />
        <circle cx="6" cy="2" r="1.25" />
        <circle cx="2" cy="7" r="1.25" />
        <circle cx="6" cy="7" r="1.25" />
        <circle cx="2" cy="12" r="1.25" />
        <circle cx="6" cy="12" r="1.25" />
      </svg>
    </button>
  );
}

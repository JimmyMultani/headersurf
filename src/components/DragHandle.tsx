import { GripVertical } from 'lucide-react';
import type { ComponentProps } from 'react';
import WithTooltip from './WithTooltip';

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
    <WithTooltip label="Drag to reorder">
      <button
        type="button"
        aria-label={label}
        className={`flex h-7 w-4 shrink-0 cursor-grab touch-none items-center justify-center rounded text-slate-400 hover:bg-slate-100 hover:text-slate-600 focus-visible:outline-2 focus-visible:outline-sky-500 active:cursor-grabbing dark:text-slate-500 dark:hover:bg-slate-800 dark:hover:text-slate-300 ${className}`}
        {...props}
      >
        <GripVertical aria-hidden size={14} />
      </button>
    </WithTooltip>
  );
}

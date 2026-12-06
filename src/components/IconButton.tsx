import type { ComponentProps } from 'react';
import WithTooltip from './WithTooltip';

export interface IconButtonProps extends Omit<ComponentProps<'button'>, 'aria-label'> {
  /** Names the action for screen readers and in the tooltip. */
  label: string;
  tooltipSide?: 'top' | 'right' | 'bottom' | 'left';
}

/**
 * A button that shows only an icon, labelled by a tooltip. `disabled` is applied as
 * `aria-disabled` so the tooltip can still explain why the action isn't available.
 */
export default function IconButton({
  label,
  tooltipSide,
  disabled,
  onClick,
  className = '',
  children,
  ...props
}: IconButtonProps) {
  return (
    <WithTooltip label={label} side={tooltipSide}>
      <button
        type="button"
        aria-label={label}
        aria-disabled={disabled || undefined}
        onClick={disabled ? undefined : onClick}
        className={`inline-flex size-7 shrink-0 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-sky-500 aria-disabled:cursor-not-allowed aria-disabled:opacity-40 aria-disabled:hover:bg-transparent dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200 ${className}`}
        {...props}
      >
        {children}
      </button>
    </WithTooltip>
  );
}

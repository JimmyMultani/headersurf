import * as Tooltip from '@radix-ui/react-tooltip';
import type { ReactElement } from 'react';

export interface WithTooltipProps {
  label: string;
  /** A single focusable element (it receives the trigger props). */
  children: ReactElement;
  side?: 'top' | 'right' | 'bottom' | 'left';
}

/**
 * Shows `label` in a tooltip when the child is hovered or keyboard-focused. Brings its own
 * provider, so it works anywhere without app-level setup.
 */
export default function WithTooltip({ label, children, side = 'top' }: WithTooltipProps) {
  return (
    <Tooltip.Provider delayDuration={300}>
      <Tooltip.Root>
        <Tooltip.Trigger asChild>{children}</Tooltip.Trigger>
        <Tooltip.Portal>
          <Tooltip.Content
            side={side}
            sideOffset={6}
            className="z-50 rounded-md bg-slate-900 px-2 py-1 text-xs font-medium text-white shadow-md select-none dark:bg-slate-100 dark:text-slate-900"
          >
            {label}
            <Tooltip.Arrow className="fill-slate-900 dark:fill-slate-100" />
          </Tooltip.Content>
        </Tooltip.Portal>
      </Tooltip.Root>
    </Tooltip.Provider>
  );
}

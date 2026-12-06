import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import { Ellipsis } from 'lucide-react';
import WithTooltip from './WithTooltip';

export interface HeaderRowMenuProps {
  append: boolean;
  sendEmptyValue: boolean;
  hasComment: boolean;
  canMoveUp: boolean;
  canMoveDown: boolean;
  onToggleAppend: (append: boolean) => void;
  onToggleSendEmptyValue: (sendEmptyValue: boolean) => void;
  onToggleComment: () => void;
  onDuplicate: () => void;
  onMove: (offset: number) => void;
  onRemove: () => void;
}

const itemClass =
  'flex cursor-default items-center gap-2 rounded-md px-2 py-1.5 outline-none select-none data-[disabled]:opacity-40 data-[highlighted]:bg-slate-100 dark:data-[highlighted]:bg-slate-800';
const plainItemClass = `${itemClass} pl-7`;
const checkClass = 'w-3 text-sky-600 dark:text-sky-400';
const separatorClass = 'my-1 h-px bg-slate-200 dark:bg-slate-700';

export default function HeaderRowMenu({
  append,
  sendEmptyValue,
  hasComment,
  canMoveUp,
  canMoveDown,
  onToggleAppend,
  onToggleSendEmptyValue,
  onToggleComment,
  onDuplicate,
  onMove,
  onRemove,
}: HeaderRowMenuProps) {
  return (
    <DropdownMenu.Root>
      <WithTooltip label="Header options">
        <DropdownMenu.Trigger
          aria-label="Header options"
          className="flex size-7 shrink-0 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-sky-500 data-[state=open]:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 dark:data-[state=open]:bg-slate-800"
        >
          <Ellipsis aria-hidden size={16} />
        </DropdownMenu.Trigger>
      </WithTooltip>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="end"
          sideOffset={4}
          className="z-50 min-w-48 rounded-lg border border-slate-200 bg-white p-1 text-sm text-slate-900 shadow-lg dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
        >
          <DropdownMenu.CheckboxItem
            checked={append}
            onCheckedChange={onToggleAppend}
            className={itemClass}
          >
            <span aria-hidden className={checkClass}>
              {append ? '✓' : ''}
            </span>
            Append to existing value
          </DropdownMenu.CheckboxItem>
          <DropdownMenu.CheckboxItem
            checked={sendEmptyValue}
            onCheckedChange={onToggleSendEmptyValue}
            className={itemClass}
          >
            <span aria-hidden className={checkClass}>
              {sendEmptyValue ? '✓' : ''}
            </span>
            Send empty value
          </DropdownMenu.CheckboxItem>
          <DropdownMenu.Item onSelect={onToggleComment} className={plainItemClass}>
            {hasComment ? 'Remove comment' : 'Add comment'}
          </DropdownMenu.Item>
          <DropdownMenu.Separator className={separatorClass} />
          <DropdownMenu.Item onSelect={onDuplicate} className={plainItemClass}>
            Duplicate
          </DropdownMenu.Item>
          <DropdownMenu.Item
            onSelect={() => onMove(-1)}
            disabled={!canMoveUp}
            className={plainItemClass}
          >
            Move up
          </DropdownMenu.Item>
          <DropdownMenu.Item
            onSelect={() => onMove(1)}
            disabled={!canMoveDown}
            className={plainItemClass}
          >
            Move down
          </DropdownMenu.Item>
          <DropdownMenu.Separator className={separatorClass} />
          <DropdownMenu.Item
            onSelect={onRemove}
            className={`${plainItemClass} text-red-600 dark:text-red-400`}
          >
            Delete
          </DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}

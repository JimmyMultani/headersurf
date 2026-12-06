import { X } from 'lucide-react';
import { useState } from 'react';
import IconButton from './IconButton';

export interface DeleteProfileButtonProps {
  disabled: boolean;
  onConfirm: () => void;
}

/**
 * Two-step delete: the first click asks for confirmation inline. Native
 * `confirm()` dialogs don't work in extension popups.
 */
export default function DeleteProfileButton({ disabled, onConfirm }: DeleteProfileButtonProps) {
  const [confirming, setConfirming] = useState(false);

  if (confirming) {
    return (
      <div className="flex items-center gap-1 text-xs">
        <span className="text-slate-600 dark:text-slate-300">Delete profile?</span>
        <button
          type="button"
          onClick={() => {
            setConfirming(false);
            onConfirm();
          }}
          className="rounded-md bg-red-600 px-2 py-1 font-medium text-white hover:bg-red-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-500"
        >
          Delete
        </button>
        <button
          type="button"
          onClick={() => setConfirming(false)}
          className="rounded-md px-2 py-1 font-medium text-slate-600 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-sky-500 dark:text-slate-300 dark:hover:bg-slate-800"
        >
          Cancel
        </button>
      </div>
    );
  }

  return (
    <IconButton
      label={disabled ? "Can't delete the last profile" : 'Delete profile'}
      disabled={disabled}
      onClick={() => setConfirming(true)}
      className="hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-500/10 dark:hover:text-red-400"
    >
      <X aria-hidden size={16} />
    </IconButton>
  );
}

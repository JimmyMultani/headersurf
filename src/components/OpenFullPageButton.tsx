export interface OpenFullPageButtonProps {
  onOpen: () => void;
}

/** Opens SurfHeader in a full browser tab. */
export default function OpenFullPageButton({ onOpen }: OpenFullPageButtonProps) {
  return (
    <button
      type="button"
      onClick={onOpen}
      title="Open SurfHeader in a tab"
      className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-slate-600 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-sky-500 dark:text-slate-300 dark:hover:bg-slate-800"
    >
      Open in tab
      <span aria-hidden>↗</span>
    </button>
  );
}

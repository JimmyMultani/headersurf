export interface HostAccessBannerProps {
  onGrant: () => void;
  error?: string;
}

/** Explains that header changes need site access, with a button to grant it. */
export default function HostAccessBanner({ onGrant, error }: HostAccessBannerProps) {
  return (
    <div
      role="alert"
      className="flex items-start gap-3 border-b border-amber-200 bg-amber-50 px-4 py-2.5 text-xs dark:border-amber-500/20 dark:bg-amber-500/10"
    >
      <div className="min-w-0 flex-1 space-y-0.5">
        <p className="font-semibold text-amber-900 dark:text-amber-200">
          SurfHeader needs access to websites
        </p>
        <p className="text-amber-800 dark:text-amber-300/90">
          Your browser needs your permission before header changes can apply. SurfHeader never reads
          page content or your traffic.
        </p>
        {error && <p className="text-red-700 dark:text-red-400">{error}</p>}
      </div>
      <button
        type="button"
        onClick={onGrant}
        className="shrink-0 rounded-md bg-amber-600 px-3 py-1.5 font-medium text-white hover:bg-amber-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500"
      >
        Grant access
      </button>
    </div>
  );
}

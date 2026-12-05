import type { Profile } from '@/lib/profiles/types';

export interface ProfileListItemProps {
  profile: Profile;
  selected: boolean;
  onSelect: () => void;
}

export default function ProfileListItem({ profile, selected, onSelect }: ProfileListItemProps) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-current={selected ? 'true' : undefined}
      className={`flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-sky-500 ${
        selected
          ? 'bg-white shadow-sm ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700'
          : 'hover:bg-slate-200/60 dark:hover:bg-slate-800/60'
      }`}
    >
      <span
        aria-hidden
        className="flex size-6 shrink-0 items-center justify-center rounded-md text-[10px] font-bold text-white"
        // Profile colors are user data, so they can't be static Tailwind classes.
        style={{ backgroundColor: profile.color }}
      >
        {profile.shortTitle}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate font-medium">{profile.name || 'Untitled'}</span>
        {profile.alwaysOn && (
          <span className="block text-[10px] uppercase tracking-wide text-slate-500 dark:text-slate-400">
            Always on
          </span>
        )}
      </span>
    </button>
  );
}

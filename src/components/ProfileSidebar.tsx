import type { ReactNode } from 'react';
import type { Profile } from '@/lib/profiles/types';
import ProfileListItem from './ProfileListItem';

export interface ProfileSidebarProps {
  profiles: Profile[];
  selectedProfileId: string;
  onSelect: (id: string) => void;
  onAdd: () => void;
  /** Extra actions rendered side by side below "New profile" (typically icon buttons). */
  footer?: ReactNode;
}

export default function ProfileSidebar({
  profiles,
  selectedProfileId,
  onSelect,
  onAdd,
  footer,
}: ProfileSidebarProps) {
  return (
    <nav
      aria-label="Profiles"
      className="flex w-44 shrink-0 flex-col border-r border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-900"
    >
      <h2 className="px-3 pt-3 pb-1 text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
        Profiles
      </h2>
      <ul className="flex-1 space-y-0.5 overflow-y-auto px-2">
        {profiles.map((profile) => (
          <li key={profile.id}>
            <ProfileListItem
              profile={profile}
              selected={profile.id === selectedProfileId}
              onSelect={() => onSelect(profile.id)}
            />
          </li>
        ))}
      </ul>
      <div className="space-y-1 border-t border-slate-200 p-2 dark:border-slate-800">
        <button
          type="button"
          onClick={onAdd}
          className="w-full rounded-lg px-2 py-1.5 text-left font-medium text-sky-700 hover:bg-sky-100 focus-visible:outline-2 focus-visible:outline-sky-500 dark:text-sky-400 dark:hover:bg-sky-500/10"
        >
          + New profile
        </button>
        {footer && <div className="flex items-center gap-1 px-1">{footer}</div>}
      </div>
    </nav>
  );
}

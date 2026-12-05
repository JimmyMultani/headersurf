import type { ProfilePatch } from '@/lib/profiles/operations';
import type { Profile } from '@/lib/profiles/types';
import ColorPicker from './ColorPicker';
import DeleteProfileButton from './DeleteProfileButton';
import Switch from './Switch';

export interface ProfileSettingsProps {
  profile: Profile;
  canDelete: boolean;
  onChange: (patch: ProfilePatch) => void;
  onDelete: () => void;
}

const inputClass =
  'rounded-md border border-slate-300 bg-white px-2 py-1 outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-500/30 dark:border-slate-700 dark:bg-slate-900';

export default function ProfileSettings({
  profile,
  canDelete,
  onChange,
  onDelete,
}: ProfileSettingsProps) {
  return (
    <section
      aria-label="Profile settings"
      className="space-y-3 border-b border-slate-200 px-4 py-3 dark:border-slate-800"
    >
      <div className="flex items-end gap-2">
        <label className="flex min-w-0 flex-1 flex-col gap-1">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Name</span>
          <input
            value={profile.name}
            onChange={(e) => onChange({ name: e.target.value })}
            placeholder="Untitled"
            className={`${inputClass} font-semibold`}
          />
        </label>
        <label className="flex w-16 flex-col gap-1">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Badge</span>
          <input
            value={profile.shortTitle}
            onChange={(e) => onChange({ shortTitle: e.target.value })}
            maxLength={3}
            className={`${inputClass} text-center`}
          />
        </label>
      </div>
      <div className="flex items-center justify-between gap-3">
        <ColorPicker value={profile.color} onChange={(color) => onChange({ color })} />
        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-300">
            <Switch
              checked={profile.alwaysOn}
              onChange={(alwaysOn) => onChange({ alwaysOn })}
              label="Always on"
            />
            Always on
          </label>
          <DeleteProfileButton key={profile.id} disabled={!canDelete} onConfirm={onDelete} />
        </div>
      </div>
    </section>
  );
}

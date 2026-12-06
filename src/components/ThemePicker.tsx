import { Monitor, Moon, Sun, type LucideIcon } from 'lucide-react';
import { THEME_PREFERENCES, type ThemePreference } from '@/lib/settings/theme';

export interface ThemePickerProps {
  value: ThemePreference;
  onChange: (theme: ThemePreference) => void;
}

const OPTIONS: Record<ThemePreference, { label: string; Icon: LucideIcon }> = {
  system: { label: 'System', Icon: Monitor },
  light: { label: 'Light', Icon: Sun },
  dark: { label: 'Dark', Icon: Moon },
};

/** Segmented System / Light / Dark control. */
export default function ThemePicker({ value, onChange }: ThemePickerProps) {
  return (
    <div
      role="radiogroup"
      aria-label="Theme"
      className="inline-flex rounded-lg bg-slate-100 p-0.5 dark:bg-slate-800"
    >
      {THEME_PREFERENCES.map((theme) => {
        const { label, Icon } = OPTIONS[theme];
        const selected = theme === value;
        return (
          <button
            key={theme}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(theme)}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1 text-xs font-medium focus-visible:outline-2 focus-visible:outline-sky-500 ${
              selected
                ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-slate-100'
                : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'
            }`}
          >
            <Icon aria-hidden size={14} />
            {label}
          </button>
        );
      })}
    </div>
  );
}

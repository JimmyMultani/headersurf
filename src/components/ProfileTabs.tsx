import { useState } from 'react';
import type { ProfileListKey } from '@/lib/profiles/operations';
import type { Profile } from '@/lib/profiles/types';
import { getActivePatterns } from '@/lib/rules/urlFilters';
import HeaderEditor from './HeaderEditor';
import UrlFilterEditor from './UrlFilterEditor';

export interface ProfileTabsProps {
  profile: Profile;
  onEditList: <K extends ProfileListKey>(key: K, edit: (rows: Profile[K]) => Profile[K]) => void;
}

const TABS: { key: ProfileListKey; label: string }[] = [
  { key: 'requestHeaders', label: 'Request headers' },
  { key: 'responseHeaders', label: 'Response headers' },
  { key: 'urlFilters', label: 'URL filters' },
];

function activeCount(profile: Profile, key: ProfileListKey): number {
  if (key === 'urlFilters') {
    return (
      getActivePatterns(profile.urlFilters, 'include').length +
      getActivePatterns(profile.urlFilters, 'exclude').length
    );
  }
  return profile[key].filter((r) => r.enabled && r.name.trim() !== '').length;
}

/** Tabbed editor for a profile's request headers, response headers, and URL filters. */
export default function ProfileTabs({ profile, onEditList }: ProfileTabsProps) {
  const [activeKey, setActiveKey] = useState<ProfileListKey>('requestHeaders');

  return (
    <section className="relative flex min-h-0 flex-1 flex-col">
      <div
        role="tablist"
        aria-label="Profile sections"
        className="flex gap-4 border-b border-slate-200 px-4 dark:border-slate-800"
      >
        {TABS.map((tab) => {
          const selected = tab.key === activeKey;
          const count = activeCount(profile, tab.key);
          return (
            <button
              key={tab.key}
              type="button"
              role="tab"
              id={`${tab.key}-tab`}
              aria-selected={selected}
              aria-controls={`${tab.key}-panel`}
              onClick={() => setActiveKey(tab.key)}
              className={`-mb-px border-b-2 py-2 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-sky-500 ${
                selected
                  ? 'border-sky-500 text-slate-900 dark:text-slate-100'
                  : 'border-transparent text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              {tab.label}
              {count > 0 && (
                <span className="ml-1.5 rounded-full bg-slate-100 px-1.5 text-[10px] text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div
        role="tabpanel"
        id={`${activeKey}-panel`}
        aria-labelledby={`${activeKey}-tab`}
        className="min-h-0 flex-1 overflow-y-auto px-3 py-2"
      >
        {activeKey === 'urlFilters' ? (
          <UrlFilterEditor
            filters={profile.urlFilters}
            onEdit={(edit) => onEditList('urlFilters', edit)}
          />
        ) : (
          <HeaderEditor
            key={activeKey}
            rules={profile[activeKey]}
            direction={activeKey === 'requestHeaders' ? 'request' : 'response'}
            onEdit={(edit) => onEditList(activeKey, edit)}
          />
        )}
      </div>
    </section>
  );
}

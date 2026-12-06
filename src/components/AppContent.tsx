import type { ReactNode } from 'react';
import { useAppState } from '@/hooks/useAppState';
import { useHostAccess } from '@/hooks/useHostAccess';
import type { PermissionsApi } from '@/lib/permissions/hostAccess';
import {
  addProfile,
  appendProfiles,
  getSelectedProfile,
  removeProfile,
  selectProfile,
  togglePaused,
  updateProfileList,
  updateProfile,
} from '@/lib/profiles/operations';
import HostAccessBanner from './HostAccessBanner';
import ProfileTabs from './ProfileTabs';
import PauseToggle from './PauseToggle';
import ProfileSettings from './ProfileSettings';
import ProfileSidebar from './ProfileSidebar';
import StatusMessage from './StatusMessage';
import TransferDialog from './TransferDialog';

export interface AppContentProps {
  permissions: PermissionsApi;
  /** Extra controls shown in the header, before the pause toggle. */
  headerActions?: ReactNode;
}

/**
 * The SurfHeader UI (used by both the popup and the full-page view), connected to the persisted
 * app state and the browser's site-access permission.
 */
export default function AppContent({ permissions, headerActions }: AppContentProps) {
  const app = useAppState();
  const access = useHostAccess(permissions);

  if (app.status === 'loading') {
    return <StatusMessage title="Loading profiles…" />;
  }
  if (app.status === 'error') {
    return (
      <StatusMessage tone="error" title="Couldn't load your profiles">
        {app.error instanceof Error ? app.error.message : String(app.error)}
      </StatusMessage>
    );
  }

  const { state, update } = app;
  const selected = getSelectedProfile(state);

  return (
    <>
      <ProfileSidebar
        profiles={state.profiles}
        selectedProfileId={state.selectedProfileId}
        onSelect={(id) => update((s) => selectProfile(s, id))}
        onAdd={() => update(addProfile)}
        footer={
          <TransferDialog
            profiles={state.profiles}
            onImport={(profiles) => update((s) => appendProfiles(s, profiles))}
          />
        }
      />
      <main className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-slate-200 px-4 py-2 dark:border-slate-800">
          <h1 className="font-semibold tracking-tight">SurfHeader</h1>
          <div className="flex items-center gap-2">
            {headerActions}
            <PauseToggle paused={state.paused} onToggle={() => update(togglePaused)} />
          </div>
        </header>
        {(access.status === 'missing' || access.status === 'error') && (
          <HostAccessBanner onGrant={() => void access.request()} error={access.error} />
        )}
        {selected ? (
          <>
            <ProfileSettings
              profile={selected}
              canDelete={state.profiles.length > 1}
              onChange={(patch) => update((s) => updateProfile(s, selected.id, patch))}
              onDelete={() => update((s) => removeProfile(s, selected.id))}
            />
            <ProfileTabs
              key={selected.id}
              profile={selected}
              onEditList={(key, edit) =>
                update((s) => updateProfileList(s, selected.id, key, edit))
              }
            />
          </>
        ) : (
          <StatusMessage title="No profile selected" />
        )}
      </main>
    </>
  );
}

import { useAppState } from '@/hooks/useAppState';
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
import ProfileTabs from './ProfileTabs';
import PauseToggle from './PauseToggle';
import ProfileSettings from './ProfileSettings';
import ProfileSidebar from './ProfileSidebar';
import StatusMessage from './StatusMessage';
import TransferDialog from './TransferDialog';

/** Connects the popup UI to the persisted app state. */
export default function PopupContent() {
  const app = useAppState();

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
          <PauseToggle paused={state.paused} onToggle={() => update(togglePaused)} />
        </header>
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

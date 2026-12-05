import PauseToggle from '@/components/PauseToggle';
import ProfileSettings from '@/components/ProfileSettings';
import ProfileSidebar from '@/components/ProfileSidebar';
import StatusMessage from '@/components/StatusMessage';
import { useAppState } from '@/hooks/useAppState';
import {
  addProfile,
  getSelectedProfile,
  removeProfile,
  selectProfile,
  togglePaused,
  updateProfile,
} from '@/lib/profiles/operations';

export default function App() {
  return (
    <div className="flex h-[520px] w-[640px] bg-white text-sm text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <AppContent />
    </div>
  );
}

function AppContent() {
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
            <StatusMessage title="Header editing is coming in the next update." />
          </>
        ) : (
          <StatusMessage title="No profile selected" />
        )}
      </main>
    </>
  );
}

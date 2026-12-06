// @vitest-environment happy-dom
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createHeaderRule, createProfile } from '@/lib/profiles/factories';
import type { Profile } from '@/lib/profiles/types';
import type { ThemePreference } from '@/lib/settings/theme';
import { serializeExport } from '@/lib/transfer/surfheaderFormat';
import SettingsView from './SettingsView';

const profiles = [
  createProfile(0, {
    name: 'Local API',
    requestHeaders: [createHeaderRule({ name: 'X-Debug', value: '1' })],
  }),
];

function setup(
  onImport = vi.fn<(profiles: Profile[]) => void>(),
  onClose = vi.fn(),
  onThemeChange = vi.fn<(theme: ThemePreference) => void>(),
) {
  const user = userEvent.setup();
  render(
    <SettingsView
      profiles={profiles}
      theme="system"
      onThemeChange={onThemeChange}
      onImport={onImport}
      onClose={onClose}
    />,
  );
  return { user, onImport, onClose, onThemeChange };
}

/** Paste text into the import box (typing JSON would trip over `{` key syntax). */
async function paste(user: ReturnType<typeof userEvent.setup>, text: string) {
  await user.click(screen.getByLabelText('Export JSON'));
  await user.paste(text);
}

describe('SettingsView', () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('shows the current theme and reports a new choice', async () => {
    const { user, onThemeChange } = setup();
    const picker = screen.getByRole('radiogroup', { name: 'Theme' });

    expect(within(picker).getByRole('radio', { name: 'System' }).getAttribute('aria-checked')).toBe(
      'true',
    );
    await user.click(within(picker).getByRole('radio', { name: 'Dark' }));
    expect(onThemeChange).toHaveBeenCalledExactlyOnceWith('dark');
  });

  it('shows appearance, import, and export inline', () => {
    setup();
    expect(screen.getByRole('heading', { name: 'Settings' })).toBeTruthy();
    expect(screen.getByRole('region', { name: 'Appearance' })).toBeTruthy();
    expect(screen.getByRole('region', { name: 'Import profiles' })).toBeTruthy();
    expect(screen.getByRole('region', { name: 'Export profiles' })).toBeTruthy();
  });

  it('closes from the close button', async () => {
    const { user, onClose } = setup();
    await user.click(screen.getByRole('button', { name: 'Close settings' }));
    expect(onClose).toHaveBeenCalledOnce();
  });

  it('imports a SurfHeader export and confirms it', async () => {
    const { user, onImport } = setup();

    await paste(user, serializeExport([createProfile(0, { name: 'Shared' })]));
    await user.click(screen.getByRole('button', { name: 'Import' }));

    expect(onImport).toHaveBeenCalledOnce();
    expect(onImport.mock.calls[0]![0].map((p) => p.name)).toEqual(['Shared']);
    expect(screen.getByText('Imported 1 profile.')).toBeTruthy();
    expect(screen.getByLabelText('Export JSON')).toHaveProperty('value', '');
  });

  it('imports a legacy ModHeader export and lists what was skipped', async () => {
    const { user, onImport } = setup();

    await paste(
      user,
      JSON.stringify([
        { title: 'Old', headers: [], cookieHeaders: [{ name: 'a' }, { name: 'b' }] },
        { title: 'Older', headers: [] },
      ]),
    );
    await user.click(screen.getByRole('button', { name: 'Import' }));

    expect(onImport.mock.calls[0]![0]).toHaveLength(2);
    expect(screen.getByText('Imported 2 profiles.')).toBeTruthy();
    expect(
      screen.getByText('"Old": skipped 2 cookie modifications (not supported yet)'),
    ).toBeTruthy();
  });

  it('shows an error and imports nothing for invalid input', async () => {
    const { user, onImport } = setup();

    await paste(user, '{"hello": "world"}');
    await user.click(screen.getByRole('button', { name: 'Import' }));

    expect(onImport).not.toHaveBeenCalled();
    expect(screen.getByRole('alert').textContent).toBe(
      "This doesn't look like a SurfHeader or ModHeader export.",
    );
  });

  it('disables Import until something is pasted', () => {
    setup();
    expect(screen.getByRole('button', { name: 'Import' })).toHaveProperty('disabled', true);
  });

  it('copies all profiles as a SurfHeader export', async () => {
    // userEvent.setup() installs a fake clipboard on navigator, which we read back.
    const { user } = setup();
    const exportSection = screen.getByRole('region', { name: 'Export profiles' });

    expect(within(exportSection).getByText(/Exports all 1 profile,/)).toBeTruthy();
    await user.click(within(exportSection).getByRole('button', { name: 'Copy JSON' }));

    const exported = JSON.parse(await navigator.clipboard.readText());
    expect(exported).toMatchObject({ format: 'surfheader', profiles: [{ name: 'Local API' }] });
    expect(screen.getByText('Copied to clipboard')).toBeTruthy();
  });

  it('reports clipboard failures', async () => {
    const { user } = setup();
    vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValue(new Error('Permission denied'));

    await user.click(screen.getByRole('button', { name: 'Copy JSON' }));

    expect(screen.getByRole('alert').textContent).toBe("Couldn't copy: Permission denied");
  });
});

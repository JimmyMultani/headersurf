import { browser } from 'wxt/browser';
import { getBadge, getErrorBadge, type Badge } from '@/lib/background/badge';
import { createLatestRunner } from '@/lib/background/latestRunner';
import { replaceSessionRules, type SessionRulesApi } from '@/lib/background/sessionRules';
import { appState, updateAppState } from '@/lib/profiles/storage';
import type { AppState } from '@/lib/profiles/types';
import { compileRules } from '@/lib/rules/compile';

const PAUSE_MENU_ID = 'toggle-pause';
const TOGGLE_PAUSE_COMMAND = 'toggle-pause';

// The browser typings model rule fields as enums; our compiler emits the
// equivalent string values, so this cast only bridges the type declarations.
const sessionRules = browser.declarativeNetRequest as unknown as SessionRulesApi;

async function applyBadge({ text, color, title }: Badge): Promise<void> {
  await Promise.all([
    browser.action.setBadgeText({ text }),
    browser.action.setBadgeBackgroundColor({ color }),
    browser.action.setTitle({ title }),
  ]);
}

async function syncPauseMenu(paused: boolean): Promise<void> {
  try {
    await browser.contextMenus.update(PAUSE_MENU_ID, { checked: paused });
  } catch (error) {
    // The menu is created in onInstalled; on first install a sync can race it.
    console.warn('HeaderSurf: could not update pause menu', error);
  }
}

async function sync(state: AppState): Promise<void> {
  const rules = compileRules(state);
  try {
    await replaceSessionRules(sessionRules, rules);
    await applyBadge(getBadge(state, rules));
  } catch (error) {
    console.error('HeaderSurf: failed to apply header changes', error);
    await applyBadge(getErrorBadge(error));
  }
  await syncPauseMenu(state.paused);
}

function setPaused(paused: boolean): Promise<AppState> {
  return updateAppState((state) => ({ ...state, paused }));
}

export default defineBackground(() => {
  const scheduleSync = createLatestRunner(sync);

  // Listeners are registered synchronously so events that wake the
  // background (shortcuts, menu clicks) are never missed.
  appState.watch((state) => void scheduleSync(state));

  browser.runtime.onInstalled.addListener(async () => {
    const { paused } = await appState.getValue();
    browser.contextMenus.create({
      id: PAUSE_MENU_ID,
      title: 'Pause header changes',
      type: 'checkbox',
      checked: paused,
      contexts: ['action'],
    });
  });

  browser.contextMenus.onClicked.addListener((info) => {
    if (info.menuItemId === PAUSE_MENU_ID) void setPaused(info.checked ?? false);
  });

  browser.commands.onCommand.addListener(async (command) => {
    if (command !== TOGGLE_PAUSE_COMMAND) return;
    const { paused } = await appState.getValue();
    await setPaused(!paused);
  });

  // Session rules don't survive a browser restart, so re-apply on startup.
  void appState.getValue().then(scheduleSync);
});

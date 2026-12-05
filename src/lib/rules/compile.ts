import type { AppState, Profile } from '../profiles/types';
import { compileHeaders } from './headers';
import type { DnrRule, ResourceType } from './types';

/**
 * Every resource type both browsers support. Listing them explicitly matters:
 * a condition without resource types skips top-level page loads (`main_frame`).
 */
export const ALL_RESOURCE_TYPES: ResourceType[] = [
  'main_frame',
  'sub_frame',
  'stylesheet',
  'script',
  'image',
  'font',
  'object',
  'xmlhttprequest',
  'ping',
  'csp_report',
  'media',
  'websocket',
  'other',
];

/**
 * Profiles that currently apply, lowest precedence first. The selected profile
 * comes last so it takes precedence over always-on profiles.
 */
export function getActiveProfiles(state: AppState): Profile[] {
  if (state.paused) return [];
  const alwaysOn = state.profiles.filter((p) => p.alwaysOn && p.id !== state.selectedProfileId);
  const selected = state.profiles.find((p) => p.id === state.selectedProfileId);
  return selected ? [...alwaysOn, selected] : alwaysOn;
}

/**
 * Compiles app state into `declarativeNetRequest` session rules: one
 * `modifyHeaders` rule per active profile that has applicable headers.
 * Higher-precedence profiles get higher priorities, so when two profiles set
 * the same header the selected profile wins.
 */
export function compileRules(state: AppState): DnrRule[] {
  const rules: DnrRule[] = [];

  getActiveProfiles(state).forEach((profile, index) => {
    const requestHeaders = compileHeaders(profile.requestHeaders, 'request');
    const responseHeaders = compileHeaders(profile.responseHeaders, 'response');
    if (requestHeaders.length === 0 && responseHeaders.length === 0) return;

    rules.push({
      id: rules.length + 1,
      priority: index + 1,
      action: {
        type: 'modifyHeaders',
        ...(requestHeaders.length > 0 && { requestHeaders }),
        ...(responseHeaders.length > 0 && { responseHeaders }),
      },
      condition: { resourceTypes: ALL_RESOURCE_TYPES },
    });
  });

  return rules;
}

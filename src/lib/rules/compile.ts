import type { AppState, Profile } from '../profiles/types';
import { compileHeaders } from './headers';
import type { DnrRule, ResourceType } from './types';
import { getActivePatterns } from './urlFilters';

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
 * Compiles app state into `declarativeNetRequest` session rules.
 *
 * Each active profile with applicable headers gets a priority band of two
 * levels, higher for higher-precedence profiles (so the selected profile wins
 * header conflicts):
 *
 * - `modifyHeaders` rules at the lower level: one matching every URL, or one
 *   per include pattern.
 * - `allow` rules at the upper level, one per exclude regex. The browser skips
 *   every rule below a matching `allow`, so an excluded URL skips this profile
 *   and all lower-priority ones.
 */
export function compileRules(state: AppState): DnrRule[] {
  const rules: DnrRule[] = [];
  const push = (rule: Omit<DnrRule, 'id'>) => rules.push({ id: rules.length + 1, ...rule });

  getActiveProfiles(state).forEach((profile, index) => {
    const requestHeaders = compileHeaders(profile.requestHeaders, 'request');
    const responseHeaders = compileHeaders(profile.responseHeaders, 'response');
    if (requestHeaders.length === 0 && responseHeaders.length === 0) return;

    const modifyPriority = index * 2 + 1;
    const action = {
      type: 'modifyHeaders' as const,
      ...(requestHeaders.length > 0 && { requestHeaders }),
      ...(responseHeaders.length > 0 && { responseHeaders }),
    };

    const includes = getActivePatterns(profile.urlFilters, 'include');
    if (includes.length === 0) {
      push({ priority: modifyPriority, action, condition: { resourceTypes: ALL_RESOURCE_TYPES } });
    }
    for (const urlFilter of includes) {
      push({
        priority: modifyPriority,
        action,
        condition: { resourceTypes: ALL_RESOURCE_TYPES, urlFilter },
      });
    }

    for (const regexFilter of getActivePatterns(profile.urlFilters, 'exclude')) {
      push({
        priority: modifyPriority + 1,
        action: { type: 'allow' },
        condition: { resourceTypes: ALL_RESOURCE_TYPES, regexFilter },
      });
    }
  });

  return rules;
}

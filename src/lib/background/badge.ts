import type { AppState } from '../profiles/types';
import type { DnrRule } from '../rules/types';

export interface Badge {
  text: string;
  color: string;
  title: string;
}

const PAUSED_COLOR = '#64748b';
const ERROR_COLOR = '#dc2626';

/** Total header modifications across the applied rules. */
export function countModifications(rules: DnrRule[]): number {
  return rules.reduce(
    (total, rule) =>
      total +
      (rule.action.requestHeaders?.length ?? 0) +
      (rule.action.responseHeaders?.length ?? 0),
    0,
  );
}

/** Badge showing how many header changes are applied, in the selected profile's color. */
export function getBadge(state: AppState, rules: DnrRule[]): Badge {
  if (state.paused) {
    return { text: 'off', color: PAUSED_COLOR, title: 'HeaderSurf: paused' };
  }

  const count = countModifications(rules);
  const selected = state.profiles.find((p) => p.id === state.selectedProfileId);
  const noun = count === 1 ? 'header change' : 'header changes';

  return {
    text: count > 0 ? String(count) : '',
    color: selected?.color ?? PAUSED_COLOR,
    title: `HeaderSurf: ${selected?.name ?? 'no profile'} (${count} ${noun} active)`,
  };
}

export function getErrorBadge(error: unknown): Badge {
  const message = error instanceof Error ? error.message : String(error);
  return {
    text: '!',
    color: ERROR_COLOR,
    title: `HeaderSurf: failed to apply header changes. ${message}`,
  };
}

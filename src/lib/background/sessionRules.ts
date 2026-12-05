import type { DnrRule } from '../rules/types';

/** The slice of `declarativeNetRequest` used to manage session rules. */
export interface SessionRulesApi {
  getSessionRules(): Promise<{ id: number }[]>;
  updateSessionRules(options: { removeRuleIds: number[]; addRules: DnrRule[] }): Promise<void>;
}

/**
 * Replaces all session rules with `rules` in a single update, so the browser
 * never applies a mix of old and new rules. Session rules are cleared when the
 * browser restarts, which is why they're re-applied on every startup.
 */
export async function replaceSessionRules(api: SessionRulesApi, rules: DnrRule[]): Promise<void> {
  const existing = await api.getSessionRules();
  await api.updateSessionRules({
    removeRuleIds: existing.map((rule) => rule.id),
    addRules: rules,
  });
}

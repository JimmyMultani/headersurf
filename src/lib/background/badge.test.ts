import { describe, expect, it } from 'vitest';
import { createProfile } from '../profiles/factories';
import type { AppState } from '../profiles/types';
import type { DnrRule } from '../rules/types';
import { countModifications, getBadge, getErrorBadge } from './badge';

function rule(requestCount: number, responseCount = 0): DnrRule {
  const headers = (n: number) =>
    Array.from({ length: n }, (_, i) => ({ header: `X-${i}`, operation: 'remove' as const }));
  return {
    id: 1,
    priority: 1,
    action: {
      type: 'modifyHeaders',
      ...(requestCount > 0 && { requestHeaders: headers(requestCount) }),
      ...(responseCount > 0 && { responseHeaders: headers(responseCount) }),
    },
    condition: { resourceTypes: ['main_frame'] },
  };
}

function state(overrides: Partial<AppState> = {}): AppState {
  const profile = createProfile(0, { name: 'Staging' });
  return { profiles: [profile], selectedProfileId: profile.id, paused: false, ...overrides };
}

describe('countModifications', () => {
  it('sums request and response headers across rules', () => {
    expect(countModifications([rule(2, 1), rule(3)])).toBe(6);
  });

  it('is zero with no rules', () => {
    expect(countModifications([])).toBe(0);
  });
});

describe('getBadge', () => {
  it('shows the change count in the selected profile color', () => {
    const s = state();
    expect(getBadge(s, [rule(2, 1)])).toEqual({
      text: '3',
      color: s.profiles[0]!.color,
      title: 'SurfHeader: Staging (3 header changes active)',
    });
  });

  it('uses the singular for one change', () => {
    expect(getBadge(state(), [rule(1)]).title).toBe('SurfHeader: Staging (1 header change active)');
  });

  it('shows no text when nothing is applied', () => {
    expect(getBadge(state(), []).text).toBe('');
  });

  it('shows "off" when paused, regardless of rules', () => {
    expect(getBadge(state({ paused: true }), [rule(2)])).toMatchObject({
      text: 'off',
      title: 'SurfHeader: paused',
    });
  });
});

describe('getErrorBadge', () => {
  it('shows "!" with the error message in the title', () => {
    expect(getErrorBadge(new Error('Rule with id 1 is invalid'))).toMatchObject({
      text: '!',
      title: 'SurfHeader: failed to apply header changes. Rule with id 1 is invalid',
    });
  });

  it('handles non-Error values', () => {
    expect(getErrorBadge('boom').title).toContain('boom');
  });
});

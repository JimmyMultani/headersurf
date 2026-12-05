import { describe, expect, it } from 'vitest';
import { createHeaderRule, createProfile } from '../profiles/factories';
import type { AppState, Profile } from '../profiles/types';
import { ALL_RESOURCE_TYPES, compileRules, getActiveProfiles } from './compile';

function profileWith(index: number, overrides: Partial<Profile> = {}): Profile {
  return createProfile(index, {
    requestHeaders: [createHeaderRule({ name: `X-Profile-${index + 1}`, value: 'on' })],
    ...overrides,
  });
}

function stateWith(profiles: Profile[], overrides: Partial<AppState> = {}): AppState {
  return { profiles, selectedProfileId: profiles[0]!.id, paused: false, ...overrides };
}

describe('getActiveProfiles', () => {
  it('returns nothing when paused', () => {
    expect(getActiveProfiles(stateWith([profileWith(0)], { paused: true }))).toEqual([]);
  });

  it('returns always-on profiles first and the selected profile last', () => {
    const a = profileWith(0, { alwaysOn: true });
    const b = profileWith(1);
    const c = profileWith(2, { alwaysOn: true });
    const active = getActiveProfiles(stateWith([a, b, c], { selectedProfileId: b.id }));
    expect(active.map((p) => p.id)).toEqual([a.id, c.id, b.id]);
  });

  it('does not duplicate a selected profile that is also always-on', () => {
    const a = profileWith(0, { alwaysOn: true });
    expect(getActiveProfiles(stateWith([a]))).toEqual([a]);
  });

  it('ignores unselected profiles that are not always-on', () => {
    const a = profileWith(0);
    const b = profileWith(1);
    expect(getActiveProfiles(stateWith([a, b])).map((p) => p.id)).toEqual([a.id]);
  });
});

describe('compileRules', () => {
  it('compiles the selected profile into one modifyHeaders rule for all resource types', () => {
    const profile = profileWith(0, {
      responseHeaders: [createHeaderRule({ name: 'X-Frame-Options' })],
    });
    expect(compileRules(stateWith([profile]))).toEqual([
      {
        id: 1,
        priority: 1,
        action: {
          type: 'modifyHeaders',
          requestHeaders: [{ header: 'X-Profile-1', operation: 'set', value: 'on' }],
          responseHeaders: [{ header: 'X-Frame-Options', operation: 'remove' }],
        },
        condition: { resourceTypes: ALL_RESOURCE_TYPES },
      },
    ]);
  });

  it('includes top-level page loads', () => {
    const [rule] = compileRules(stateWith([profileWith(0)]));
    expect(rule!.condition.resourceTypes).toContain('main_frame');
  });

  it('omits empty header lists from the action', () => {
    const [rule] = compileRules(stateWith([profileWith(0)]));
    expect(rule!.action).not.toHaveProperty('responseHeaders');
  });

  it('returns no rules when paused', () => {
    expect(compileRules(stateWith([profileWith(0)], { paused: true }))).toEqual([]);
  });

  it('skips profiles with no applicable headers', () => {
    const empty = createProfile(0);
    expect(compileRules(stateWith([empty]))).toEqual([]);
  });

  it('gives the selected profile the highest priority', () => {
    const always = profileWith(0, { alwaysOn: true });
    const selected = profileWith(1);
    const rules = compileRules(stateWith([always, selected], { selectedProfileId: selected.id }));

    const byHeader = Object.fromEntries(
      rules.map((r) => [r.action.requestHeaders![0]!.header, r.priority]),
    );
    expect(byHeader['X-Profile-2']).toBeGreaterThan(byHeader['X-Profile-1']!);
  });

  it('assigns sequential ids starting at 1, skipping empty profiles', () => {
    const a = profileWith(0, { alwaysOn: true });
    const empty = createProfile(1, { alwaysOn: true });
    const c = profileWith(2);
    const rules = compileRules(stateWith([a, empty, c], { selectedProfileId: c.id }));
    expect(rules.map((r) => r.id)).toEqual([1, 2]);
  });
});

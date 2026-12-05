import { describe, expect, it } from 'vitest';
import {
  PROFILE_COLORS,
  createDefaultState,
  createHeaderRule,
  createProfile,
  createUrlFilter,
} from './factories';

describe('createHeaderRule', () => {
  it('creates an enabled, empty rule that replaces rather than appends', () => {
    expect(createHeaderRule()).toMatchObject({
      enabled: true,
      name: '',
      value: '',
      comment: '',
      append: false,
      sendEmptyValue: false,
    });
  });

  it('applies overrides and generates unique ids', () => {
    const a = createHeaderRule({ name: 'X-Debug', value: '1' });
    const b = createHeaderRule();
    expect(a).toMatchObject({ name: 'X-Debug', value: '1' });
    expect(a.id).not.toBe(b.id);
  });
});

describe('createUrlFilter', () => {
  it('defaults to an enabled include filter', () => {
    expect(createUrlFilter()).toMatchObject({ enabled: true, type: 'include', pattern: '' });
  });

  it('accepts an exclude type', () => {
    expect(createUrlFilter('exclude').type).toBe('exclude');
  });
});

describe('createProfile', () => {
  it('numbers the profile after the existing ones', () => {
    expect(createProfile(2)).toMatchObject({ name: 'Profile 3', shortTitle: '3' });
  });

  it('starts with one empty request header and nothing else', () => {
    const profile = createProfile(0);
    expect(profile.requestHeaders).toHaveLength(1);
    expect(profile.responseHeaders).toEqual([]);
    expect(profile.urlFilters).toEqual([]);
    expect(profile.alwaysOn).toBe(false);
  });

  it('rotates through the accent colors', () => {
    expect(createProfile(0).color).toBe(PROFILE_COLORS[0]);
    expect(createProfile(PROFILE_COLORS.length).color).toBe(PROFILE_COLORS[0]);
    expect(createProfile(1).color).toBe(PROFILE_COLORS[1]);
  });
});

describe('createDefaultState', () => {
  it('selects its single profile and is not paused', () => {
    const state = createDefaultState();
    expect(state.profiles).toHaveLength(1);
    expect(state.selectedProfileId).toBe(state.profiles[0]!.id);
    expect(state.paused).toBe(false);
  });
});

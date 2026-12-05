import { describe, expect, it, vi } from 'vitest';
import type { DnrRule } from '../rules/types';
import { replaceSessionRules, type SessionRulesApi } from './sessionRules';

const newRule: DnrRule = {
  id: 1,
  priority: 1,
  action: { type: 'modifyHeaders', requestHeaders: [{ header: 'X-A', operation: 'remove' }] },
  condition: { resourceTypes: ['main_frame'] },
};

function fakeApi(existingIds: number[]): SessionRulesApi {
  return {
    getSessionRules: vi.fn(async () => existingIds.map((id) => ({ id }))),
    updateSessionRules: vi.fn(async () => {}),
  };
}

describe('replaceSessionRules', () => {
  it('removes every existing rule and adds the new ones in one update', async () => {
    const api = fakeApi([1, 2, 7]);
    await replaceSessionRules(api, [newRule]);
    expect(api.updateSessionRules).toHaveBeenCalledExactlyOnceWith({
      removeRuleIds: [1, 2, 7],
      addRules: [newRule],
    });
  });

  it('clears all rules when given none', async () => {
    const api = fakeApi([1]);
    await replaceSessionRules(api, []);
    expect(api.updateSessionRules).toHaveBeenCalledExactlyOnceWith({
      removeRuleIds: [1],
      addRules: [],
    });
  });

  it('propagates browser errors', async () => {
    const api = fakeApi([]);
    vi.mocked(api.updateSessionRules).mockRejectedValue(new Error('invalid rule'));
    await expect(replaceSessionRules(api, [newRule])).rejects.toThrow('invalid rule');
  });
});

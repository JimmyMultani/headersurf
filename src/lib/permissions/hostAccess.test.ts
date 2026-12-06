import { describe, expect, it, vi } from 'vitest';
import { createFakePermissions } from './fakePermissions';
import { hasHostAccess, requestHostAccess, watchPermissions } from './hostAccess';

describe('hostAccess', () => {
  it('reports whether all-sites access is granted', async () => {
    expect(await hasHostAccess(createFakePermissions(true).api)).toBe(true);
    expect(await hasHostAccess(createFakePermissions(false).api)).toBe(false);
  });

  it('requests access and reports the outcome', async () => {
    expect(await requestHostAccess(createFakePermissions(false, true).api)).toBe(true);
    expect(await requestHostAccess(createFakePermissions(false, false).api)).toBe(false);
  });

  it('notifies on grant and revoke until unsubscribed', () => {
    const fake = createFakePermissions(false);
    const onChange = vi.fn();
    const unwatch = watchPermissions(fake.api, onChange);

    fake.grant();
    fake.revoke();
    expect(onChange).toHaveBeenCalledTimes(2);

    unwatch();
    fake.grant();
    expect(onChange).toHaveBeenCalledTimes(2);
  });
});

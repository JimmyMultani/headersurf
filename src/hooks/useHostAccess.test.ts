// @vitest-environment happy-dom
import { act, renderHook, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { createFakePermissions } from '@/lib/permissions/fakePermissions';
import type { PermissionsApi } from '@/lib/permissions/hostAccess';
import { useHostAccess } from './useHostAccess';

describe('useHostAccess', () => {
  it('starts checking, then reports granted access', async () => {
    const { api } = createFakePermissions(true);
    const { result } = renderHook(() => useHostAccess(api));
    expect(result.current.status).toBe('checking');
    await waitFor(() => expect(result.current.status).toBe('granted'));
  });

  it('reports missing access and grants it on request', async () => {
    const { api } = createFakePermissions(false, true);
    const { result } = renderHook(() => useHostAccess(api));
    await waitFor(() => expect(result.current.status).toBe('missing'));

    await act(() => result.current.request());
    expect(result.current).toMatchObject({ status: 'granted', error: undefined });
  });

  it('explains a declined request', async () => {
    const { api } = createFakePermissions(false, false);
    const { result } = renderHook(() => useHostAccess(api));
    await waitFor(() => expect(result.current.status).toBe('missing'));

    await act(() => result.current.request());
    expect(result.current).toMatchObject({ status: 'missing', error: 'Access was not granted.' });
  });

  it('follows changes made in browser settings', async () => {
    const fake = createFakePermissions(true);
    const { result } = renderHook(() => useHostAccess(fake.api));
    await waitFor(() => expect(result.current.status).toBe('granted'));

    act(() => fake.revoke());
    await waitFor(() => expect(result.current.status).toBe('missing'));

    act(() => fake.grant());
    await waitFor(() => expect(result.current.status).toBe('granted'));
  });

  it('reports errors from the permissions API', async () => {
    const { api } = createFakePermissions(true);
    const failing: PermissionsApi = {
      ...api,
      contains: async () => {
        throw new Error('permissions unavailable');
      },
    };
    const { result } = renderHook(() => useHostAccess(failing));
    await waitFor(() =>
      expect(result.current).toMatchObject({ status: 'error', error: 'permissions unavailable' }),
    );
  });
});

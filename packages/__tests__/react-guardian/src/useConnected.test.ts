import { createGuardian } from '@bemedev/react-guardian';
import { renderHook, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vite-plus/test';

import { SECRET, resetBrowserSession } from './test-utils';

beforeEach(resetBrowserSession);

afterEach(resetBrowserSession);

describe('useConnected', () => {
  test('return false until a stored code is found', async () => {
    const guardian = createGuardian('/connexion');
    await guardian.setCode(SECRET);

    const { result } = renderHook(() => guardian.useConnected());

    expect(result.current).toBe(false);

    await waitFor(() => {
      expect(result.current).toBe(true);
    });
  });

  test('keep false when no code is stored', async () => {
    const guardian = createGuardian('/connexion');
    const { result } = renderHook(() => guardian.useConnected());

    await new Promise(resolve => setTimeout(resolve, 0));

    expect(result.current).toBe(false);
  });

  test('react to a later disconnection', async () => {
    const guardian = createGuardian('/connexion');
    await guardian.setCode(SECRET);
    const { result, rerender } = renderHook(() => guardian.useConnected());

    await waitFor(() => {
      expect(result.current).toBe(true);
    });

    guardian.clearCode();
    await guardian.isConnected();
    rerender();

    await waitFor(() => {
      expect(result.current).toBe(false);
    });
  });

  test('ignore a connection result after unmount', async () => {
    let resolve!: (connected: boolean) => void;
    const guardian = createGuardian('/connexion');
    vi.spyOn(guardian, 'isConnected').mockReturnValue(
      new Promise<boolean>(resolvePromise => {
        resolve = resolvePromise;
      }),
    );
    const { result, unmount } = renderHook(() => guardian.useConnected());

    unmount();
    resolve(true);
    await new Promise(resolved => setTimeout(resolved, 0));

    expect(result.current).toBe(false);
  });
});

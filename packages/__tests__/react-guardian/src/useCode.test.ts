import { createGuardian } from '@bemedev/react-guardian';
import { renderHook, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vite-plus/test';

import { ENV_NAME, SECRET, resetBrowserSession } from './test-utils';

beforeEach(resetBrowserSession);

afterEach(resetBrowserSession);

describe('useCode', () => {
  test('return null until the stored code is read', async () => {
    vi.stubEnv(ENV_NAME, SECRET);
    const guardian = createGuardian('/connexion');
    await guardian.setCode(SECRET);

    const { result } = renderHook(() => guardian.useCode());

    expect(result.current).toBeNull();

    await waitFor(() => {
      expect(result.current).toBe(SECRET);
    });
  });

  test('keep null when no code is stored', async () => {
    const guardian = createGuardian('/connexion');
    const { result } = renderHook(() => guardian.useCode());

    await new Promise(resolve => setTimeout(resolve, 0));

    expect(result.current).toBeNull();
  });

  test('ignore a code that is read after unmount', async () => {
    let resolve!: (code: string | null) => void;
    const guardian = createGuardian('/connexion');
    vi.spyOn(guardian, 'getCode').mockReturnValue(
      new Promise<string | null>(resolvePromise => {
        resolve = resolvePromise;
      }),
    );
    const { result, unmount } = renderHook(() => guardian.useCode());

    unmount();
    resolve(SECRET);
    await new Promise(resolved => setTimeout(resolved, 0));

    expect(result.current).toBeNull();
  });
});

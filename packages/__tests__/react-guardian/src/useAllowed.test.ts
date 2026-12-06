import { createGuardian } from '@bemedev/react-guardian';
import { redirect } from '@tanstack/react-router';
import { renderHook, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vite-plus/test';

import { ENV_NAME, SECRET, resetBrowserSession } from './test-utils';

beforeEach(resetBrowserSession);

afterEach(resetBrowserSession);

describe('useAllowed', () => {
  test('keep the page hidden until the guard succeeds', async () => {
    vi.stubEnv(ENV_NAME, SECRET);
    const guardian = createGuardian('/connexion');
    await guardian.setCode(SECRET);

    const { result } = renderHook(() => guardian.useAllowed());

    expect(result.current).toBe(false);

    await waitFor(() => {
      expect(result.current).toBe(true);
    });
  });

  test('redirect to the connexion page when the guard fails', async () => {
    vi.stubEnv(ENV_NAME, SECRET);
    const sessionStorage = window.sessionStorage;
    const replace = vi.fn();
    vi.stubGlobal('window', {
      location: {
        href: 'https://client.example.com/',
        origin: 'https://client.example.com',
        replace,
      },
      sessionStorage,
      document: window.document,
    });
    const { result } = renderHook(() => createGuardian('/connexion').useAllowed());

    await waitFor(() => {
      expect(replace).toHaveBeenCalledWith(
        `https://client.example.com/connexion?redirect=${encodeURIComponent('https://client.example.com/')}`,
      );
    });
    expect(result.current).toBe(false);
  });

  test('do not navigate when the redirect has no href', async () => {
    const replace = vi.fn();
    vi.stubGlobal('window', { location: { replace }, document: window.document });
    const guardian = createGuardian('/connexion');
    vi.spyOn(guardian, 'guard').mockRejectedValue(redirect({}));
    const { result } = renderHook(() => guardian.useAllowed());

    await new Promise(resolve => setTimeout(resolve, 0));

    expect(replace).not.toHaveBeenCalled();
    expect(result.current).toBe(false);
  });

  test('rethrow an error that is not a redirect', async () => {
    const error = new Error('boom');
    const unhandled: unknown[] = [];
    const listener = (reason: unknown) => unhandled.push(reason);
    process.on('unhandledRejection', listener);

    try {
      const guardian = createGuardian('/connexion');
      vi.spyOn(guardian, 'guard').mockRejectedValue(error);
      renderHook(() => guardian.useAllowed());

      await vi.waitFor(() => {
        expect(unhandled).toContain(error);
      });
    } finally {
      process.off('unhandledRejection', listener);
    }
  });

  test('ignore a guard that succeeds after unmount', async () => {
    let resolve!: () => void;
    const guardian = createGuardian('/connexion');
    vi.spyOn(guardian, 'guard').mockReturnValue(
      new Promise<void>(resolvePromise => {
        resolve = resolvePromise;
      }),
    );
    const { result, unmount } = renderHook(() => guardian.useAllowed());

    unmount();
    resolve();
    await new Promise(resolved => setTimeout(resolved, 0));

    expect(result.current).toBe(false);
  });

  test('ignore a redirect that is thrown after unmount', async () => {
    let reject!: (error: unknown) => void;
    const replace = vi.fn();
    vi.stubGlobal('window', { location: { replace }, document: window.document });
    const guardian = createGuardian('/connexion');
    vi.spyOn(guardian, 'guard').mockReturnValue(
      new Promise<void>((_, rejectPromise) => {
        reject = rejectPromise;
      }),
    );
    const { result, unmount } = renderHook(() => guardian.useAllowed());

    unmount();
    reject(redirect({ href: '/connexion' }));
    await new Promise(resolve => setTimeout(resolve, 0));

    expect(replace).not.toHaveBeenCalled();
    expect(result.current).toBe(false);
  });
});

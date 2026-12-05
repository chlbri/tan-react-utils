import { isRedirect, redirect } from '@tanstack/react-router';
import { render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vite-plus/test';

const { reactGuardian } = vi.hoisted(() => ({ reactGuardian: vi.fn() }));

vi.mock('@bemedev/react-guardian', async importOriginal => {
  const actual = await importOriginal<typeof import('@bemedev/react-guardian')>();

  return { ...actual, reactGuardian };
});

import { ClientGuard } from './components/ClientGuard';

beforeEach(() => {
  vi.clearAllMocks();
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('ClientGuard', () => {
  test('render the children once the session is verified', async () => {
    reactGuardian.mockResolvedValue(undefined);
    render(
      <ClientGuard to='/connexion'>
        <p>protected content</p>
      </ClientGuard>,
    );

    expect(screen.getByText('Checking your session…')).toBeDefined();
    expect(await screen.findByText('protected content')).toBeDefined();
    expect(reactGuardian).toHaveBeenCalledWith('/connexion');
  });

  test('keep the children hidden when the guard redirects', async () => {
    const error = redirect({ href: '/connexion' });
    reactGuardian.mockRejectedValue(error);
    render(
      <ClientGuard to='/connexion'>
        <p>protected content</p>
      </ClientGuard>,
    );

    await vi.waitFor(() => {
      expect(reactGuardian).toHaveBeenCalledWith('/connexion');
    });
    await new Promise(resolve => setTimeout(resolve, 0));

    expect(isRedirect(error)).toBe(true);
    expect(screen.queryByText('protected content')).toBeNull();
    expect(screen.getByText('Checking your session…')).toBeDefined();
  });

  test('ignore a rejected guard after unmount', async () => {
    let reject!: (error: unknown) => void;
    reactGuardian.mockReturnValue(
      new Promise<void>((_, rejectPromise) => {
        reject = rejectPromise;
      }),
    );
    const { unmount } = render(
      <ClientGuard to='/connexion'>
        <p>protected content</p>
      </ClientGuard>,
    );

    unmount();
    reject(redirect({ href: '/connexion' }));

    await new Promise(resolve => setTimeout(resolve, 0));

    expect(screen.queryByText('protected content')).toBeNull();
  });
});

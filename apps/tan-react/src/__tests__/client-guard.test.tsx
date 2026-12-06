import { isRedirect, redirect } from '@tanstack/react-router';
import { render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vite-plus/test';

const { guard } = vi.hoisted(() => ({ guard: vi.fn() }));

vi.mock('@bemedev/react-guardian', () => ({ createGuardian: () => ({ guard }) }));

import { ClientGuard } from '../components/ClientGuard';

beforeEach(() => {
  vi.clearAllMocks();
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('ClientGuard', () => {
  test('render the children once the session is verified', async () => {
    guard.mockResolvedValue(undefined);
    render(
      <ClientGuard>
        <p>protected content</p>
      </ClientGuard>,
    );

    expect(screen.getByText('Checking your session…')).toBeDefined();
    expect(await screen.findByText('protected content')).toBeDefined();
    expect(guard).toHaveBeenCalledTimes(1);
  });

  test('keep the children hidden when the guard redirects', async () => {
    const error = redirect({ href: '/connexion' });
    guard.mockRejectedValue(error);
    render(
      <ClientGuard>
        <p>protected content</p>
      </ClientGuard>,
    );

    await vi.waitFor(() => {
      expect(guard).toHaveBeenCalledTimes(1);
    });
    await new Promise(resolve => setTimeout(resolve, 0));

    expect(isRedirect(error)).toBe(true);
    expect(screen.queryByText('protected content')).toBeNull();
    expect(screen.getByText('Checking your session…')).toBeDefined();
  });

  test('ignore a rejected guard after unmount', async () => {
    let reject!: (error: unknown) => void;
    guard.mockReturnValue(
      new Promise<void>((_, rejectPromise) => {
        reject = rejectPromise;
      }),
    );
    const { unmount } = render(
      <ClientGuard>
        <p>protected content</p>
      </ClientGuard>,
    );

    unmount();
    reject(redirect({ href: '/connexion' }));

    await new Promise(resolve => setTimeout(resolve, 0));

    expect(screen.queryByText('protected content')).toBeNull();
  });
});

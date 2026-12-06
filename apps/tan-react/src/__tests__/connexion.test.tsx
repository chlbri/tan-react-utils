import type { ConnectOptions } from '@bemedev/react-guardian';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vite-plus/test';

import { Route } from '../routes/connexion';
import { ENV_NAME, SECRET, renderApp, resetApp } from './test-utils';

const { navigate } = vi.hoisted(() => ({ navigate: vi.fn() }));

vi.mock('@bemedev/react-guardian', async importOriginal => {
  const actual = await importOriginal<typeof import('@bemedev/react-guardian')>();

  return {
    ...actual,
    createGuardian: (redirectTo: string) => {
      const guardian = actual.createGuardian(redirectTo as any);

      const { connectSeamless, connectWithPassword } = guardian;

      return {
        ...guardian,
        connectSeamless: (options: ConnectOptions = {}) =>
          connectSeamless({ ...options, navigate }),
        connectWithPassword: (password: string, options: ConnectOptions = {}) =>
          connectWithPassword(password, { ...options, navigate }),
      };
    },
  };
});

beforeEach(() => {
  resetApp();
  navigate.mockClear();
});

afterEach(resetApp);

describe('TESTS', () => {
  describe('connexion search', () => {
    test('keep the string code and redirect parameters', () => {
      const validate = Route.options.validateSearch as unknown as (
        search: Record<string, unknown>,
      ) => { code?: string; redirect?: string };

      expect(validate({ code: 'abc', redirect: '/dashboard' })).toEqual({
        code: 'abc',
        redirect: '/dashboard',
      });
    });

    test('discard parameters that are not strings', () => {
      const validate = Route.options.validateSearch as unknown as (
        search: Record<string, unknown>,
      ) => { code?: string; redirect?: string };

      expect(validate({ code: 1, redirect: ['/dashboard'] })).toEqual({
        code: undefined,
        redirect: undefined,
      });
    });
  });

  describe('connexion page', () => {
    test('show an error for an invalid password', async () => {
      vi.stubEnv(ENV_NAME, SECRET);
      const user = userEvent.setup();
      const { findByLabelText, findByRole, findByText } = renderApp('/connexion');

      await user.type(await findByLabelText('Access code'), 'wrong');
      await user.click(await findByRole('button', { name: 'Connect' }));

      expect(
        await findByText(
          'Invalid code. Use beme.dev for this demo.',
          {},
          { timeout: 3_000 },
        ),
      ).toBeDefined();
      expect(navigate).not.toHaveBeenCalled();
    });

    test('connect with a valid password and open the dashboard page', async () => {
      vi.stubEnv(ENV_NAME, SECRET);
      const user = userEvent.setup();
      const { findByLabelText, findByRole } = renderApp('/connexion');

      await user.type(await findByLabelText('Access code'), SECRET);
      await user.click(await findByRole('button', { name: 'Connect' }));

      await vi.waitFor(
        () => {
          expect(navigate).toHaveBeenCalledWith('/dashboard');
        },
        { timeout: 3_000 },
      );
    });

    test('show the seamless panel when a code is provided', async () => {
      vi.stubEnv(ENV_NAME, SECRET);
      const { findByRole, queryByLabelText } = renderApp(
        '/connexion?code=wrong&redirect=/dashboard',
      );

      expect(
        await findByRole('heading', { name: 'Seamless connection' }),
      ).toBeDefined();
      expect(queryByLabelText('Access code')).toBeNull();
      expect(navigate).not.toHaveBeenCalled();
    });

    test('announce the page opened after a connection', async () => {
      const { findByText } = renderApp('/connexion?redirect=/dashboard');

      expect(await findByText(/After connecting/)).toBeDefined();
    });
  });
});

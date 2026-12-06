import { createGuardian } from '@bemedev/react-guardian';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vite-plus/test';

import { SECRET, resetBrowserSession } from './test-utils';

beforeEach(resetBrowserSession);

afterEach(resetBrowserSession);

describe('disconnect', () => {
  test('clear the stored code', async () => {
    const { disconnect, getCode, isConnected, setCode } =
      createGuardian('/connexion');
    await setCode(SECRET);

    disconnect();

    expect(await getCode()).toBeNull();
    expect(await isConnected()).toBe(false);
  });

  test('clear the stored code and navigate when a page is provided', async () => {
    const { disconnect, getCode, setCode } = createGuardian('/connexion');
    await setCode(SECRET);
    const navigate = vi.fn();

    disconnect({ to: '/connexion', navigate });

    expect(await getCode()).toBeNull();
    expect(navigate).toHaveBeenCalledWith('/connexion');
  });

  test('use window.location.replace when no navigation is provided', async () => {
    const sessionStorage = window.sessionStorage;
    const replace = vi.fn();
    vi.stubGlobal('window', {
      location: { href: 'https://client.example.com/', replace },
      sessionStorage,
    });

    createGuardian('/connexion').disconnect({ to: '/connexion' });

    expect(replace).toHaveBeenCalledWith('/connexion');
  });

  test('resolve a relative target against from', async () => {
    const { disconnect } = createGuardian('/connexion');
    const navigate = vi.fn();

    disconnect({ from: '/dashboard/settings', to: '../connexion', navigate });

    expect(navigate).toHaveBeenCalledWith('/dashboard/connexion');
  });

  test('do nothing when no page is provided', async () => {
    const { disconnect, setCode } = createGuardian('/connexion');
    await setCode(SECRET);
    const replace = vi.fn();
    vi.stubGlobal('window', {
      location: { href: 'https://client.example.com/', replace },
      sessionStorage: window.sessionStorage,
    });

    disconnect();

    expect(replace).not.toHaveBeenCalled();
  });

  test('clear a code stored in a cookie', async () => {
    const guardian = createGuardian('/connexion', { path: '/' });
    await guardian.setCode(SECRET);

    guardian.disconnect();

    await expect(guardian.getCode()).resolves.toBeNull();
  });
});

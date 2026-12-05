import { disconnect, getCode, isConnected, setCode } from '@bemedev/react-guardian';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vite-plus/test';

import { SECRET, resetBrowserSession } from './test-utils';

beforeEach(resetBrowserSession);

afterEach(resetBrowserSession);

describe('disconnect', () => {
  test('clear the stored code', async () => {
    await setCode(SECRET);

    disconnect();

    expect(await getCode()).toBeNull();
    expect(await isConnected()).toBe(false);
  });

  test('clear the stored code and navigate when a page is provided', async () => {
    await setCode(SECRET);
    const navigate = vi.fn();

    disconnect({ redirectTo: '/connexion', navigate });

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

    disconnect({ redirectTo: '/connexion' });

    expect(replace).toHaveBeenCalledWith('/connexion');
  });

  test('do nothing when no page is provided', async () => {
    await setCode(SECRET);
    const replace = vi.fn();
    vi.stubGlobal('window', {
      location: { href: 'https://client.example.com/', replace },
      sessionStorage: window.sessionStorage,
    });

    disconnect();

    expect(replace).not.toHaveBeenCalled();
  });
});

import { clearCode, getCode, isConnected, setCode } from '@bemedev/react-guardian';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vite-plus/test';

import { SECRET, SESSION_KEY, resetBrowserSession } from './test-utils';

beforeEach(resetBrowserSession);

afterEach(resetBrowserSession);

describe('session helpers', () => {
  test('return null when no code is stored', async () => {
    expect(await getCode()).toBeNull();
    expect(await isConnected()).toBe(false);
  });

  test('store an encrypted code and read it back', async () => {
    await setCode(SECRET);

    const stored = window.sessionStorage.getItem(SESSION_KEY);

    expect(stored).not.toBeNull();
    expect(stored).not.toBe(SECRET);
    expect(await getCode()).toBe(SECRET);
    expect(await isConnected()).toBe(true);
  });

  test('remove the stored code', async () => {
    await setCode(SECRET);

    clearCode();

    expect(window.sessionStorage.getItem(SESSION_KEY)).toBeNull();
    expect(await getCode()).toBeNull();
  });

  test('delete a stored value that cannot be decrypted', async () => {
    window.sessionStorage.setItem(SESSION_KEY, 'not-an-encrypted-code');

    expect(await getCode()).toBeNull();
    expect(window.sessionStorage.getItem(SESSION_KEY)).toBeNull();
  });

  test('do nothing when session storage is not available', async () => {
    vi.stubGlobal('window', undefined);

    await expect(setCode(SECRET)).resolves.toBeUndefined();
    await expect(getCode()).resolves.toBeNull();
    await expect(isConnected()).resolves.toBe(false);
    expect(() => clearCode()).not.toThrow();
  });
});

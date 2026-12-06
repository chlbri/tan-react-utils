import { readCookie, writeCookie } from '@bemedev/react-guardian/browser';
import { COOKIE_KEY, SESSION_KEY } from '@bemedev/react-guardian/constants';
import { createCodeStore } from '@bemedev/react-guardian/session';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vite-plus/test';

import { SECRET, resetBrowserSession } from './test-utils';

beforeEach(resetBrowserSession);

afterEach(resetBrowserSession);

describe('session code store', () => {
  test('return null when no code is stored', async () => {
    const store = createCodeStore('session');

    await expect(store.read()).resolves.toBeNull();
  });

  test('store an encrypted code and read it back', async () => {
    const store = createCodeStore('session');

    await store.write(SECRET);

    const stored = window.sessionStorage.getItem(SESSION_KEY);

    expect(stored).not.toBeNull();
    expect(stored).not.toBe(SECRET);
    expect(stored).not.toContain(SECRET);
    await expect(store.read()).resolves.toBe(SECRET);
  });

  test('remove a stored value that cannot be decrypted', async () => {
    const store = createCodeStore('session');
    window.sessionStorage.setItem(SESSION_KEY, 'not-an-encrypted-code');

    await expect(store.read()).resolves.toBeNull();
    expect(window.sessionStorage.getItem(SESSION_KEY)).toBeNull();
  });

  test('remove the stored code', async () => {
    const store = createCodeStore('session');
    await store.write(SECRET);

    store.remove();

    expect(window.sessionStorage.getItem(SESSION_KEY)).toBeNull();
    await expect(store.read()).resolves.toBeNull();
  });

  test('use custom codecs', async () => {
    const store = createCodeStore(
      'session',
      {},
      {
        encrypt: code => `custom:${code}`,
        decrypt: value =>
          value.startsWith('custom:') ? value.slice('custom:'.length) : null,
      },
    );

    await store.write(SECRET);

    expect(window.sessionStorage.getItem(SESSION_KEY)).toBe(`custom:${SECRET}`);
    await expect(store.read()).resolves.toBe(SECRET);
  });

  test('do nothing during server rendering', async () => {
    const store = createCodeStore('session');
    vi.stubGlobal('window', undefined);

    await expect(store.write(SECRET)).resolves.toBeUndefined();
    await expect(store.read()).resolves.toBeNull();
    expect(() => store.remove()).not.toThrow();
  });
});

describe('cookie code store', () => {
  test('return null when no cookie is stored', async () => {
    const store = createCodeStore('cookie');

    await expect(store.read()).resolves.toBeNull();
  });

  test('store an encrypted code and read it back', async () => {
    const store = createCodeStore('cookie');

    await store.write(SECRET);

    const stored = readCookie(COOKIE_KEY);

    expect(stored).toBeDefined();
    expect(stored).not.toBe(SECRET);
    expect(stored).not.toContain(SECRET);
    await expect(store.read()).resolves.toBe(SECRET);
  });

  test('remove a stored value that cannot be decrypted', async () => {
    const store = createCodeStore('cookie');
    writeCookie(COOKIE_KEY, 'not-an-encrypted-code');

    await expect(store.read()).resolves.toBeNull();
    expect(readCookie(COOKIE_KEY)).toBeUndefined();
  });

  test('remove a cookie with an invalid encoding', async () => {
    const store = createCodeStore('cookie');
    writeCookie(COOKIE_KEY, '%');

    await expect(store.read()).resolves.toBeNull();
    expect(readCookie(COOKIE_KEY)).toBeUndefined();
  });

  test('remove the stored code', async () => {
    const store = createCodeStore('cookie');
    await store.write(SECRET);

    store.remove();

    expect(readCookie(COOKIE_KEY)).toBeUndefined();
    await expect(store.read()).resolves.toBeNull();
  });

  test('use custom cookie codecs', async () => {
    const store = createCodeStore('cookie', {
      encode: value => `encoded:${value}`,
      decode: value => value.replace('encoded:', ''),
    });

    await store.write(SECRET);

    expect(readCookie(COOKIE_KEY)).toMatch(/^encoded:/);
    await expect(store.read()).resolves.toBe(SECRET);
  });

  test('use custom encrypt and decrypt codecs', async () => {
    const store = createCodeStore(
      'cookie',
      { maxAge: 60 },
      {
        encrypt: async code => `custom:${code}`,
        decrypt: async value => value.replace('custom:', ''),
      },
    );

    await store.write(SECRET);

    expect(readCookie(COOKIE_KEY)).toMatch(/^custom%3A/);
    await expect(store.read()).resolves.toBe(SECRET);
  });

  test('do nothing during server rendering', async () => {
    const store = createCodeStore('cookie');
    vi.stubGlobal('window', undefined);

    await expect(store.write(SECRET)).resolves.toBeUndefined();
    await expect(store.read()).resolves.toBeNull();
    expect(() => store.remove()).not.toThrow();
  });
});

import { createGuardian } from '@bemedev/react-guardian';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vite-plus/test';

import {
  ENV_NAME,
  OPEN_CODE,
  SECRET,
  catchRedirect,
  resetBrowserSession,
} from './test-utils';

beforeEach(resetBrowserSession);

afterEach(resetBrowserSession);

describe('createGuardian', () => {
  test('expose the configured redirect page and storage', () => {
    const guardian = createGuardian('/connexion', { maxAge: 60 });

    expect(guardian.redirectTo).toBe('/connexion');
    expect(guardian.method).toBe('cookie');
    expect(guardian.cookieOptions).toEqual({ maxAge: 60 });
  });

  test('default to session storage', () => {
    const guardian = createGuardian('/connexion');

    expect(guardian.method).toBe('session');
    expect(guardian.cookieOptions).toEqual({});
  });

  test('stay on session storage with only custom codecs', () => {
    const guardian = createGuardian('/connexion', {
      encrypt: code => `custom:${code}`,
      decrypt: value => value.replace('custom:', ''),
    });

    expect(guardian.method).toBe('session');
  });

  test('merge cookie attributes and custom codecs', async () => {
    const encrypt = vi.fn(async (code: string) => `custom:${code}`);
    const decrypt = vi.fn(async (value: string) => value.replace('custom:', ''));
    const guardian = createGuardian('/connexion', { maxAge: 60, encrypt, decrypt });

    expect(guardian.method).toBe('cookie');

    await guardian.setCode(SECRET);

    await expect(guardian.getCode()).resolves.toBe(SECRET);
    expect(encrypt).toHaveBeenCalledWith(SECRET);
    expect(decrypt).toHaveBeenCalled();
  });

  test('bind the public methods so they can be destructured', async () => {
    const { clearCode, getCode, isConnected, setCode } =
      createGuardian('/connexion');

    await setCode(SECRET);

    await expect(getCode()).resolves.toBe(SECRET);
    await expect(isConnected()).resolves.toBe(true);

    clearCode();

    await expect(isConnected()).resolves.toBe(false);
  });
});

describe('guard', () => {
  test('let the requested page render with a valid session code', async () => {
    vi.stubEnv(ENV_NAME, SECRET);
    const guardian = createGuardian('/connexion');
    await guardian.setCode(SECRET);

    await expect(guardian.guard()).resolves.toBeUndefined();
  });

  test('redirect to the connexion page without a session code', async () => {
    vi.stubEnv(ENV_NAME, SECRET);

    const caught = await catchRedirect(createGuardian('/connexion').guard());

    expect(caught).toBeDefined();
    expect(caught?.options.href).toBe(
      `https://client.example.com/connexion?redirect=${encodeURIComponent('https://client.example.com/')}`,
    );
  });

  test('clear an invalid session code and redirect', async () => {
    vi.stubEnv(ENV_NAME, SECRET);
    const guardian = createGuardian('/connexion');
    await guardian.setCode('wrong');

    const caught = await catchRedirect(guardian.guard());

    expect(caught).toBeDefined();
    expect(await guardian.getCode()).toBeNull();
  });

  test('let the page render when no code is configured and a session exists', async () => {
    vi.stubEnv(ENV_NAME, undefined);
    const guardian = createGuardian('/connexion');
    await guardian.setCode(OPEN_CODE);

    await expect(guardian.guard()).resolves.toBeUndefined();
  });

  test('redirect when no code is configured but no session exists', async () => {
    vi.stubEnv(ENV_NAME, undefined);

    const caught = await catchRedirect(createGuardian('/connexion').guard());

    expect(caught).toBeDefined();
  });

  test('keep an explicit redirect parameter on the connexion page', async () => {
    vi.stubEnv(ENV_NAME, SECRET);

    const caught = await catchRedirect(
      createGuardian('/connexion').guard('/connexion?redirect=/custom'),
    );

    expect(caught?.options.href).toBe(
      'https://client.example.com/connexion?redirect=/custom',
    );
  });

  test('accept an absolute connexion URL', async () => {
    vi.stubEnv(ENV_NAME, SECRET);

    const caught = await catchRedirect(
      createGuardian('/connexion').guard('https://connexion.example.com/login'),
    );

    expect(caught?.options.href).toBe(
      `https://connexion.example.com/login?redirect=${encodeURIComponent('https://client.example.com/')}`,
    );
  });

  test('resolve a relative connexion page against from', async () => {
    vi.stubEnv(ENV_NAME, SECRET);

    const caught = await catchRedirect(
      createGuardian('/connexion').guard({
        from: '/dashboard/settings',
        to: '../connexion',
      }),
    );

    expect(caught?.options.href).toBe(
      `https://client.example.com/dashboard/connexion?redirect=${encodeURIComponent('https://client.example.com/')}`,
    );
  });

  test('accept an object with an absolute connexion page', async () => {
    vi.stubEnv(ENV_NAME, SECRET);

    const caught = await catchRedirect(
      createGuardian('/connexion').guard({ from: '/dashboard', to: '/login' }),
    );

    expect(caught?.options.href).toBe(
      `https://client.example.com/login?redirect=${encodeURIComponent('https://client.example.com/')}`,
    );
  });

  test('read the code from a cookie', async () => {
    vi.stubEnv(ENV_NAME, SECRET);
    const guardian = createGuardian('/connexion', { path: '/' });
    await guardian.setCode(SECRET);

    await expect(guardian.guard()).resolves.toBeUndefined();
    await expect(guardian.getCode()).resolves.toBe(SECRET);
  });

  test('return early during server rendering', async () => {
    vi.stubGlobal('window', undefined);

    await expect(createGuardian('/connexion').guard()).resolves.toBeUndefined();
  });
});

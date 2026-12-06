import { createGuardian } from '@bemedev/react-guardian';
import { readCookie } from '@bemedev/react-guardian/browser';
import { encryptCode } from '@bemedev/react-guardian/crypto';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vite-plus/test';

import {
  COOKIE_KEY,
  ENV_NAME,
  OPEN_CODE,
  SECRET,
  SESSION_KEY,
  resetBrowserSession,
} from './test-utils';

beforeEach(resetBrowserSession);

afterEach(resetBrowserSession);

describe('connectWithPassword', () => {
  test('store the encrypted code and navigate when the password is valid', async () => {
    vi.stubEnv(ENV_NAME, SECRET);
    const navigate = vi.fn();
    const { connectWithPassword, getCode, isConnected } =
      createGuardian('/connexion');

    const connected = await connectWithPassword(SECRET, {
      to: '/dashboard',
      navigate,
    });

    expect(connected).toBe(true);
    expect(await getCode()).toBe(SECRET);
    expect(await isConnected()).toBe(true);
    expect(navigate).toHaveBeenCalledWith('/dashboard');
  });

  test('encrypt the code before storing it', async () => {
    vi.stubEnv(ENV_NAME, SECRET);
    const guardian = createGuardian('/connexion');

    await guardian.connectWithPassword(SECRET, { navigate: vi.fn() });

    const stored = window.sessionStorage.getItem(SESSION_KEY);

    expect(stored).not.toBeNull();
    expect(stored).not.toBe(SECRET);
    expect(stored).not.toContain(SECRET);
    expect(await guardian.getCode()).toBe(SECRET);
  });

  test('reject an invalid password', async () => {
    vi.stubEnv(ENV_NAME, SECRET);
    const navigate = vi.fn();
    const { connectWithPassword, getCode } = createGuardian('/connexion');

    const connected = await connectWithPassword('wrong', { navigate });

    expect(connected).toBe(false);
    expect(await getCode()).toBeNull();
    expect(navigate).not.toHaveBeenCalled();
  });

  test('accept any password when no code is configured', async () => {
    vi.stubEnv(ENV_NAME, undefined);
    const navigate = vi.fn();
    const { connectWithPassword, getCode } = createGuardian('/connexion');

    const connected = await connectWithPassword('anything', {
      to: '/dashboard',
      navigate,
    });

    expect(connected).toBe(true);
    expect(await getCode()).toBe('anything');
    expect(navigate).toHaveBeenCalledWith('/dashboard');
  });

  test('store the code in a cookie when cookie storage is configured', async () => {
    vi.stubEnv(ENV_NAME, SECRET);
    const navigate = vi.fn();
    const { connectWithPassword, getCode } = createGuardian('/connexion', {
      maxAge: 60,
    });

    const connected = await connectWithPassword(SECRET, { navigate });
    const stored = readCookie(COOKIE_KEY);

    expect(connected).toBe(true);
    expect(stored).toBeDefined();
    expect(stored).not.toBe(SECRET);
    expect(await getCode()).toBe(SECRET);
  });
});

describe('connect redirect', () => {
  test('fall back to the URL redirect page', async () => {
    vi.stubEnv(ENV_NAME, SECRET);
    window.history.replaceState({}, '', `/?code=${SECRET}&redirect=/from-url`);
    const navigate = vi.fn();

    await createGuardian('/connexion').connectWithPassword(SECRET, { navigate });

    expect(navigate).toHaveBeenCalledWith('/from-url');
  });

  test('fall back to the root page', async () => {
    vi.stubEnv(ENV_NAME, SECRET);
    const navigate = vi.fn();

    await createGuardian('/connexion').connectWithPassword(SECRET, { navigate });

    expect(navigate).toHaveBeenCalledWith('/');
  });

  test('resolve a relative target against from', async () => {
    vi.stubEnv(ENV_NAME, SECRET);
    const navigate = vi.fn();

    await createGuardian('/connexion').connectWithPassword(SECRET, {
      from: '/dashboard/settings',
      to: '../profile',
      navigate,
    });

    expect(navigate).toHaveBeenCalledWith('/dashboard/profile');
  });

  test('use window.location.replace when no navigation is provided', async () => {
    vi.stubEnv(ENV_NAME, SECRET);
    const sessionStorage = window.sessionStorage;
    const replace = vi.fn();
    vi.stubGlobal('window', {
      location: { href: 'https://client.example.com/', replace },
      sessionStorage,
    });

    await createGuardian('/connexion').connectWithPassword(SECRET, {
      to: '/dashboard',
    });

    expect(replace).toHaveBeenCalledWith('/dashboard');
  });
});

describe('connect', () => {
  test('connect with a password', async () => {
    vi.stubEnv(ENV_NAME, SECRET);
    const navigate = vi.fn();
    const { connect, getCode } = createGuardian('/connexion');

    const connected = await connect(SECRET, { to: '/dashboard', navigate });

    expect(connected).toBe(true);
    expect(await getCode()).toBe(SECRET);
    expect(navigate).toHaveBeenCalledWith('/dashboard');
  });

  test('read the code and the requested page from the URL without a password', async () => {
    vi.stubEnv(ENV_NAME, SECRET);
    const encrypted = encodeURIComponent(await encryptCode(SECRET));
    window.history.replaceState({}, '', `/?code=${encrypted}&redirect=/dashboard`);
    const navigate = vi.fn();
    const { connect, getCode } = createGuardian('/connexion');

    const connected = await connect(undefined, { navigate });

    expect(connected).toBe(true);
    expect(await getCode()).toBe(SECRET);
    expect(navigate).toHaveBeenCalledWith('/dashboard');
  });
});

describe('connectSeamless', () => {
  test('read the code and the requested page from the URL', async () => {
    vi.stubEnv(ENV_NAME, SECRET);
    const encrypted = encodeURIComponent(await encryptCode(SECRET));
    window.history.replaceState({}, '', `/?code=${encrypted}&redirect=/dashboard`);
    const navigate = vi.fn();
    const { connectSeamless, getCode } = createGuardian('/connexion');

    const connected = await connectSeamless({ navigate });

    expect(connected).toBe(true);
    expect(await getCode()).toBe(SECRET);
    expect(navigate).toHaveBeenCalledWith('/dashboard');
  });

  test('prefer an explicit redirect page over the URL', async () => {
    vi.stubEnv(ENV_NAME, SECRET);
    const encrypted = encodeURIComponent(await encryptCode(SECRET));
    window.history.replaceState({}, '', `/?code=${encrypted}&redirect=/from-url`);
    const navigate = vi.fn();

    await createGuardian('/connexion').connectSeamless({
      to: '/from-option',
      navigate,
    });

    expect(navigate).toHaveBeenCalledWith('/from-option');
  });

  test('reject an invalid code from the URL', async () => {
    vi.stubEnv(ENV_NAME, SECRET);
    window.history.replaceState({}, '', '/?code=wrong');
    const navigate = vi.fn();
    const { connectSeamless, getCode } = createGuardian('/connexion');

    const connected = await connectSeamless({ navigate });

    expect(connected).toBe(false);
    expect(await getCode()).toBeNull();
    expect(navigate).not.toHaveBeenCalled();
  });

  test('use custom codecs for a seamless code', async () => {
    vi.stubEnv(ENV_NAME, SECRET);
    window.history.replaceState({}, '', `/?code=${SECRET}`);
    const navigate = vi.fn();
    const encrypt = vi.fn(async (code: string) => `custom:${code}`);
    const decrypt = vi.fn(async (value: string) => value.replace('custom:', ''));
    const guardian = createGuardian('/connexion', { encrypt, decrypt });

    const connected = await guardian.connectSeamless({ navigate });

    expect(connected).toBe(true);
    expect(decrypt).toHaveBeenCalledWith(SECRET);
    expect(encrypt).toHaveBeenCalledWith(SECRET);
  });

  test('connect without a code when no code is configured', async () => {
    vi.stubEnv(ENV_NAME, undefined);
    const navigate = vi.fn();
    const { connectSeamless, getCode } = createGuardian('/connexion');

    const connected = await connectSeamless({ navigate });

    expect(connected).toBe(true);
    expect(await getCode()).toBe(OPEN_CODE);
    expect(navigate).toHaveBeenCalledWith('/');
  });
});

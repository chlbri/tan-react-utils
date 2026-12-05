import { connect, getCode, isConnected } from '@bemedev/react-guardian';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vite-plus/test';

import {
  ENV_NAME,
  OPEN_CODE,
  SECRET,
  SESSION_KEY,
  resetBrowserSession,
} from './test-utils';

beforeEach(resetBrowserSession);

afterEach(resetBrowserSession);

describe('connect.withPassword', () => {
  test('store the encrypted code and navigate when the password is valid', async () => {
    vi.stubEnv(ENV_NAME, SECRET);
    const navigate = vi.fn();

    const connected = await connect.withPassword(SECRET, {
      redirectTo: '/dashboard',
      navigate,
    });

    expect(connected).toBe(true);
    expect(await getCode()).toBe(SECRET);
    expect(await isConnected()).toBe(true);
    expect(navigate).toHaveBeenCalledWith('/dashboard');
  });

  test('encrypt the code before storing it', async () => {
    vi.stubEnv(ENV_NAME, SECRET);

    await connect.withPassword(SECRET, { navigate: vi.fn() });

    const stored = window.sessionStorage.getItem(SESSION_KEY);

    expect(stored).not.toBeNull();
    expect(stored).not.toBe(SECRET);
    expect(stored).not.toContain(SECRET);
    expect(await getCode()).toBe(SECRET);
  });

  test('reject an invalid password', async () => {
    vi.stubEnv(ENV_NAME, SECRET);
    const navigate = vi.fn();

    const connected = await connect.withPassword('wrong', { navigate });

    expect(connected).toBe(false);
    expect(await getCode()).toBeNull();
    expect(navigate).not.toHaveBeenCalled();
  });

  test('accept any password when no code is configured', async () => {
    vi.stubEnv(ENV_NAME, undefined);
    const navigate = vi.fn();

    const connected = await connect.withPassword('anything', {
      redirectTo: '/dashboard',
      navigate,
    });

    expect(connected).toBe(true);
    expect(await getCode()).toBe('anything');
    expect(navigate).toHaveBeenCalledWith('/dashboard');
  });

  test('fall back to the URL then to the root page for the redirect', async () => {
    vi.stubEnv(ENV_NAME, SECRET);
    window.history.replaceState({}, '', `/?code=${SECRET}&redirect=/from-url`);
    const navigate = vi.fn();

    await connect.withPassword(SECRET, { navigate });

    expect(navigate).toHaveBeenCalledWith('/from-url');
  });

  test('use window.location.replace when no navigation is provided', async () => {
    vi.stubEnv(ENV_NAME, SECRET);
    const sessionStorage = window.sessionStorage;
    const replace = vi.fn();
    vi.stubGlobal('window', {
      location: { href: 'https://client.example.com/', replace },
      sessionStorage,
    });

    await connect.withPassword(SECRET, { redirectTo: '/dashboard' });

    expect(replace).toHaveBeenCalledWith('/dashboard');
  });
});

describe('connect.seamless', () => {
  test('read the code and the requested page from the URL', async () => {
    vi.stubEnv(ENV_NAME, SECRET);
    window.history.replaceState({}, '', `/?code=${SECRET}&redirect=/dashboard`);
    const navigate = vi.fn();

    const connected = await connect.seamless({ navigate });

    expect(connected).toBe(true);
    expect(await getCode()).toBe(SECRET);
    expect(navigate).toHaveBeenCalledWith('/dashboard');
  });

  test('prefer an explicit redirect page over the URL', async () => {
    vi.stubEnv(ENV_NAME, SECRET);
    window.history.replaceState({}, '', `/?code=${SECRET}&redirect=/from-url`);
    const navigate = vi.fn();

    await connect.seamless({ redirectTo: '/from-option', navigate });

    expect(navigate).toHaveBeenCalledWith('/from-option');
  });

  test('reject an invalid code from the URL', async () => {
    vi.stubEnv(ENV_NAME, SECRET);
    window.history.replaceState({}, '', '/?code=wrong');
    const navigate = vi.fn();

    const connected = await connect.seamless({ navigate });

    expect(connected).toBe(false);
    expect(await getCode()).toBeNull();
    expect(navigate).not.toHaveBeenCalled();
  });

  test('connect without a code when no code is configured', async () => {
    vi.stubEnv(ENV_NAME, undefined);
    const navigate = vi.fn();

    const connected = await connect.seamless({ navigate });

    expect(connected).toBe(true);
    expect(await getCode()).toBe(OPEN_CODE);
    expect(navigate).toHaveBeenCalledWith('/');
  });
});

describe('connect', () => {
  test('delegate to the password variant when a password is provided', async () => {
    vi.stubEnv(ENV_NAME, SECRET);
    const navigate = vi.fn();

    const connected = await connect({
      password: SECRET,
      redirectTo: '/dashboard',
      navigate,
    });

    expect(connected).toBe(true);
    expect(await getCode()).toBe(SECRET);
    expect(navigate).toHaveBeenCalledWith('/dashboard');
  });

  test('delegate to the seamless variant without a password', async () => {
    vi.stubEnv(ENV_NAME, SECRET);
    window.history.replaceState({}, '', `/?code=${SECRET}&redirect=/from-url`);
    const navigate = vi.fn();

    const connected = await connect({ navigate });

    expect(connected).toBe(true);
    expect(await getCode()).toBe(SECRET);
    expect(navigate).toHaveBeenCalledWith('/from-url');
  });
});

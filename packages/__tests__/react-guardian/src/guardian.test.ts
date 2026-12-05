import { getCode, reactGuardian, setCode } from '@bemedev/react-guardian';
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

describe('reactGuardian', () => {
  test('let the requested page render with a valid session code', async () => {
    vi.stubEnv(ENV_NAME, SECRET);
    await setCode(SECRET);

    await expect(reactGuardian('/connexion')).resolves.toBeUndefined();
  });

  test('redirect to the connexion page without a session code', async () => {
    vi.stubEnv(ENV_NAME, SECRET);

    const caught = await catchRedirect(reactGuardian('/connexion'));

    expect(caught).toBeDefined();
    expect(caught?.options.href).toBe(
      `https://client.example.com/connexion?redirect=${encodeURIComponent('https://client.example.com/')}`,
    );
  });

  test('clear an invalid session code and redirect', async () => {
    vi.stubEnv(ENV_NAME, SECRET);
    await setCode('wrong');

    const caught = await catchRedirect(reactGuardian('/connexion'));

    expect(caught).toBeDefined();
    expect(await getCode()).toBeNull();
  });

  test('let the page render when no code is configured and a session exists', async () => {
    vi.stubEnv(ENV_NAME, undefined);
    await setCode(OPEN_CODE);

    await expect(reactGuardian('/connexion')).resolves.toBeUndefined();
  });

  test('redirect when no code is configured but no session exists', async () => {
    vi.stubEnv(ENV_NAME, undefined);

    const caught = await catchRedirect(reactGuardian('/connexion'));

    expect(caught).toBeDefined();
  });

  test('keep an explicit redirect parameter on the connexion page', async () => {
    vi.stubEnv(ENV_NAME, SECRET);

    const caught = await catchRedirect(reactGuardian('/connexion?redirect=/custom'));

    expect(caught?.options.href).toBe(
      'https://client.example.com/connexion?redirect=/custom',
    );
  });

  test('accept an absolute connexion URL', async () => {
    vi.stubEnv(ENV_NAME, SECRET);

    const caught = await catchRedirect(
      reactGuardian('https://connexion.example.com/login'),
    );

    expect(caught?.options.href).toBe(
      `https://connexion.example.com/login?redirect=${encodeURIComponent('https://client.example.com/')}`,
    );
  });

  test('return early during server rendering', async () => {
    vi.stubGlobal('window', undefined);

    await expect(reactGuardian('/connexion')).resolves.toBeUndefined();
  });
});

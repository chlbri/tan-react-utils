import { CODE_ENV, OPEN_CODE, SESSION_KEY } from '@bemedev/react-guardian/constants';
import type { AnyRedirect } from '@tanstack/react-router';
import { isRedirect } from '@tanstack/react-router';
import { vi } from 'vite-plus/test';

/** Name of the `.env` variable holding the expected access code. */
export const ENV_NAME = CODE_ENV;

/** Access code configured on the server for the tests. */
export const SECRET = 'secret-code';

/** Value stored when the website has no access code configured. */
export { OPEN_CODE, SESSION_KEY };

/**
 * Runs a guard and captures the redirect it throws.
 *
 * @param guard - Guard expected to throw a TanStack Router redirect.
 *
 * @returns The thrown redirect, or `undefined` when nothing was thrown.
 */
export async function catchRedirect(
  guard: Promise<void>,
): Promise<AnyRedirect | undefined> {
  try {
    await guard;
    return undefined;
  } catch (error) {
    if (!isRedirect(error)) throw error;
    return error;
  }
}

/**
 * Resets the browser session between tests.
 */
export function resetBrowserSession(): void {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  window.sessionStorage.clear();
  window.history.replaceState({}, '', '/');
}

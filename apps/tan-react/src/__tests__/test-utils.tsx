import {
  RouterProvider,
  createMemoryHistory,
  createRouter,
} from '@tanstack/react-router';
import { cleanup, render } from '@testing-library/react';
import { vi } from 'vite-plus/test';

import { routeTree } from '../routeTree.gen';

/** Name of the `.env` variable holding the expected access code. */
export const ENV_NAME = 'BEMEDEV_CODE_ENV';

/** Access code configured on the server for the tests. */
export const SECRET = 'secret-code';

/** Value stored when the website has no access code configured. */
export const OPEN_CODE = 'bemedev:open';

/**
 * Renders the application at the given path with an in-memory history.
 *
 * @param path - Initial path of the application.
 *
 * @returns The testing-library render result and the created router.
 */
export function renderApp(path: string) {
  window.history.replaceState({}, '', path);

  const router = createRouter({
    routeTree,
    history: createMemoryHistory({ initialEntries: [path] }),
    defaultPreload: 'intent',
    scrollRestoration: true,
  });

  return { router, ...render(<RouterProvider router={router} />) };
}

/**
 * Resets the browser session and test doubles between tests.
 */
export function resetApp(): void {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  window.sessionStorage.clear();

  for (const part of document.cookie.split(';')) {
    const name = part.split('=')[0].trim();
    if (name) document.cookie = `${name}=; Max-Age=0; Path=/`;
  }

  window.history.replaceState({}, '', '/');
}

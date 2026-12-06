import { createGuardian } from '@bemedev/react-guardian';
import { isRedirect } from '@tanstack/react-router';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vite-plus/test';

import { getRouter } from '../router';
import { Route as RootRoute } from '../routes/__root';
import { Route as ProtectedRoute } from '../routes/_protected/route';
import { ENV_NAME, SECRET, resetApp } from './test-utils';

beforeEach(resetApp);

afterEach(resetApp);

describe('root route', () => {
  test('declare the document metadata', async () => {
    const head = RootRoute.options.head as unknown as () => Promise<{
      meta?: { title?: string }[];
      links?: unknown[];
    }>;

    const result = await head();

    expect(result.meta).toContainEqual({ title: 'TanStack Start · React Guardian' });
    expect(result.links).toBeDefined();
  });
});

describe('protected route', () => {
  test('accept a valid session', async () => {
    vi.stubEnv(ENV_NAME, SECRET);
    await createGuardian('/connexion').setCode(SECRET);
    const beforeLoad = ProtectedRoute.options
      .beforeLoad as unknown as () => Promise<void>;

    await expect(beforeLoad()).resolves.toBeUndefined();
  });

  test('redirect without a session', async () => {
    vi.stubEnv(ENV_NAME, SECRET);
    const beforeLoad = ProtectedRoute.options
      .beforeLoad as unknown as () => Promise<void>;

    let caught: unknown;
    try {
      await beforeLoad();
    } catch (error) {
      caught = error;
    }

    expect(isRedirect(caught)).toBe(true);
  });
});

describe('router', () => {
  test('build the application route tree', () => {
    const router = getRouter();

    expect(router.routesById['/about']).toBeDefined();
    expect(router.routesById['/connexion']).toBeDefined();
    expect(router.routesById['/_protected']).toBeDefined();
  });
});
